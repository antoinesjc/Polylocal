# The newsletter window in a real browser. Local only: python3 tests/popup.py (site on port 8799)
import time
from playwright.sync_api import sync_playwright
U='http://localhost:8799'; bad=0
def ok(n,p,i=''):
    global bad
    if not p: bad+=1
    print('ok  ' if p else 'FAIL',n,i if not p else '')
OPEN="!!document.querySelector('#news-pop[open]')"
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    def new(w=1360,h=850,sec=None):
        c=b.new_context(viewport={'width':w,'height':h}); g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e)))
        if sec is not None: g.goto(U+'/portal-demo'); g.evaluate(f"sessionStorage.setItem('pl_seconds',{sec})")
        return g
    g=new(); g.goto(U+'/'); t=time.time(); time.sleep(12); ok('not at 12 seconds',not g.evaluate(OPEN)); g.goto(U+'/services'); time.sleep(12); ok('not at 24',not g.evaluate(OPEN)); g.wait_for_selector('#news-pop[open]',timeout=15000); ok('after about 30 seconds over two pages',28<time.time()-t<36,time.time()-t)
    time.sleep(.6); g.screenshot(path='/tmp/n1.png'); ok('title has the focus, no keyboard',g.evaluate("document.activeElement.id")=='news-pop-t'); g.keyboard.press('Escape'); ok('Escape closes',not g.evaluate(OPEN)); g.goto(U+'/about-us'); g.evaluate("sessionStorage.setItem('pl_seconds',40)"); time.sleep(3); ok('closed: does not return',not g.evaluate(OPEN))
    g.evaluate("localStorage.setItem('pl_news',Date.now()-1)"); g.reload(); time.sleep(2.5); ok('returns after 30 days',g.evaluate(OPEN)); g.click('.x-pop .no'); ok('No thanks closes',not g.evaluate(OPEN))
    g=new(390,844,28); g.goto(U+'/zh_TW'); g.wait_for_selector('#news-pop[open]'); g.click('.x-pop .go'); ok('empty address not sent',g.evaluate("!document.querySelector('.x-pop.done')")); g.fill('.x-pop [name=email]','pop@test.local'); g.click('.x-pop .go'); g.wait_for_selector('.x-pop.done'); time.sleep(.5); g.screenshot(path='/tmp/n2.png'); ok('thanks',g.inner_text('.x-pop .pl-note')=='感謝訂閱！'); g.click('.x-pop .no'); ok('closes',not g.evaluate(OPEN)); ok('never again',g.evaluate("localStorage.pl_news-Date.now()>3e11")); ok('no sideways scroll',g.evaluate('document.documentElement.scrollWidth')==390)
    g=new(sec=20); g.goto(U+'/'); g.fill('#news [name=email]','half'); g.evaluate("document.activeElement.blur();sessionStorage.setItem('pl_seconds',40)"); time.sleep(3); ok('not while filling in a form',not g.evaluate(OPEN)); g.fill('#news [name=email]','foot@test.local'); g.click('#news button'); time.sleep(1.5); g.goto(U+'/services'); time.sleep(3); ok('footer subscribers never see it',not g.evaluate(OPEN))
    g=new(sec=40); 
    for u in ('/contactus','/privacy-policy','/zh_CN/contactus','/portal','/nope-x'): g.goto(U+u); ok('none on '+u,g.query_selector('#news-pop') is None)
    g.goto(U+'/zh_CN/insight'); g.click('[data-drop] summary'); time.sleep(2.5); ok('waits for an open menu',not g.evaluate(OPEN)); g.keyboard.press('Escape'); g.wait_for_selector('#news-pop[open]'); time.sleep(.6); g.screenshot(path='/tmp/n3.png'); g.mouse.click(20,400); ok('click outside closes',not g.evaluate(OPEN))
    ok('no script errors',not errs,errs)
print(bad,'failed')
