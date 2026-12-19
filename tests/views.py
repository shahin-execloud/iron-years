"""Browser checks for version 4.0, with the exercise figures of 4.2: programme views, the figures and the three looks, in a real browser.

Covers what a simulated browser cannot measure: where things sit on the screen, sizes, real swipes,
the phone's back action, painted colours and offline use. See tests/README.md.
"""
import os, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
URL = os.environ.get('IRON_YEARS_URL', 'http://127.0.0.1:8765/')
SHOTS = os.path.join(HERE, 'screenshots'); os.makedirs(SHOTS, exist_ok=True)
CHROME = os.environ.get('CHROME_PATH'); LAUNCH = {'executable_path': CHROME} if CHROME else {}
PURITY = open(os.path.join(HERE, 'suite.py'), encoding='utf-8').read().split('PURITY="""')[1].split('"""')[0].replace('\\\\', '\\')
RESULTS = []; ERRS = []

def ok(name, cond, detail=''):
    RESULTS.append((name, bool(cond), detail)); print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(detail)[:300] if detail and not cond else ''))

SEED = """(o)=>{OB.lang=o.lang;Object.assign(OB.profile,{name:o.name,age:'40',exp:'some',goal:GOALS[1][0],days:3,mins:45,coach:'calm'});
 OB.profile.health.q={};OB.profile.eq.kb=true;OB.profile.eq.band=true;OB.profile.kbs=[8,12];Object.assign(OB.ui,o.ui||{});finishOB();
 const t=today();[-9,-7,-5,-2].forEach((k,j)=>{S.log.push({d:addDays(t,k),n:TPL[3][j%3].n,i:j,sets:14,dur:38,light:false,bal:false});S.n++});
 S.hist.pushup=[{d:t,reps:[12,11,10],eff:'hard'}];save();render()}"""
OVERFLOW = "()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('#app *,#vsw *,#player *,#preview *,.sheet *')].every(e=>{const r=e.getBoundingClientRect();return r.width===0||(r.left>=-1&&r.right<=innerWidth+1)})"
TOP = "(sel)=>Math.round(document.querySelector(sel).getBoundingClientRect().top)"

def swipe(pg, cdp, dx):
    y = 500; x0 = 195 - dx / 2
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y}]})
    for i in range(1, 6): cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x0 + dx * i / 5, 'y': y}]})
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); pg.wait_for_timeout(250)

def figure_ready(pg, sel):
    """Wait until the exercise figure inside sel has been drawn and has faded in. Figures are drawn just after the screen appears."""
    pg.wait_for_function("s=>{const c=document.querySelector(s+' canvas.posecv');return !!(c&&c.dataset.drawn)}", arg=sel, timeout=8000)
    pg.wait_for_timeout(400)

def to_first_set(pg):
    for _ in range(6):
        if pg.is_visible('#player [data-act=pdone]'): return
        if pg.is_visible('#player [data-act=secok]'): pg.click('#player [data-act=secok]'); pg.wait_for_timeout(120)

def red_share(pg, sel):
    """Share of an element's painted pixels that are clearly red."""
    import io
    from PIL import Image
    im = Image.open(io.BytesIO(pg.locator(sel).first.screenshot())).convert('RGB'); px = list(im.getdata())
    return sum(1 for r, g, b in px if r > 170 and g < 110 and b < 120) / len(px)

with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)
    for lang, name in [('en', 'Sam'), ('fa', 'سارا')]:
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='fa-IR' if lang == 'fa' else 'en-GB')
        pg = ctx.new_page(); pg.on('pageerror', lambda e: ERRS.append(f'{lang}: {e}')); pg.on('console', lambda m: ERRS.append(f'{lang} console: {m.text}') if m.type == 'error' else None)
        cdp = ctx.new_cdp_session(pg)
        pg.goto(URL); pg.wait_for_timeout(600); pg.evaluate(SEED, {'lang': lang, 'name': name}); pg.wait_for_timeout(300)
        T = f'[{lang}] '
        # ---- the switcher sits in the same place on all four views (FR-201)
        tops = {}
        for v in ['today', 'week', 'month']:
            pg.click(f'#vsw [data-v={v}]'); pg.wait_for_timeout(150); tops[v] = pg.evaluate(TOP, '#vsw .vsw')
            ok(T + f'no sideways overflow on {v}', pg.evaluate(OVERFLOW)); bad = pg.evaluate(PURITY, lang); ok(T + f'no mixed language on {v}', not bad, bad[:5])
            pg.screenshot(path=os.path.join(SHOTS, f'v4-{lang}-{v}.png'))
        pg.click('#vsw [data-v=now]'); pg.wait_for_timeout(250); tops['now'] = pg.evaluate(TOP, '#player .vsw')
        ok(T + 'FR-201 the switcher is at the same height on Now, Today, Week and Month', max(tops.values()) - min(tops.values()) <= 1, tops)
        ok(T + 'FR-201 the switcher buttons are the same size on Now as on the other views', pg.evaluate("()=>{const a=document.querySelector('#player .vsw button').getBoundingClientRect();return Math.round(a.height)}") >= 50)
        # ---- the phone's back action (FR-202)
        pg.go_back(); pg.wait_for_timeout(250)
        ok(T + 'FR-202 the back action from Now returns to Month and keeps the workout open', pg.is_visible('#mgrid') and pg.is_hidden('#player') and pg.evaluate('()=>PL.open'))
        pg.go_back(); pg.wait_for_timeout(250); ok(T + 'FR-202 the back action again returns to Week', pg.is_visible('#weekdays'))
        pg.go_forward(); pg.wait_for_timeout(200); pg.go_forward(); pg.wait_for_timeout(250); ok(T + 'FR-202 going forward returns to Now', pg.is_visible('#player'))
        # ---- real swipes, mirrored in Farsi (FR-202)
        nxt = -160 if lang == 'en' else 160
        swipe(pg, cdp, nxt); ok(T + 'FR-202 a real swipe moves from Now to Today', pg.evaluate('()=>pview') == 'today' and pg.is_hidden('#player'))
        swipe(pg, cdp, nxt); ok(T + 'FR-202 a real swipe moves from Today to Week', pg.evaluate('()=>pview') == 'week')
        swipe(pg, cdp, -nxt); swipe(pg, cdp, -nxt); ok(T + 'FR-202 swiping the other way returns to Now', pg.is_visible('#player'))
        # ---- Now: figure, Next strip, preview, timer (US-201, US-207)
        to_first_set(pg)
        ok(T + 'NFR-07 the main action (Done) is on the first screen without scrolling', pg.evaluate("()=>document.querySelector('#player [data-act=pdone]').getBoundingClientRect().bottom<=innerHeight"))
        ok(T + 'US-206 Done is the largest button on the exercise screen', pg.evaluate("()=>{const h=e=>e.getBoundingClientRect().width*e.getBoundingClientRect().height;const d=h(document.querySelector('#player [data-act=pdone]'));return [...document.querySelectorAll('#player .pmain button')].every(x=>h(x)<=d)}"))
        figure_ready(pg, '#player .figviews'); share = red_share(pg, '#player .figviews')
        ok(T + 'US-207 the working muscles are painted red on the exercise screen', share > .004, share)
        ok(T + 'no sideways overflow on Now', pg.evaluate(OVERFLOW)); bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on Now', not bad, bad[:5])
        pg.screenshot(path=os.path.join(SHOTS, f'v4-{lang}-now.png'))
        pg.evaluate('()=>{S.ui.rtimer=true;save()}')   # since 4.3 the rest timer is a choice; these checks cover the timer
        pg.click('#player [data-act=pdone]'); pg.wait_for_timeout(1300); r0 = pg.evaluate('()=>PL.rest')
        pg.click('#player #nextstrip'); pg.wait_for_timeout(1300)
        ok(T + 'US-201 the rest timer keeps running under the preview', pg.is_visible('#preview') and pg.evaluate('()=>PL.rest') < r0 and pg.is_visible('#pvtimer'))
        figure_ready(pg, '#preview .figviews'); share = red_share(pg, '#preview .figviews')
        ok(T + 'US-207 the preview paints the working muscles red', share > .004, share)
        ok(T + 'no sideways overflow on the preview', pg.evaluate(OVERFLOW)); bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on the preview', not bad, bad[:5])
        pg.screenshot(path=os.path.join(SHOTS, f'v4-{lang}-preview.png')); pg.click('#preview [data-act=pvclose]')
        pg.click('#player .vsw [data-v=week]'); pg.wait_for_timeout(1200)
        ok(T + 'US-205 the Now button shows the running rest timer on another view', pg.is_visible('#vsw [data-vswt]') and len(pg.inner_text('#vsw [data-vswt]')) >= 4)
        ok(T + 'US-211 the weekly body map paints the trained muscles red', red_share(pg, '#weekmap .figviews') > .004, red_share(pg, '#weekmap .figviews'))
        # ---- sizes (NFR-08)
        sizes = pg.evaluate("()=>({vsw:Math.min(...[...document.querySelectorAll('#vsw button')].map(e=>e.getBoundingClientRect().height)),day:Math.min(...[...document.querySelectorAll('.dayrow')].map(e=>e.getBoundingClientRect().height))})")
        ok(T + 'NFR-08 view buttons and day rows are at least 50 px high', sizes['vsw'] >= 50 and sizes['day'] >= 50, sizes)
        pg.click('#vsw [data-v=month]'); pg.wait_for_timeout(150)
        ok(T + 'NFR-08 calendar days are at least 50 px high and 40 px wide', pg.evaluate("()=>[...document.querySelectorAll('.mcell:not(.empty)')].every(e=>{const r=e.getBoundingClientRect();return r.height>=50&&r.width>=40})"))
        # ---- speed (NFR-11)
        ms = pg.evaluate("async()=>{const t=performance.now();go('week');await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const a=performance.now()-t;const u=performance.now();go('now');await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return Math.max(a,performance.now()-u)}")
        ok(T + 'NFR-11 switching views takes under 0.3 seconds', ms < 300, ms)
        pg.evaluate('()=>closePlayer()')
        ctx.close()

    # ---- gym mode, large text, every look (US-209, NFR-10)
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
    pg = ctx.new_page(); pg.on('pageerror', lambda e: ERRS.append(f'gym: {e}'))
    pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate(SEED, {'lang': 'en', 'name': 'Pat', 'ui': {'size': 'xl', 'tap': 'big', 'gym': True}}); pg.wait_for_timeout(200)
    for look, bg in [('navy', 'rgb(5, 13, 28)'), ('light', 'rgb(237, 242, 250)'), ('contrast', 'rgb(0, 0, 0)')]:
        pg.evaluate(f"()=>{{S.ui.look='{look}';save();go('today')}}"); pg.wait_for_timeout(150)
        ok(f'FR-215 the {look} look paints its own background', pg.evaluate("()=>getComputedStyle(document.body).backgroundColor") == bg, pg.evaluate("()=>getComputedStyle(document.body).backgroundColor"))
        ok(f'US-207 the {look} look paints today’s muscles red on the hero figure', red_share(pg, '#herofig') > .02, red_share(pg, '#herofig'))
        for v in ['today', 'week', 'month']:
            pg.evaluate(f"()=>go('{v}')"); pg.wait_for_timeout(100); ok(f'US-209 extra-large text fits on {v} in the {look} look', pg.evaluate(OVERFLOW))
        pg.screenshot(path=os.path.join(SHOTS, f'v4-look-{look}.png'))
    ok('NFR-08 with large buttons the view buttons are at least 62 px high', pg.evaluate("()=>Math.min(...[...document.querySelectorAll('#vsw button')].map(e=>e.getBoundingClientRect().height))") >= 62)
    pg.evaluate("()=>{S.ui.look='navy';save();go('now')}"); pg.wait_for_timeout(250); to_first_set(pg)
    ok('US-209 extra-large text fits on the exercise screen', pg.evaluate(OVERFLOW))
    pg.click('#player [data-act=pdone]'); pg.wait_for_timeout(300)
    for secs in [60, 9, 125]:
        pg.evaluate(f"()=>{{PL.rest={secs};PL.restTotal=Math.max(PL.restTotal,{secs});renderPlayer()}}"); pg.wait_for_timeout(80)
        w = pg.evaluate("()=>{const e=document.getElementById('restnum');const r=document.createRange();r.selectNodeContents(e);return r.getBoundingClientRect().width/innerWidth}")
        if secs >= 10: ok(f'NFR-10 in gym mode the rest timer digits fill at least 60% of the screen width ({secs})', w >= .6, w)
        else: ok('NFR-10 a single digit is still giant (over 30% of the screen width)', w >= .3, w)
    ok('NFR-10 the exercise name is large in gym mode', pg.evaluate("()=>{PL.rest=0;PL.resting=false;PL.effOnly=false;renderPlayer();return parseFloat(getComputedStyle(document.querySelector('#player .pname')).fontSize)}") >= 30)
    pg.evaluate('()=>closePlayer()'); ctx.close()

    # ---- reduced motion (US-209, FR-215)
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
    pg = ctx.new_page(); pg.goto(URL); pg.wait_for_timeout(400); pg.evaluate(SEED, {'lang': 'en', 'name': 'Kim'}); pg.wait_for_timeout(200)
    pg.click('#vsw [data-v=now]'); pg.wait_for_timeout(200); to_first_set(pg)
    ok('FR-215 with "reduce motion" on, the figure has no animation', pg.evaluate("()=>{const c=[...document.querySelectorAll('#player .figpair canvas.posecv')];return c.length===1&&c.every(u=>getComputedStyle(u).animationName==='none')}"))
    ctx.close()
    ctx = b.new_context(viewport={'width': 390, 'height': 844})
    pg = ctx.new_page(); pg.goto(URL); pg.wait_for_timeout(400); pg.evaluate(SEED, {'lang': 'en', 'name': 'Lee'}); pg.wait_for_timeout(200)
    pg.click('#vsw [data-v=now]'); pg.wait_for_timeout(200); to_first_set(pg)
    dur = pg.evaluate("()=>{const u=document.querySelector('#player .figpair canvas.posecv');const s=getComputedStyle(u);return [s.animationName,parseFloat(s.animationDuration)]}")
    ok('FR-215 the figure’s fade-in lasts under 0.3 seconds', dur[0] == 'figin' and dur[1] <= .3, dur)
    figure_ready(pg, '#player .figpair')
    ok('US-207 the exercise screen draws the position from two angles', pg.evaluate("()=>{const c=document.querySelector('#player .figpair canvas.posecv');return !!c.dataset.drawn&&c.width>300&&c.width>c.height}"))
    ok('US-207 the equipment and both angles are painted (the picture is not blank)', pg.evaluate("()=>{const c=document.querySelector('#player .figpair canvas.posecv'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let l=0,r=0,h=c.width>>1;for(let y=0;y<c.height;y+=3)for(let x=0;x<c.width;x+=3){const i=(y*c.width+x)*4;if(d[i]>170&&d[i+1]<110&&d[i+2]<120){if(x<h)l++;else r++}}return l>20&&r>20}"))
    # since 4.3 the Next strip is on the rest screen, not on the exercise screen
    pg.click('#player [data-act=pdone]'); pg.wait_for_timeout(300); pg.click('#player #nextstrip'); figure_ready(pg, '#preview')
    t = pg.evaluate("()=>{const c=document.querySelector('#preview canvas.posecv');const t0=performance.now();IYFigure.draw(c,c.dataset.pose,{key:'timing'});return performance.now()-t0}")
    ok('NFR-11 a large figure is drawn in under 1.5 seconds on a slow test machine, after the screen has appeared', t < 1500, t)
    pg.click('#preview [data-act=pvclose]')
    pg.evaluate('()=>closePlayer()')

    # ---- offline with the new files (NFR-02)
    pg.wait_for_timeout(900); ready = pg.evaluate("async()=>{const r=await navigator.serviceWorker.ready;return !!r.active}")
    cached = pg.evaluate("async()=>{const k=await caches.keys();const c=await caches.open(k[0]);const r=await c.keys();return [k[0],r.map(x=>new URL(x.url).pathname.split('/').slice(-2).join('/'))]}")
    ok('NFR-02 the new files are saved for offline use', ready and all(f in cached[1] for f in ['css/tokens.css', 'js/muscles.js', 'js/anatomy.js', 'js/views.js']), cached)
    ok('FR-216 the offline cache carries the app version', cached[0] == 'iron-years-v' + pg.evaluate('()=>VERSION'), cached[0])
    ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(900)
    ok('NFR-02 with no internet the app opens with the figure', pg.is_visible('#herofig svg') and red_share(pg, '#herofig') > .02)
    pg.click('#vsw [data-v=week]'); pg.wait_for_timeout(150); a = pg.is_visible('#weekdays'); pg.click('#vsw [data-v=month]'); pg.wait_for_timeout(150); c = pg.is_visible('#mgrid')
    pg.click('#vsw [data-v=now]'); pg.wait_for_timeout(200); to_first_set(pg); pg.click('#player [data-act=pdone]'); pg.wait_for_timeout(250); pg.click('#player #nextstrip'); pg.wait_for_timeout(150)
    ok('NFR-02 Week, Month, Now and the preview all work with no internet', a and c and pg.is_visible('#preview .figpair'))
    ctx.set_offline(False); b.close()

print('\n=== SUMMARY ===')
failed = [r for r in RESULTS if not r[1]]
print(f'{len(RESULTS) - len(failed)} passed, {len(failed)} failed')
for f in failed: print('FAILED:', f[0], '::', str(f[2])[:400])
print('JS ERRORS:', ERRS if ERRS else 'none')
sys.exit(1 if failed or ERRS else 0)
