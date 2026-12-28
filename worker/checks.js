// The accountant's checks. Pure: gets the books, gives back what needs attention. Money is in euro cents.
// level: fix = something is wrong or missing, look = a person has to decide. ok: true = can be marked as fine, with a reason.
export const EU = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' ');
export const LIMIT = { eu: 1000000, ee: 4000000 };
export const NOT_COST = ['transfer', 'owner', 'sale', 'refund', 'otherin'];
const TICKETS = ['Bubble Tea Island', 'Polylocal (Luma)']; // accounts that sell event tickets
const DAY = 86400e3, days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DAY);
export const euro = (c) => `${c < 0 ? '-' : ''}€${(Math.abs(c) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const cash = (r) => (r.cur === 'EUR' ? euro(r.amount) : `${(r.amount / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${r.cur}`);
const many = (n, one, more) => `${n} ${n === 1 ? one : more || `${one}s`}`;

export function limits(rows, year) {
  // Digital sales to private people, by the customer's country. Event tickets follow other rules, so they are left out.
  const mine = rows.filter((r) => r.date.startsWith(year) && r.source === 'stripe' && ['sale', 'refund'].includes(r.cat) && !TICKETS.includes(r.account) && r.eur != null);
  const sum = (f) => mine.filter(f).reduce((a, r) => a + r.eur, 0);
  const eu = sum((r) => r.country !== 'EE' && EU.includes(r.country)), ee = sum((r) => r.country === 'EE'), uk = sum((r) => r.country === 'GB'), unknown = sum((r) => !r.country);
  return { eu, uk, unknown, ee: ee + (eu <= LIMIT.eu ? eu : 0) }; // below the EU limit these sales count as Estonian
}

export function check({ rows, set, sync, today, settled = [] }) {
  const out = [], add = (level, key, title, why, how, ids = [], ok = false) => out.push({ level, key, title, why, how, rows: ids, ok });
  const year = today.slice(0, 4), ids = (l) => l.map((r) => r.id), cost = (r) => r.amount < 0 && !NOT_COST.includes(r.cat);
  const wise = rows.filter((r) => r.source === 'wise'), stripe = rows.filter((r) => r.source === 'stripe');

  // ---- is the information complete?
  for (const s of sync.accounts) {
    if (!s.on) continue;
    if (s.error) add('fix', `sync:${s.name}`, `${s.name} could not be read`, s.error, 'Check the key in Cloudflare. The numbers below may be incomplete until this works again.');
    else if (s.more) add('look', `more:${s.name}`, `${s.name}: older payments are still being read`, 'There were too many to read in one go.', 'Click “Update now” again until this disappears.');
  }
  const off = sync.accounts.filter((s) => s.kind === 'stripe' && !s.on).map((s) => s.name), byCur = {};
  if (off.length && off.length < sync.accounts.filter((s) => s.kind === 'stripe').length) add('look', `off:${off.join()}`, `Not connected: ${off.join(', ')}`, 'Payments in these Stripe accounts are not in the books.', 'Connect them under Connections, or mark this as fine while they have no payments.', [], true);
  wise.filter((r) => r.bal != null).forEach((r) => { (byCur[r.cur] ||= []).push(r); });
  const cover = {}; // which days the Wise statements cover, per currency
  for (const [cur, l] of Object.entries(byCur)) {
    l.sort((a, b) => a.at - b.at || a.seq - b.seq); cover[cur] = [l[0].date, l.at(-1).date];
    const gap = l.findIndex((r, i) => i && l[i - 1].bal + r.amount !== r.bal);
    if (gap > 0) add('fix', `gap:${cur}`, `Wise ${cur}: something is missing between ${l[gap - 1].date} and ${l[gap].date}`, 'The balance does not follow from the payment before it, so part of the statement is not in the books.', 'Download the Wise statement for these dates and upload it.', [l[gap - 1].id, l[gap].id]);
    const live = sync.wise?.balances?.filter((b) => b.cur === cur && b.type !== 'SAVINGS').reduce((a, b) => a + b.value, 0);
    if (sync.wise?.balances && live !== l.at(-1).bal) add('look', `wise:${cur}`, `Wise ${cur} has moved since your last statement`, `The last statement ends on ${l.at(-1).date} with ${(l.at(-1).bal / 100).toFixed(2)} ${cur}. Wise now shows ${(live / 100).toFixed(2)} ${cur}.`, 'Upload a new statement, up to today.');
  }
  const last = Object.values(cover).map((c) => c[1]).sort().at(-1);
  if (stripe.length && !wise.length) add('fix', 'nowise', 'No Wise statement in the books yet', 'Without it, your costs and the money that arrived from Stripe are missing, so the result is not real.', 'Go to Connections and upload the Wise statements since the company started, one per currency.');
  else if (last && days(last, today) > 35) add('fix', 'oldwise', `The last Wise statement is from ${last}`, 'Books should be updated every month.', 'Upload the statements since then, one per currency.');

  const first = Object.values(cover).map((c) => c[0]).sort()[0], paid = stripe.filter((r) => r.kind === 'payout').map((r) => r.date).sort()[0], begin = [set.since, paid].filter(Boolean).sort()[0];
  if (first && begin && days(begin, first) > 31) add('look', 'early', `The Wise statements only start on ${first}`, `The company was already active on ${begin}, so earlier costs and income may be missing.`, 'Upload the older statements too. If there was nothing at Wise before, mark this as fine.', [], true);

  // ---- did the money from Stripe arrive?
  const free = wise.filter((r) => r.amount > 0), lost = [];
  for (const p of stripe.filter((r) => r.kind === 'payout' && r.amount < 0).sort((a, b) => a.at - b.at)) {
    const c = cover[p.cur]; const i = free.findIndex((r) => r.cur === p.cur && r.amount === -p.amount && days(p.date, r.date) >= -1 && days(p.date, r.date) <= 10);
    if (i >= 0) free.splice(i, 1); else if (c && c[0] <= p.date && days(p.date, c[1]) >= 10) lost.push(p);
  }
  if (lost.length) add('fix', 'payouts', `${many(lost.length, 'Stripe payout')} not found at Wise`, `Stripe says it sent ${lost.map((p) => cash({ ...p, amount: -p.amount })).join(', ')}, but no matching payment arrived within ten days.`, 'Check the payout in Stripe and the bank account it went to.', ids(lost));
  const fail = stripe.filter((r) => /^payout_(failure|cancel)/.test(r.kind));
  if (fail.length) add('look', 'payfail', `${many(fail.length, 'Stripe payout')} failed or cancelled`, 'The money went back to Stripe.', 'Check the bank account in Stripe, then pay out again.', ids(fail), true);

  // ---- is every movement explained?
  const bare = rows.filter((r) => !r.cat); if (bare.length) add('fix', 'cat', `${many(bare.length, 'movement')} without a category`, 'The accountant needs to know what each payment was for.', 'Open each one and choose a category. The portal remembers it for the same company.', ids(bare));
  const nodoc = rows.filter((r) => r.source !== 'stripe' && !r.doc && r.nodoc !== 1 && ((cost(r) && r.cat && r.cat !== 'fees') || (r.amount > 0 && ['sale', 'otherin'].includes(r.cat))));
  const gone = nodoc.filter((r) => r.nodoc === 2), miss = nodoc.filter((r) => !r.nodoc); // 2 = the admin looked and cannot get it back
  if (miss.length) add('fix', 'doc', `${many(miss.length, 'payment')} without an invoice or receipt`, 'Estonian companies need a document for every cost and every sale. A cost without one may be taxed as a private expense.', 'Put the invoice in Google Drive and paste its link into the payment. The tab Invoices lists them all.', ids(miss));
  if (gone.length) add('look', 'nofind', `${many(gone.length, 'invoice')} cannot be found`, 'The bank statement shows the payment, but not what was bought or sold.', 'Ask the other company for a copy first. If there is none, write in the note what it was for. The accountant decides if that is enough.', ids(gone), true);
  const noeur = rows.filter((r) => r.eur == null && r.cat !== 'transfer'); if (noeur.length) add('fix', 'eur', `${many(noeur.length, 'payment')} without a value in euros`, 'The books are kept in euros. The European Central Bank publishes no rate for this currency, for example the Taiwan dollar.', 'Open the payment and type its value in euros, from Wise or from your card statement.', ids(noeur));
  const nowhere = stripe.filter((r) => r.kind !== 'refund' && r.cat === 'sale' && !r.country && r.date.startsWith(year)); if (nowhere.length) add('look', 'country', `${many(nowhere.length, 'sale')} without the customer’s country`, 'The country decides where VAT is due.', 'Look the customer up in Stripe and add the country.', ids(nowhere));
  const owner = rows.filter((r) => r.cat === 'owner' && r.amount < 0 && !r.note); if (owner.length) add('fix', 'owner', `${many(owner.length, 'payment')} to an owner without an explanation`, 'Money to an owner can be a salary, a dividend, a loan or money you had paid for the company. Each is taxed differently, and dividends cost the company 22/78 of the amount.', 'Open the payment and write in the note which one it is.', ids(owner));

  // ---- does anything look odd?
  const seen = {}; for (const r of wise.filter((x) => x.amount < 0 && x.who && !['transfer', 'fees'].includes(x.cat)).sort((a, b) => a.at - b.at)) {
    const k = `${r.who}|${r.amount}|${r.cur}`, p = seen[k]; seen[k] = r;
    if (p && days(p.date, r.date) <= 4) add('look', `twice:${r.id}`, `Paid twice? ${r.who}, ${cash(r)}`, `The same amount went to the same company on ${p.date} and ${r.date}.`, 'If it was a mistake, ask for the money back. If both are right, mark it as fine.', [p.id, r.id], true);
  }
  const disputes = stripe.filter((r) => r.cat === 'dispute' && r.amount < 0); disputes.forEach((r) => add('look', `dispute:${r.id}`, `A customer disputed ${cash({ ...r, amount: -r.amount })}`, `In ${r.account}, on ${r.date}. Disputes have a deadline for an answer.`, 'Answer it in Stripe, or mark it as fine if it is closed.', [r.id], true));
  for (const s of sync.accounts) for (const b of s.balances || []) if (b.cur !== 'EUR' && b.value >= 10000 && !stripe.some((r) => r.account === s.name && r.cur === b.cur && r.kind === 'payout'))
    add('look', `idle:${s.name}:${b.cur}`, `${(b.value / 100).toFixed(2)} ${b.cur} is waiting in ${s.name} on Stripe`, `Nothing in ${b.cur} has ever been paid out from this account.`, `In Stripe, check that a ${b.cur} bank account is connected (Wise can give you one), or let Stripe convert to euros again.`, [], true);

  // ---- VAT
  const v = limits(rows, year), abroad = rows.filter((r) => r.date.startsWith(year) && cost(r) && ['software', 'ads', 'freelancers', 'teachers'].includes(r.cat));
  if (set.vat === 'unknown') add('fix', 'vat', 'Is Polylocal registered for VAT?', 'Most of the VAT checks depend on it.', 'Choose the answer under Connections. You can look it up in the Estonian e-tax office (e-MTA).');
  if (['unknown', 'none'].includes(set.vat) && (abroad.length || stripe.length)) add('look', `limited:${year}`, 'You may need “limited” VAT registration in Estonia', 'An Estonian company without a VAT number that buys services such as software, advertising or consulting from companies abroad may have to register from the first purchase, whatever the amount.', 'Ask the accountant now rather than at the end of the year, because it starts on the day of the first purchase.', ids(abroad), true);
  if (v.eu > LIMIT.eu) add('fix', `oss:${year}`, `Sales to private customers in the EU passed €10,000 (${euro(v.eu)})`, 'Above this limit you charge the VAT of each customer’s country.', 'Register for the EU One Stop Shop (OSS) in e-MTA. Talk to the accountant this week.', [], true);
  else if (v.eu > LIMIT.eu * 0.75) add('look', `oss75:${year}`, `Close to the €10,000 limit for EU sales (${euro(v.eu)})`, 'Above it you charge the VAT of each customer’s country.', 'Prepare the One Stop Shop (OSS) registration with the accountant.', [], true);
  if (set.vat !== 'full' && v.ee > LIMIT.ee * 0.8) add(v.ee > LIMIT.ee ? 'fix' : 'look', `ee:${year}`, `Taxable sales in Estonia are at ${euro(v.ee)} of €40,000`, 'Above €40,000 in a calendar year, VAT registration is compulsory.', 'Talk to the accountant about registering.', [], true);
  if (v.uk > 0) add('look', `uk:${year}`, `${euro(v.uk)} sold to customers in the United Kingdom`, 'For digital products sold to private people there, the UK has no minimum: a foreign company may have to register for UK VAT from the first sale. Live lessons follow other rules.', 'Ask the accountant whether your products count as digital services, and whether to register.', [], true);
  const tickets = stripe.filter((r) => TICKETS.includes(r.account) && r.cat === 'sale' && r.date.startsWith(year));
  if (tickets.length) add('look', `tickets:${year}`, `Event tickets sold: ${euro(tickets.reduce((a, r) => a + (r.eur || 0), 0))}`, 'Tickets are normally taxed in the country where the event takes place, for example Taiwan.', 'Ask the accountant once how to handle events in Taiwan, then mark this as fine.', ids(tickets), true);

  // ---- deadlines
  if (rows.length) {
    const end = set.fy || '12-31', fy = `${year}-${end}` < today ? year : String(year - 1), closed = `${fy}-${end}`, d = new Date(`${closed}T00:00:00Z`), due = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 7, 0)).toISOString().slice(0, 10), left = days(today, due);
    // A new company may make its first financial year up to 18 months long, and then files one report for both years.
    const next = `${Number(fy) + 1}-${end}`, top = set.since && new Date(`${set.since}T00:00:00Z`); if (top) top.setUTCMonth(top.getUTCMonth() + 18);
    if (set.since && set.since <= closed && next <= top.toISOString().slice(0, 10)) add('look', `first:${fy}`, `Is your first financial year ${fy} alone, or ${fy} and ${next.slice(0, 4)} together?`, `The company started on ${set.since}, so its first financial year may run until ${next}. In that case one report covers both years and there is nothing to file for ${fy} alone. Otherwise the report for ${fy} was due on ${due}.`, 'Look in the Estonian e-Business Register whether a report is overdue, or ask the accountant. Write the answer here and mark it as fine.', [], true);
    else if (rows.some((r) => r.date <= closed) || (set.since && set.since <= closed)) add(left < 60 ? 'fix' : 'look', `report:${fy}`, left < 0 ? `Was the annual report for ${fy} filed? It was due on ${due}` : `Annual report for ${fy}: due on ${due}`, 'Every Estonian company files one within six months after its financial year, even without any sales.', 'Download the year for the accountant (Movements), and mark this as fine once it is filed.', [], true);
  }
  const done = new Set(settled.map((s) => s.key));
  return out.filter((f) => !(f.ok && done.has(f.key))).sort((a, b) => (a.level === b.level ? 0 : a.level === 'fix' ? -1 : 1));
}
