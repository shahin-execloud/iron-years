"""Browser checks for version 4.5, in a real browser.

Covers what a simulated browser cannot do: that the video buttons are really on the first screen of the exercise
screen, the rest screen and the preview, that they are large enough to tap, that no label is cut off, and that the
exercise screen is no taller than before. See tests/README.md.
"""
import os, sys
from playwright.sync_api import sync_playwright

URL = os.environ.get('IRON_YEARS_URL', 'http://127.0.0.1:8765/')
CHROME = os.environ.get('CHROME_PATH'); LAUNCH = {'executable_path': CHROME} if CHROME else {}
RESULTS = []; ERRS = []

def ok(name, cond, detail=''):
    RESULTS.append((name, bool(cond), detail)); print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(detail)[:300] if detail and not cond else ''))

SEED = """(o)=>{OB.lang=o.lang;Object.assign(OB.profile,{name:o.name,age:'40',exp:'some',goal:'health',goals:['health','strength'],ms:[],days:3,mins:45,coach:'calm'});
 OB.profile.health.q={};OB.profile.eq.kb=true;OB.profile.eq.bar=true;OB.profile.kbs=[8,12];finishOB();
 openPlayer();for(let i=0;i<20&&curStep().s.t!=='set';i++)document.querySelector('#player [data-act=secok]').click()}"""
BOX = """(sel)=>{const e=document.querySelector(sel);if(!e)return null;const b=e.getBoundingClientRect();return {l:b.left,t:b.top,r:b.right,b:b.bottom,w:b.width,h:b.height,on:b.top>=0&&b.bottom<=innerHeight+1&&b.left>=-1&&b.right<=innerWidth+1,clip:[e,...e.querySelectorAll('span')].some(x=>x.tagName!=='A'&&x.scrollWidth>x.clientWidth+1)||e.getClientRects().length>1,href:e.href||''}}"""
EX = """()=>{const p=document.querySelector('#player');const v=document.querySelector('#player .setrow .vidchip'),g=document.querySelector('#player .setrow .tag');const a=getComputedStyle(v,'::after');const b=v.getBoundingClientRect(),c=g.getBoundingClientRect();
 const q=s=>{const r=document.querySelector(s).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1};
 return {hitw:parseFloat(a.width),hith:parseFloat(a.height),same:Math.abs(b.height-c.height)<1.5&&Math.abs(b.top-c.top)<1.5,scrolls:p.scrollHeight>p.clientHeight+1,top:p.scrollTop,
  done:q('#player [data-act=pdone]'),tabs:q('#player .ptabs'),fig:q('#player .figpair'),
  hit:[[b.left+b.width/2,b.top-7],[b.left+b.width/2,b.bottom+7],[b.left+b.width/2,b.top+b.height/2]].every(([x,y])=>document.elementFromPoint(x,y)===v||v.contains(document.elementFromPoint(x,y))),
  col:getComputedStyle(v).color,acc:getComputedStyle(document.querySelector('#player .ptabs .ic')).color}}"""

def journey(br, lang, w, h, small):
    T = f'{lang} {w}x{h}: '
    cx = br.new_context(viewport={'width': w, 'height': h}, locale='fa-IR' if lang == 'fa' else 'en-GB', service_workers='block')
    # no video is fetched: YouTube is answered by an empty page, and only the address of the new tab is checked
    cx.route('https://www.youtube.com/**', lambda r: r.fulfill(status=200, content_type='text/html', body='<title>video</title>'))
    pg = cx.new_page(); pg.on('pageerror', lambda e: ERRS.append(f'{T}{e}'))
    pg.goto(URL); pg.wait_for_function("typeof finishOB==='function'")
    pg.evaluate(SEED, {'lang': lang, 'name': 'مریم' if lang == 'fa' else 'Sam'}); pg.wait_for_timeout(700)
    c = pg.evaluate(BOX, '#player .setrow .vidchip'); m = pg.evaluate(EX)
    ok(T + 'US-51 the Video button is on the first screen of the exercise screen, with nothing scrolled', c and c['on'] and (small or m['top'] == 0), c)
    ok(T + 'US-51 it is as tall as the set number beside it, so the screen is no taller than before', m['same'], m)
    ok(T + 'US-51 its touch area is at least 44 px high and wide', m['hith'] >= 44 and m['hitw'] >= 44, m)
    ok(T + 'US-51 a finger just above or below the button still taps it', m['hit'], m)
    ok(T + 'US-51 its label is not cut off and it leads to YouTube', not c['clip'] and c['href'].startswith('https://www.youtube.com/results?search_query='), c)
    ok(T + 'US-51 it follows the colour of the look', m['col'] == m['acc'], m)
    if not small:
        ok(T + 'US-51 the figure, Done and the tabs are still on the first screen and the exercise screen does not scroll', m['fig'] and m['done'] and m['tabs'] and not m['scrolls'], m)
    pg.click('#player [data-act=pdone]'); pg.wait_for_timeout(700)
    v = pg.evaluate(BOX, '#player #nxhelp a.vidbtn'); k = pg.evaluate(BOX, '#player #nxhelp [data-act=coach]'); r = pg.evaluate(BOX, '#player #readybtn')
    ok(T + 'US-52 the video of the next exercise is beside the coach button, the same size', v and k and abs(v['h'] - k['h']) < 1.5 and abs(v['t'] - k['t']) < 1.5 and abs(v['w'] - k['w']) < 1.5, (v, k))
    ok(T + 'US-52 it is at least 44 px high and its label is not cut off', v['h'] >= 44 and not v['clip'] and not k['clip'], (v, k))
    ok(T + 'US-52 Ready is still on the first screen, above it', r['on'] and r['b'] <= v['t'], (r, v))
    if not small:
        ok(T + 'US-52 it is on the first screen of the rest', v['on'], v)
    pg.click('#player #nextstrip'); pg.wait_for_timeout(500)
    p = pg.evaluate(BOX, '#preview a.vidbtn')
    ok(T + 'US-53 Watch a video is on the first screen of the preview, full width and at least 44 px high', p and p['on'] and p['h'] >= 44 and p['w'] > w * .8 and not p['clip'], p)
    with cx.expect_page() as np:
        pg.click('#preview a.vidbtn')
    opened = np.value
    ok(T + 'US-53 a tap opens the video in a new tab and leaves the app where it was', 'youtube.com/results' in opened.url and pg.evaluate("!document.querySelector('#preview').hidden&&inRest()"), opened.url)
    opened.close(); cx.close()

with sync_playwright() as p:
    br = p.chromium.launch(**LAUNCH)
    for lang in ('en', 'fa'):
        for (w, h, small) in ((390, 844, False), (360, 640, False), (375, 667, False), (320, 568, True)):
            journey(br, lang, w, h, small)
    br.close()

ok('no JavaScript errors', not ERRS, ERRS)
bad = [r for r in RESULTS if not r[1]]
print(f'\n{len(RESULTS) - len(bad)} of {len(RESULTS)} checks passed')
sys.exit(1 if bad else 0)
