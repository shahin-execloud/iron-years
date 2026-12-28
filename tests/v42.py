"""Browser checks for version 4.2: the exercise figures inside the 4.1 app, in a real browser.

Covers what a simulated browser cannot do: the figures are really drawn, in the colours of each look, on the
screens added in 4.1 (day strip, small win, rest screen with the banner), on a narrow screen with extra-large
text, offline, and after a real update from an installed 4.1.0. See tests/README.md.

The update rehearsal needs the 4.1.0 code in a folder:
  git worktree add /tmp/iy410 v4.1.0 && IRON_YEARS_PREV41=/tmp/iy410 python3 tests/v42.py
"""
import functools, http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
URL = os.environ.get('IRON_YEARS_URL', 'http://127.0.0.1:8765/')
PREV41 = os.environ.get('IRON_YEARS_PREV41', '')
CUR = re.search(r"const VERSION='([0-9.]+)'", open(os.path.join(ROOT, 'js', 'app.js'), encoding='utf-8').read()).group(1)   # the version being tested
SHOTS = os.path.join(HERE, 'screenshots'); os.makedirs(SHOTS, exist_ok=True)
CHROME = os.environ.get('CHROME_PATH'); LAUNCH = {'executable_path': CHROME} if CHROME else {}
PURITY = open(os.path.join(HERE, 'suite.py'), encoding='utf-8').read().split('PURITY="""')[1].split('"""')[0].replace('\\\\', '\\')
RESULTS = []; ERRS = []

def ok(name, cond, detail=''):
    RESULTS.append((name, bool(cond), detail)); print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(detail)[:300] if detail and not cond else ''))

def hook(pg, label):
    pg.on('pageerror', lambda e: ERRS.append(f'{label}: {e}'))
    pg.on('console', lambda m: ERRS.append(f'{label} console: {m.text}') if m.type == 'error' else None)

# A person as 4.1 stores one: three goals, three targets, some history. The 4.2 card is already closed unless card is set.
SEED = """(o)=>{OB.lang=o.lang;Object.assign(OB.profile,{name:o.name,age:'40',exp:'some',goal:'muscle',goals:['muscle','strength','health'],ms:['pushup20','pullupsN','days'],days:3,mins:45,coach:'calm'});
 OB.profile.health.q={};OB.profile.eq.kb=true;OB.profile.eq.band=true;OB.profile.eq.bar=true;OB.profile.kbs=[8,12];Object.assign(OB.ui,o.ui||{});finishOB();
 const t=today();[-9,-7,-5,-2].forEach((k,j)=>{S.log.push({d:addDays(t,k),n:TPL[3][j%3].n,i:j,sets:14,dur:38,light:false,bal:false});S.n++});
 if(o.card)S.seen=['4.0','4.1'];save();render()}"""
OVERFLOW = """(root)=>{const out=[];if(document.documentElement.scrollWidth>innerWidth+1)out.push('page '+document.documentElement.scrollWidth);
 document.querySelectorAll(root+' *').forEach(e=>{if(e.closest('.burst,.confetti'))return;const r=e.getBoundingClientRect();if(r.width&&(r.left<-1||r.right>innerWidth+1))out.push((e.className||e.tagName)+' '+Math.round(r.left)+'..'+Math.round(r.right))});return out.slice(0,4)}"""
# What a drawn figure looks like: its size, the share of red (trained muscle) pixels in each half, and the colour of its top-left corner.
PIXELS = """(sel)=>{const c=document.querySelector(sel);if(!c||!c.dataset.drawn||!c.width)return null;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
 let l=0,r=0,ink=0,n=0;const h=c.width>>1,b=[d[0],d[1],d[2]];for(let y=0;y<c.height;y+=2)for(let x=0;x<c.width;x+=2){const i=(y*c.width+x)*4;n++;
  if(Math.abs(d[i]-b[0])+Math.abs(d[i+1]-b[1])+Math.abs(d[i+2]-b[2])>60)ink++;if(d[i]>170&&d[i+1]<110&&d[i+2]<120){if(x<h)l++;else r++}}
 const q=c.getBoundingClientRect();return {w:c.width,h:c.height,cw:Math.round(q.width),ch:Math.round(q.height),left:l,right:r,ink:ink/n,bg:b,lum:Math.round(b[0]*.3+b[1]*.59+b[2]*.11),look:c.dataset.drawn}}"""
# Text that runs over the edge of its own box (the fact boxes of the preview did, before 4.2).
SPILL = """(sel)=>[...document.querySelectorAll(sel)].map(s=>{const b=s.querySelector('b'),r=s.getBoundingClientRect(),q=b.getBoundingClientRect();return {t:b.textContent,over:Math.round(Math.max(q.right-r.right,r.left-q.left,b.scrollWidth-b.clientWidth))}}).filter(x=>x.over>0)"""

def drawn(pg, sel, timeout=8000):
    """Wait until the figure inside sel has been drawn and has faded in. Figures are drawn just after they come into view."""
    pg.wait_for_function("s=>{const c=document.querySelector(s);return !!(c&&c.dataset.drawn)}", arg=sel, timeout=timeout); pg.wait_for_timeout(350)

def to_first_set(pg):
    for _ in range(6):
        if pg.is_visible('#player [data-act=pdone]'): return
        if pg.is_visible('#player [data-act=secok]'): pg.click('#player [data-act=secok]'); pg.wait_for_timeout(120)

with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)

    # ================= the figures on the 4.1 screens, on a phone, in both languages =================
    for lang, name in [('en', 'Sam'), ('fa', 'سارا')]:
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='fa-IR' if lang == 'fa' else 'en-GB', service_workers='block')
        pg = ctx.new_page(); hook(pg, lang); T = f'[{lang}] '
        pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate(SEED, {'lang': lang, 'name': name, 'card': True}); pg.wait_for_timeout(400)
        ok(T + 'US-210 the one-time card about the figures is shown, above the day strip', pg.is_visible('#news42') and pg.evaluate("()=>document.getElementById('news42').getBoundingClientRect().top<document.getElementById('daystrip').getBoundingClientRect().top"))
        bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on Today with the card', not bad, bad[:5])
        ok(T + 'NFR-31 the card button is at least 44 px high', pg.evaluate("()=>document.querySelector('#news42 button').getBoundingClientRect().height") >= 44)
        pg.screenshot(path=os.path.join(SHOTS, f'v42-{lang}-card.png'))
        pg.tap('#news42 [data-act=news42ok]'); pg.wait_for_timeout(250)
        ok(T + 'US-210 "Got it" closes the card', not pg.is_visible('#news42') and pg.evaluate("()=>S.seen.join()") == '4.0,4.1,4.2')
        # since 4.3 one more one-time card follows; it is closed too before the first screen is measured
        ok(T + 'the 4.3 card follows, one card at a time', pg.is_visible('#news43')); pg.tap('#news43 [data-act=news43ok]'); pg.wait_for_timeout(250)
        # and since 4.4 the card about the soft look; this person already has it, so the card has only "Got it"
        ok(T + 'the 4.4 card follows, one card at a time', pg.is_visible('#news44')); pg.tap('#news44 [data-act=news44ok]'); pg.wait_for_timeout(250)
        ok(T + 'NFR-07 with the day strip and the figures, Start is still on the first screen', pg.evaluate("()=>document.querySelector('.hero [data-act=play]').getBoundingClientRect().bottom<=innerHeight"))
        pg.evaluate("()=>document.getElementById('daylist').scrollIntoView()"); drawn(pg, '#daylist .exrow canvas.posecv')
        pg.wait_for_function("()=>[...document.querySelectorAll('#daylist canvas.posecv')].filter(c=>{const r=c.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}).every(c=>c.dataset.drawn)", timeout=8000)
        px = pg.evaluate(PIXELS, '#daylist .exrow canvas.posecv')
        ok(T + "US-207 the figures in today's list are drawn, square and not blank", px and px['cw'] == px['ch'] and px['cw'] >= 56 and px['ink'] > .04, px)
        reds = pg.evaluate("()=>[...document.querySelectorAll('#daylist canvas.posecv')].filter(c=>c.dataset.drawn).map(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>170&&d[i+1]<110&&d[i+2]<120)n++;return n})")
        ok(T + 'US-207 every drawn list figure shows a trained muscle in red', len(reds) >= 2 and all(n > 8 for n in reds), reds)
        o = pg.evaluate(OVERFLOW, '#app'); ok(T + "nothing sticks out sideways in today's list", not o, o)
        pg.evaluate("()=>go('library')"); pg.wait_for_timeout(900)
        lib = pg.evaluate("()=>{const c=[...document.querySelectorAll('#app canvas.posecv')];return [c.length,c.filter(x=>x.dataset.drawn).length]}")
        ok(T + 'Learn: of all the figures on the page, only those on or near the screen are drawn', lib[0] > 40 and 1 <= lib[1] < 20, lib)
        pg.evaluate("()=>go('today')"); pg.wait_for_timeout(200)
        pg.tap('.hero [data-act=play]'); pg.wait_for_timeout(250); to_first_set(pg); drawn(pg, '#player .figpair canvas.posecv')
        px = pg.evaluate(PIXELS, '#player .figpair canvas.posecv')
        ok(T + 'US-207 the exercise screen draws the position from two angles, each with red muscles', px and px['cw'] > px['ch'] and px['left'] > 20 and px['right'] > 20, px)
        ok(T + 'the picture is drawn sharp: at least one canvas pixel per screen pixel', px and px['w'] >= px['cw'] and px['h'] >= px['ch'], px)
        ok(T + 'NFR-07 with the figure and the set pips, Done is on the first screen', pg.evaluate("()=>document.querySelector('#player [data-act=pdone]').getBoundingClientRect().bottom<=innerHeight") and pg.is_visible('#player .pips'))
        ok(T + 'the figure takes less than a quarter of the screen height', px and px['ch'] <= 844 * .25, px)
        bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on the exercise screen', not bad, bad[:5])
        pg.screenshot(path=os.path.join(SHOTS, f'v42-{lang}-set.png'))
        pg.evaluate('()=>{S.ui.rtimer=true;save()}')   # since 4.3 the rest timer is a choice; this check covers the screen with the timer
        pg.tap('#player [data-act=pdone]'); pg.wait_for_timeout(900); drawn(pg, '#player #nextstrip canvas.posecv')
        ok(T + 'rest screen: the done banner, the timer and the Next strip with its figure all fit on the first screen', pg.is_visible('#setdone') and pg.evaluate("()=>PL.rest>0") and pg.evaluate("()=>document.getElementById('nextstrip').getBoundingClientRect().bottom<=innerHeight"))
        px = pg.evaluate(PIXELS, '#player #nextstrip canvas.posecv')
        ok(T + 'rest screen: the Next strip figure is drawn and not blank', px and px['ink'] > .04 and px['cw'] >= 44, px)
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'nothing sticks out sideways on the rest screen', not o, o)
        pg.screenshot(path=os.path.join(SHOTS, f'v42-{lang}-rest.png'))
        pg.tap('#player #nextstrip'); drawn(pg, '#preview .figviews canvas.posecv')
        px = pg.evaluate(PIXELS, '#preview .figviews canvas.posecv')
        ok(T + 'preview: the large figure is drawn from two angles while the rest timer keeps running', px and px['left'] > 40 and px['right'] > 40 and pg.is_visible('#pvtimer'), px)
        sp = pg.evaluate(SPILL, '#pvfacts .stat'); ok(T + 'preview: no fact runs over the edge of its box', not sp, sp)
        bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on the preview', not bad, bad[:5])
        pg.screenshot(path=os.path.join(SHOTS, f'v42-{lang}-preview.png')); pg.tap('#preview [data-act=pvclose]')
        pg.evaluate("()=>{PL.rest=0;PL.effKey=null;PL.effOnly=false;advance()}"); pg.wait_for_timeout(250)
        pg.tap('#player [data-act=ptab][data-v=adjust]'); pg.wait_for_timeout(150)   # since 4.3 Swap is behind the Adjust tab
        pg.tap('#player [data-act=swap]'); drawn(pg, '#sheetbg [data-act=doswap] canvas.posecv')
        ok(T + 'swap list: the options show drawn figures', pg.evaluate("()=>[...document.querySelectorAll('#sheetbg [data-act=doswap] canvas.posecv')].filter(c=>c.dataset.drawn).length") >= 1)
        pg.tap('#sheetbg [data-act=sheetclose]'); pg.wait_for_timeout(150); pg.evaluate('()=>closePlayer()')
        pg.evaluate("()=>go('progress')"); pg.wait_for_timeout(200); pg.evaluate("()=>document.querySelector('#app .figbox.pose').scrollIntoView()"); drawn(pg, '#app .figbox.pose canvas.posecv')
        ok(T + 'Progress: the targets of 4.1 and drawn figures for the fitness checks are on one page', pg.evaluate("()=>!!document.getElementById('targets')") and pg.evaluate("()=>[...document.querySelectorAll('#app canvas.posecv')].filter(c=>c.dataset.drawn).length") >= 1)
        ctx.close()

    # ================= the figures follow the three looks =================
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='block')
    pg = ctx.new_page(); hook(pg, 'looks'); pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate(SEED, {'lang': 'en', 'name': 'Kim'}); pg.wait_for_timeout(300)
    pg.click('.hero [data-act=play]'); pg.wait_for_timeout(250); to_first_set(pg); drawn(pg, '#player .figpair canvas.posecv')
    seen = {}
    for look in ['navy', 'light', 'contrast']:
        pg.evaluate("(l)=>{S.ui.look=l;save();applyUI()}", look)
        pg.wait_for_function("l=>{const c=document.querySelector('#player .figpair canvas.posecv');return c&&c.dataset.drawn===l}", arg=look, timeout=8000); pg.wait_for_timeout(200)
        seen[look] = pg.evaluate(PIXELS, '#player .figpair canvas.posecv')
        ok(f'US-207 the {look} look: the figure on screen is redrawn in that look, with red muscles in both views', seen[look]['left'] > 20 and seen[look]['right'] > 20, seen[look])
    ok('the light look draws on a light background, the other two on a dark one', seen['light']['lum'] > 180 and seen['navy']['lum'] < 70 and seen['contrast']['lum'] < 30, {k: v['lum'] for k, v in seen.items()})
    ok('the three looks give three different pictures', len({tuple(v['bg']) for v in seen.values()}) == 3, {k: v['bg'] for k, v in seen.items()})
    pg.evaluate('()=>closePlayer()'); ctx.close()

    # ================= a narrow screen with extra-large text =================
    for lang, name in [('en', 'Sam'), ('fa', 'سارا')]:
        ctx = b.new_context(viewport={'width': 320, 'height': 568}, has_touch=True, is_mobile=True, locale='fa-IR' if lang == 'fa' else 'en-GB', service_workers='block')
        pg = ctx.new_page(); hook(pg, 'narrow ' + lang); T = f'[320 px, extra-large, {lang}] '
        pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate(SEED, {'lang': lang, 'name': name, 'ui': {'size': 'xl'}, 'card': True}); pg.wait_for_timeout(400)
        o = pg.evaluate(OVERFLOW, '#app'); ok(T + 'the card and Today fit the width', not o, o)
        pg.tap('#news42 [data-act=news42ok]'); pg.wait_for_timeout(200)
        pg.evaluate("()=>document.querySelector('#daylist .exrow canvas.posecv').scrollIntoView({block:'center'})"); drawn(pg, '#daylist .exrow canvas.posecv')
        o = pg.evaluate(OVERFLOW, '#app'); ok(T + "today's list with figures fits the width", not o, o)
        pg.evaluate("()=>document.getElementById('scroller').scrollTop=0"); pg.tap('.hero [data-act=play]'); pg.wait_for_timeout(250); to_first_set(pg); drawn(pg, '#player .figpair canvas.posecv')
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'the exercise screen with the figure fits the width', not o, o)
        ok(T + 'Done can be reached and is at least 44 px high', pg.evaluate("()=>{const d=document.querySelector('#player [data-act=pdone]');d.scrollIntoView({block:'center'});const r=d.getBoundingClientRect();return r.height>=44&&r.top>=0&&r.bottom<=innerHeight}"))
        pg.tap('#player [data-act=pdone]'); pg.wait_for_timeout(900)
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'the rest screen fits the width', not o, o)
        pg.evaluate("()=>document.getElementById('nextstrip').scrollIntoView({block:'center'})"); pg.tap('#player #nextstrip'); drawn(pg, '#preview .figviews canvas.posecv')
        o = pg.evaluate(OVERFLOW, '#preview'); ok(T + 'the preview fits the width', not o, o)
        sp = pg.evaluate(SPILL, '#pvfacts .stat'); ok(T + 'no fact runs over the edge of its box', not sp, sp)
        clash = pg.evaluate("()=>{const a=document.querySelector('#preview .ptop .cotag').getBoundingClientRect(),t=document.querySelector('#pvtimer').getBoundingClientRect();return !(a.right<=t.left+1||t.right<=a.left+1||a.bottom<=t.top+1||t.bottom<=a.top+1)}")
        ok(T + 'the rest timer does not cover the word "Preview"', pg.is_visible('#pvtimer') and not clash)
        pg.screenshot(path=os.path.join(SHOTS, f'v42-{lang}-narrow-preview.png'))
        ctx.close()

    # ================= small phones: Done stays within reach =================
    SET = "()=>{const d=document.querySelector('#player [data-act=pdone]').getBoundingClientRect(),h=document.querySelector('#player .phead').getBoundingClientRect(),n=document.querySelector('#player .pname').getBoundingClientRect(),f=document.querySelector('#player .figviews').getBoundingClientRect();return {done:d.top>=h.bottom&&d.bottom<=innerHeight,name:n.top>=h.bottom-1&&n.bottom<=innerHeight,fig:f.top>=h.bottom-1&&f.height>=90,top:document.getElementById('player').scrollTop,donebottom:Math.round(d.bottom)}}"
    FIRSTSET = "()=>{openPlayer();for(let i=0;i<8&&curStep().s.t!=='set';i++){cur().secDone[curStep().s.sec.id]=true;save();advance()}}"
    for w, h in [(360, 640), (375, 667), (360, 740)]:
        ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, service_workers='block')
        pg = ctx.new_page(); hook(pg, f'{w}x{h}'); T = f'[{w}x{h}] '
        pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate(SEED, {'lang': 'en', 'name': 'Sam'}); pg.wait_for_timeout(300)
        pg.evaluate(FIRSTSET); pg.wait_for_timeout(400); m = pg.evaluate(SET)
        ok(T + 'NFR-07 the figure, the exercise name and Done are all on the first screen, with nothing to scroll', m['done'] and m['name'] and m['fig'] and m['top'] == 0, m)
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'nothing sticks out sideways on the exercise screen', not o, o)
        pg.tap('#player [data-act=pdone]'); pg.wait_for_timeout(700)
        r = pg.evaluate("()=>{const s=document.querySelector('#player [data-act=restskip]').getBoundingClientRect(),b=document.getElementById('setdone').getBoundingClientRect(),h=document.querySelector('#player .phead').getBoundingClientRect();return {skip:s.bottom<=innerHeight,banner:b.top>=h.bottom-1,top:document.getElementById('player').scrollTop,h:Math.round(s.height)}}")
        ok(T + 'rest screen: the done banner and Skip rest are on the first screen', r['skip'] and r['banner'] and r['top'] == 0 and r['h'] >= 44, r)
        ctx.close()
    ctx = b.new_context(viewport={'width': 375, 'height': 667}, has_touch=True, is_mobile=True, service_workers='block')
    pg = ctx.new_page(); hook(pg, 'small xl'); pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate(SEED, {'lang': 'en', 'name': 'Sam', 'ui': {'size': 'xl'}}); pg.wait_for_timeout(300)
    pg.evaluate(FIRSTSET); pg.wait_for_timeout(400); m = pg.evaluate(SET)
    ok('[375x667, extra-large text] where Done cannot fit, the set opens scrolled just far enough to show it, with the name still in view', m['done'] and m['name'] and 0 < m['top'] < 200 and m['donebottom'] >= 667 - 14, m)
    pg.tap('#player [data-act=pdone]'); pg.wait_for_timeout(700)
    ok('[375x667, extra-large text] the rest screen starts at its top again', pg.evaluate("()=>document.getElementById('player').scrollTop") == 0 and pg.is_visible('#setdone'))
    pg.evaluate("()=>{document.getElementById('player').scrollTop=120}"); pg.wait_for_timeout(1300)
    ok('a screen that is only redrawn (the timer ticking) keeps its place', pg.evaluate("()=>document.getElementById('player').scrollTop") == 120)
    pg.evaluate("()=>{PL.rest=0;PL.effKey=null;PL.effOnly=false;advance()}"); pg.wait_for_timeout(400); m = pg.evaluate(SET)
    ok('[375x667, extra-large text] the next set shows Done again without the person scrolling', m['done'], m)
    pg.tap('#player [data-act=pinc]'); pg.wait_for_timeout(200)
    ok('changing the number of reps does not move the screen', pg.evaluate("()=>document.getElementById('player').scrollTop") == m['top'])
    ctx.close()

    # ================= reduced motion, and the time a figure takes =================
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce', service_workers='block')
    pg = ctx.new_page(); hook(pg, 'reduced'); pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate(SEED, {'lang': 'en', 'name': 'Lee'}); pg.wait_for_timeout(300)
    pg.evaluate("()=>document.getElementById('daylist').scrollIntoView()"); drawn(pg, '#daylist .exrow canvas.posecv')
    ok('NFR-32 with reduced motion the list figures appear without a fade', pg.evaluate("()=>[...document.querySelectorAll('#daylist canvas.posecv')].every(c=>getComputedStyle(c).animationName==='none')"))
    t = pg.evaluate("()=>{const ids=Object.keys(EXD).slice(0,12),c=document.createElement('canvas');c.style.cssText='position:fixed;left:0;top:0;width:68px;height:68px';document.body.appendChild(c);IYFigure.draw(c,ids[0],{key:'warm',views:0});const t0=performance.now();ids.forEach((id,i)=>IYFigure.draw(c,id,{key:'time'+i,views:0}));const t=(performance.now()-t0)/ids.length;c.remove();return t}")
    ok('NFR-11 a list figure takes under 150 ms to draw on a slow test machine', t < 150, t)
    ctx.close()

    # ================= the gallery of figures next to the installed app, and offline =================
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, service_workers='allow')
    pg = ctx.new_page(); hook(pg, 'offline'); pg.goto(URL); pg.wait_for_timeout(600); pg.evaluate(SEED, {'lang': 'en', 'name': 'Ada'}); pg.wait_for_timeout(900)
    ready = pg.evaluate("async()=>{const r=await navigator.serviceWorker.ready;return !!r.active}")
    cached = pg.evaluate("async()=>{const ks=await caches.keys();const c=await caches.open(ks[0]);return [ks,(await c.keys()).map(r=>new URL(r.url).pathname).join(' ')]}")
    ok('NFR-02 the two figure files are saved for offline use', ready and 'js/figure.js' in cached[1] and 'js/figure-data.js' in cached[1] and 'js/habit.js' in cached[1], cached)
    ok('the offline cache carries the app version', cached[0] == ['iron-years-v' + pg.evaluate('()=>VERSION')], cached[0])
    pg.reload(); pg.wait_for_timeout(700)
    ok('the installed app controls the page', pg.evaluate("()=>!!navigator.serviceWorker.controller"))
    g = ctx.new_page(); hook(g, 'gallery'); g.goto(URL + 'figures.html'); g.wait_for_timeout(900)
    ok('the gallery opens as its own page, not as the app', g.title() == 'Iron Years exercise figures' and g.locator('#app').count() == 0, g.title())
    ok('the gallery lists every exercise', g.locator('#grid article.card').count() >= 134, g.locator('#grid article.card').count())
    g.wait_for_function("()=>!!document.querySelector('#grid canvas[data-done]')", timeout=8000)
    ok('the gallery draws its figures', g.evaluate("()=>{const c=document.querySelector('#grid canvas[data-done]');return c.width>100&&c.height>50}"))
    g.close()
    ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(900)
    ok('NFR-02 with no internet the app opens', pg.is_visible('#daystrip') and pg.evaluate('()=>VERSION') == CUR)
    pg.click('.hero [data-act=play]'); pg.wait_for_timeout(250); to_first_set(pg); drawn(pg, '#player .figpair canvas.posecv')
    px = pg.evaluate(PIXELS, '#player .figpair canvas.posecv')
    ok('NFR-02 with no internet the exercise figure is drawn', px and px['left'] > 20 and px['right'] > 20, px)
    ctx.set_offline(False); ctx.close()

    # ================= the real update: 4.1.0 installed with data, then 4.2 is published at the same address =================
    if PREV41 and os.path.isdir(PREV41):
        site = {'root': PREV41}
        class Handler(http.server.SimpleHTTPRequestHandler):
            def translate_path(self, path):
                rel = path.split('?', 1)[0].split('#', 1)[0]
                rel = rel[len('/iron-years'):] if rel.startswith('/iron-years') else rel
                return os.path.join(site['root'], *[x for x in rel.split('/') if x and x not in ('.', '..')]) + ('/' if rel.endswith('/') else '')
            def send_head(self):
                # Always send the file. This plain server compares only file dates, so it would answer "not changed" for the new
                # sw.js whenever the 4.1.0 folder happens to be the newer one on disk. A real host compares the content.
                for h in ('If-Modified-Since', 'If-None-Match'):
                    if h in self.headers: del self.headers[h]
                return super().send_head()
            def log_message(self, *a): pass
        srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler); threading.Thread(target=srv.serve_forever, daemon=True).start()
        U = f'http://127.0.0.1:{srv.server_address[1]}/iron-years/'
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='en-GB', service_workers='allow')
        pg = ctx.new_page(); hook(pg, 'installed 4.1.0'); pg.goto(U); pg.wait_for_timeout(800)
        ok('rehearsal: version 4.1.0 is installed first', pg.evaluate('()=>VERSION') == '4.1.0')
        pg.evaluate("()=>{OB.lang='en';Object.assign(OB.profile,{name:'Shah',age:'40',exp:'exp',goal:'muscle',goals:['muscle','strength','health'],ms:['pushup20','pullupsN'],days:3,mins:45,coach:'cheer'});OB.profile.eq.kb=true;OB.profile.eq.bar=true;finishOB()}")
        pg.evaluate("()=>{openPlayer();for(let i=0;i<500&&PL.open&&!PL.end;i++){const {s}=curStep();if(PL.rest>0||PL.effOnly){PL.rest=0;PL.effKey=null;PL.effOnly=false;advance();continue}if(s.t==='set')logSet(s,suggest(s.x,s.i),true);else{cur().secDone[s.sec.id]=true;save();advance()}}if(!PL.end)finishWorkout();closePlayer()}")   # this runs in the 4.1.0 code
        pg.wait_for_timeout(1500)
        before = pg.evaluate("()=>({p:localStorage.getItem('iy.p.'+S.id),dev:localStorage.getItem('iy.device'),keys:Object.keys(localStorage).sort(),n:S.n,xp:xp(),id:S.id})")
        sw = pg.evaluate("async()=>{const r=await navigator.serviceWorker.ready;return [!!r.active,await caches.keys()]}")
        ok('rehearsal: 4.1.0 is saved for offline use and holds one finished workout', sw[0] and sw[1] == ['iron-years-v4.1.0'] and before['n'] == 1, [sw, before['n']])
        pg.close(); site['root'] = ROOT                      # publish the current version at the same address
        pg = ctx.new_page(); hook(pg, 'updated'); pg.goto(U); v = ''
        for i in range(40):
            pg.wait_for_timeout(500)
            try: v = pg.evaluate('()=>VERSION')
            except Exception: v = '(reloading)'
            if v == CUR: break
        ok('US-210 on reopening, the installed app updates itself to the current version within 20 seconds', v == CUR, v)
        pg.wait_for_timeout(900)
        after = pg.evaluate("()=>({p:localStorage.getItem('iy.p.'+S.id),dev:localStorage.getItem('iy.device'),keys:Object.keys(localStorage).sort(),n:S.n,xp:xp(),goals:goalsOf().join(),ms:S.profile.ms.join()})")
        # 4.2 changed nothing that is stored. 4.3 adds its settings (data format 5) and keeps an untouched copy of the old data.
        def kept(a, c, path=''):
            if not isinstance(a, dict): return [] if a == c else [path]
            return [path + '.' + k for k in a if not isinstance(c, dict) or k not in c] + [x for k in a if isinstance(c, dict) and k in c for x in kept(a[k], c[k], path + '.' + k)]
        pb, pa = json.loads(before['p']), json.loads(after['p'])
        ok('NFR-01 every value the person stored is as it was before the update', [x for x in kept(pb, pa) if x not in ('.dv',)] == [] and after['keys'] == sorted(before['keys'] + ['iy.bak']), [kept(pb, pa), after['keys']])
        ok('the update only adds the 4.3 settings to the person', sorted(set(pa) - set(pb)) == ['coolLast', 'xcount', 'xlast'] and sorted(set(pa['ui']) - set(pb['ui'])) == ['arest', 'rtimer'] and pa['ui']['rtimer'] is True, [sorted(set(pa) - set(pb)), sorted(set(pa['ui']) - set(pb['ui']))])
        ok('on the device only the app version and the data format changed', json.loads(after['dev'])['ver'] == CUR and {k: v for k, v in json.loads(after['dev']).items() if k not in ('ver', 'dv')} == {k: v for k, v in json.loads(before['dev']).items() if k not in ('ver', 'dv')})
        ok('US-313 sessions, points, goals and targets are the same', after['n'] == before['n'] and after['xp'] == before['xp'] and after['goals'] == 'muscle,strength,health' and after['ms'] == 'pushup20,pullupsN', after)
        ok('US-210 no setup again, and the one-time card about the figures is shown', pg.is_visible('#news42') and not pg.is_visible('#ob') and pg.is_visible('#daystrip'))
        caches = pg.evaluate("async()=>{const ks=await caches.keys();const c=await caches.open(ks[0]);return [ks,(await c.keys()).map(r=>new URL(r.url).pathname.split('/').pop()).join(' ')]}")
        ok('the old saved copy of the app is gone and the new one holds the figure files', caches[0] == ['iron-years-v' + CUR] and 'figure.js' in caches[1] and 'figure-data.js' in caches[1] and 'habit.js' in caches[1], caches)
        if v == CUR:
            pg.evaluate("()=>document.getElementById('daylist').scrollIntoView()"); drawn(pg, '#daylist .exrow canvas.posecv')
            ok('US-207 after the update the list shows drawn figures', pg.evaluate(PIXELS, '#daylist .exrow canvas.posecv')['ink'] > .04)
            ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(900)
            ok('NFR-02 the updated app works with no internet', pg.evaluate('()=>VERSION') == CUR and pg.is_visible('#daystrip'))
        else:
            ok('US-207 after the update the list shows drawn figures', False, 'the app did not update'); ok('NFR-02 the updated app works with no internet', False, 'the app did not update')
        ctx.set_offline(False); ctx.close(); srv.shutdown()
    else:
        print('  (update rehearsal skipped: set IRON_YEARS_PREV41 to a folder with the 4.1.0 code)')
    b.close()

print('\n=== SUMMARY ===')
bad = [r for r in RESULTS if not r[1]]
print(f'{len(RESULTS) - len(bad)} passed, {len(bad)} failed')
for r in bad: print('FAILED:', r[0], '::', str(r[2])[:300])
print('JS ERRORS:', ERRS if ERRS else 'none')
sys.exit(1 if bad or ERRS else 0)
