"""Browser checks for version 4.1: the lighter setup, several goals, targets, set feedback and the daily habit, in a real browser.

Covers what a simulated browser cannot measure: sizes of touch targets, what fits on a phone screen,
narrow screens with extra-large text, the press and burst effects, reduced motion, the real update from 4.0 and offline use.
See tests/README.md.
"""
import json, os, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
URL = os.environ.get('IRON_YEARS_URL', 'http://127.0.0.1:8765/')
SHOTS = os.path.join(HERE, 'screenshots'); os.makedirs(SHOTS, exist_ok=True)
CHROME = os.environ.get('CHROME_PATH'); LAUNCH = {'executable_path': CHROME} if CHROME else {}
PURITY = open(os.path.join(HERE, 'suite.py'), encoding='utf-8').read().split('PURITY="""')[1].split('"""')[0].replace('\\\\', '\\')
RESULTS = []; ERRS = []

def ok(name, cond, detail=''):
    RESULTS.append((name, bool(cond), detail)); print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(detail)[:300] if detail and not cond else ''))

# Nothing sticks out sideways: the page is no wider than the screen and every element of the open layer lies inside it.
OVERFLOW = """(root)=>{const out=[];if(document.documentElement.scrollWidth>innerWidth+1)out.push('page '+document.documentElement.scrollWidth);
 document.querySelectorAll(root+' *').forEach(e=>{if(e.closest('.burst,.confetti'))return;const r=e.getBoundingClientRect();if(r.width&&(r.left<-1||r.right>innerWidth+1))out.push((e.className||e.tagName)+' '+Math.round(r.left)+'..'+Math.round(r.right))});return out.slice(0,4)}"""
# Every control a finger has to hit is tall enough.
SMALL = """([root,min])=>[...document.querySelectorAll(root.split(",").map(r=>r.trim()+" button, "+r.trim()+" a[href]").join(", "))].filter(e=>e.getClientRects().length&&!e.disabled).map(e=>({t:(e.dataset.act||'')+' '+e.textContent.trim().slice(0,18),h:Math.round(e.getBoundingClientRect().height)})).filter(x=>x.h<min).slice(0,5)"""
HEIGHT = "(sel)=>Math.round(document.querySelector(sel).getBoundingClientRect().height)"
FIXED = """(()=>{const R=Date,fixed=new R('%s').getTime(),t0=R.now();window.Date=class extends R{constructor(...a){if(a.length)super(...a);else super(fixed+(R.now()-t0))}static now(){return fixed+(R.now()-t0)}}})()"""

def hook(pg, label):
    pg.on('pageerror', lambda e: ERRS.append(f'{label}: {e}'))
    pg.on('console', lambda m: ERRS.append(f'{label} console: {m.text}') if m.type == 'error' else None)

def to_first_set(pg):
    for _ in range(6):
        if pg.is_visible('#player [data-act=pdone]'): return
        if pg.is_visible('#player [data-act=secok]'): pg.click('#player [data-act=secok]'); pg.wait_for_timeout(120)

FINISH = "()=>{for(let i=0;i<500&&PL.open&&!PL.end;i++){const {s}=curStep();if(PL.rest>0||PL.effOnly){PL.rest=0;PL.effKey=null;PL.effOnly=false;advance();continue}if(s.t==='set')logSet(s,suggest(s.x,s.i),true);else{cur().secDone[s.sec.id]=true;save();advance()}}}"

with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)

    # ================= the whole setup by hand, in both languages, on a phone-sized screen =================
    for lang, name in [('en', 'Sam'), ('fa', 'سارا')]:
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='fa-IR' if lang == 'fa' else 'en-GB', service_workers='block')
        ctx.add_init_script(FIXED % '2026-12-16T10:00:00')        # a Wednesday
        pg = ctx.new_page(); hook(pg, lang); T = f'[{lang}] '
        pg.goto(URL); pg.wait_for_timeout(500)
        def page_checks(where, minh=44):
            bad = pg.evaluate(PURITY, lang); ok(T + f'no mixed language on {where}', not bad, bad[:5])
            o = pg.evaluate(OVERFLOW, '#ob'); ok(T + f'nothing sticks out sideways on {where}', not o, o)
            s = pg.evaluate(SMALL, ['#ob', minh]); ok(T + f'NFR-31 every control on {where} is at least {minh} px high', not s, s)
        pg.click(f'[data-act=oblang][data-v={lang}]')
        pg.fill('#obname', name); page_checks('the name page'); pg.click('[data-act=obnext]')
        page_checks('the age page'); pg.click('[data-act=obpick][data-f=age][data-v="40"]')
        pg.wait_for_selector('[data-act=obhq][data-k=heart]')
        ok(T + 'US-301 the health step shows one question with two buttons', pg.locator('#ob [data-act=obhq]').count() == 2)
        ok(T + 'NFR-31 Yes and No are at least 64 px high', pg.evaluate(HEIGHT, '#ob [data-act=obhq][data-v="1"]') >= 64 and pg.evaluate(HEIGHT, '#ob [data-act=obhq][data-v="0"]') >= 64)
        ok(T + 'US-301 the question, both answers and Next fit on the screen without scrolling', pg.evaluate("()=>document.getElementById('ob').scrollHeight<=innerHeight+1"))
        ok(T + 'NFR-33 the question has the focus when its page opens', pg.evaluate("()=>document.activeElement===document.querySelector('#ob h1')"))
        page_checks('a health question')
        for k in ['heart', 'chest']: pg.click(f'[data-act=obhq][data-k={k}][data-v="0"]')
        pg.wait_for_selector('[data-act=obhq][data-k=dizzy]'); page_checks('a health question with help')
        ok(T + 'US-301 one tap moved on by itself, twice', pg.evaluate("()=>OB.hq") == 2)
        pg.screenshot(path=os.path.join(SHOTS, f'v41-{lang}-health.png'))
        for k in ['dizzy', 'chronic', 'meds', 'joint', 'super', 'preg']: pg.click(f'[data-act=obhq][data-k={k}][data-v="0"]')
        pg.wait_for_selector('[data-act=obhq]', state='detached')
        ok(T + 'US-301 after the last answer the next step opens', pg.is_visible('[data-act=obnone]'))
        page_checks('the joints page'); pg.click('[data-act=obnext]')
        page_checks('the experience page'); pg.click('[data-act=obpick][data-f=exp][data-v=vet]'); pg.wait_for_selector('[data-act=eq]')
        for q in ['kb', 'bar', 'band']: pg.click(f'[data-act=eq][data-v={q}]')
        page_checks('the equipment page'); pg.click('[data-act=obnext]')
        ok(T + 'US-302 Next waits for a goal', pg.is_disabled('[data-act=obnext]'))
        for g in ['strength', 'muscle', 'lean']: pg.click(f'[data-act=obgoal][data-v={g}]')
        pg.click('[data-act=obgoal][data-v=power]'); pg.wait_for_timeout(150)
        ok(T + 'US-302 three goals are kept and a fourth is refused with a message', pg.evaluate("()=>OB.profile.goals.join()") == 'strength,muscle,lean' and pg.is_visible('#toast'))
        ok(T + 'FR-305 one line per goal says what it adds', pg.locator('#obmix .mixrow').count() == 3)
        page_checks('the goals page'); s = pg.evaluate(SMALL, ['#obgoals, #obmix', 50]); ok(T + 'NFR-31 the new controls on the goals page are at least 50 px high', not s, s); pg.screenshot(path=os.path.join(SHOTS, f'v41-{lang}-goals.png'))
        pg.click('[data-act=obnext]'); pg.wait_for_selector('#mslist')
        ok(T + 'FR-307 the target picker opens with a suggestion already chosen', pg.evaluate("()=>OB.profile.ms.length") == 1 and pg.locator('#mslist .mscard').count() >= 4)
        page_checks('the target picker'); s = pg.evaluate(SMALL, ['#mstabs, #mslist', 50]); ok(T + 'NFR-31 the new controls of the target picker are at least 50 px high', not s, s)
        for tab in ['life', 'skill', 'num', 'habit']:
            pg.click(f'#mstabs [data-v={tab}]'); pg.wait_for_timeout(80); page_checks(f'the target group {tab}')
        pg.click('#mstabs [data-v=num]'); first = pg.evaluate("()=>document.querySelector('#mslist .mscard:not(.on) [data-act=obms]').dataset.v")
        pg.click(f'#mslist [data-act=obms][data-v={first}]'); n0 = pg.evaluate(f"()=>OB.profile.msT['{first}']")
        pg.click(f'#mslist [data-act=obmsn][data-v={first}][data-d="1"]')
        ok(T + 'US-304 the plus button raises my number', pg.evaluate(f"()=>OB.profile.msT['{first}']") > n0)
        ok(T + 'NFR-31 the number buttons are at least 50 px', pg.evaluate(HEIGHT, f'#mslist [data-act=obmsn][data-v={first}][data-d="1"]') >= 50)
        pg.screenshot(path=os.path.join(SHOTS, f'v41-{lang}-targets.png'))
        pg.click('[data-act=obnext]'); page_checks('the time page'); pg.click('[data-act=obnext]')
        pg.click('[data-act=obpick][data-f=coach][data-v=cheer]'); page_checks('the coach page'); pg.click('[data-act=obnext]')
        page_checks('the look page'); pg.click('[data-act=obnext]'); page_checks('the ready page')
        pg.click('[data-act=obdone]'); pg.wait_for_timeout(500)
        ok(T + 'setup ends on Today with three goals and two targets saved', pg.evaluate("()=>S.profile.goals.length===3&&S.profile.goal==='strength'&&S.profile.ms.length===2"))

        # ---- Today: the day strip, and the Start button still in view
        r = pg.evaluate("()=>{const a=document.querySelector('.hero [data-act=play]').getBoundingClientRect(),t=document.querySelector('.tabs').getBoundingClientRect();return [Math.round(a.bottom),Math.round(t.top)]}")
        ok(T + 'US-309 with the day strip on top, the Start button is still on the first screen', r[0] <= r[1], r)
        ok(T + 'FR-316 the day strip is the first thing on Today', pg.evaluate("()=>document.getElementById('app').firstElementChild.id") == 'daystrip')
        ok(T + 'FR-316 seven day dots, none of them squashed', pg.evaluate("()=>[...document.querySelectorAll('#daystrip .wd i')].map(e=>{const r=e.getBoundingClientRect();return Math.abs(r.width-r.height)<1.5&&r.width>=18}).filter(Boolean).length") == 7)
        bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on Today', not bad, bad[:5])
        o = pg.evaluate(OVERFLOW, '#app'); ok(T + 'nothing sticks out sideways on Today', not o, o)
        s = pg.evaluate(SMALL, ['#wincard', 50]); ok(T + 'NFR-31 the small-win buttons are at least 50 px high', not s, s)
        pg.screenshot(path=os.path.join(SHOTS, f'v41-{lang}-today.png'))

        # ---- a button reacts under the finger (US-307)
        box = pg.locator('.hero [data-act=play]').bounding_box()
        pg.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2); pg.mouse.down(); pg.wait_for_timeout(260)
        tr = pg.evaluate("()=>getComputedStyle(document.querySelector('.hero [data-act=play]')).transform")
        pg.mouse.move(5, 5); pg.mouse.up(); pg.wait_for_timeout(120)
        ok(T + 'US-307 a pressed button shrinks slightly', tr.startswith('matrix(0.9'), tr)

        # ---- the small win
        k = pg.get_attribute('#wincard [data-act=windone]', 'data-k'); pg.click('#wincard [data-act=winnext]'); pg.wait_for_timeout(80)
        ok(T + 'US-310 "Another idea" swaps the task', pg.get_attribute('#wincard [data-act=windone]', 'data-k') != k)
        pg.click('#wincard [data-act=windone]'); pg.wait_for_timeout(150)
        ok(T + 'US-310 doing the small win makes today count', not pg.is_visible('#wincard') and pg.inner_text('#streaknum').strip() in ('1', '۱') and pg.locator('#daystrip .wd.on').count() == 1)
        ok(T + 'FR-312 a burst marks the moment', pg.locator('.burst').count() >= 1)
        bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language after the small win', not bad, bad[:5])
        pg.wait_for_timeout(1000); ok(T + 'NFR-32 the burst is gone within a second', pg.locator('.burst').count() == 0)

        # ---- a finished set (US-306)
        pg.click('.hero [data-act=play]'); pg.wait_for_timeout(200); to_first_set(pg)
        ok(T + 'NFR-31 the Done button is at least 80 px high', pg.evaluate(HEIGHT, '#player [data-act=pdone]') >= 80)
        ok(T + 'FR-312 set pips sit on the exercise page', pg.locator('#player .pmain .pips i').count() == pg.evaluate("()=>curStep().s.x.p.s"))
        pg.tap('#player [data-act=pdone]'); pg.wait_for_timeout(60)
        ok(T + 'FR-312 a burst appears on Done', pg.locator('.burst').count() >= 1)
        near = pg.evaluate("()=>{const b=[...document.querySelectorAll('.burst')].pop();return b?[parseFloat(b.style.left),parseFloat(b.style.top)]:null}")
        ok(T + 'FR-312 the burst is where the finger was, inside the screen', near and 0 < near[0] < 390 and 300 < near[1] < 844, near)
        ok(T + 'US-306 the rest screen shows the tick, the set count and the pips', pg.is_visible('#setdone .tickring') and pg.locator('#player .pmain > .pips i.on').count() == 1)
        ok(T + 'US-306 the feedback, the timer and Skip rest fit on the first screen', pg.evaluate("()=>document.querySelector('#player [data-act=restskip]').getBoundingClientRect().bottom<=innerHeight"))
        bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on the rest screen', not bad, bad[:5])
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'nothing sticks out sideways on the rest screen', not o, o)
        pg.screenshot(path=os.path.join(SHOTS, f'v41-{lang}-rest.png'))
        pg.evaluate(FINISH); pg.wait_for_timeout(300)
        ok(T + 'US-308 the finish screen shows the streak with seven days', pg.is_visible('#finstreak') and pg.locator('#finstreak .wd').count() == 7)
        ok(T + 'US-308 the top of the finish screen is not cut off', pg.evaluate("()=>{document.getElementById('player').scrollTop=0;return document.querySelector('#finish .trophyring').getBoundingClientRect().top>=0}"))
        bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on the finish screen', not bad, bad[:5])
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'nothing sticks out sideways on the finish screen', not o, o)
        pg.screenshot(path=os.path.join(SHOTS, f'v41-{lang}-finish.png'))
        pg.click('#finish [data-act=pclose]'); pg.wait_for_timeout(200)
        ok(T + 'FR-319 after training the heading names the next workout', pg.evaluate("()=>todayKind()") == 'done' and pg.is_visible('.hero [data-act=play]'))
        for v in ['progress', 'plan']:
            pg.evaluate(f"()=>go('{v}')"); pg.wait_for_timeout(150)
            bad = pg.evaluate(PURITY, lang); ok(T + f'no mixed language on {v}', not bad, bad[:5])
            o = pg.evaluate(OVERFLOW, '#app'); ok(T + f'nothing sticks out sideways on {v}', not o, o)
        ctx.close()

    # ================= a narrow phone with extra-large text and big buttons =================
    ctx = b.new_context(viewport={'width': 320, 'height': 640}, has_touch=True, is_mobile=True, locale='fa-IR', service_workers='block')
    ctx.add_init_script(FIXED % '2026-12-16T10:00:00')
    pg = ctx.new_page(); hook(pg, 'narrow'); pg.goto(URL); pg.wait_for_timeout(500)
    pg.click('[data-act=oblang][data-v=fa]')
    pg.evaluate("()=>{Object.assign(OB.profile,{name:'مریم',age:'70',exp:'new',coach:'calm'});OB.ui.size='xl';OB.ui.tap='big';OB.uiTouched=true;OB.profile.health.q={heart:true};OB.profile.goals=['independent','health','mobility'];OB.profile.goal='independent'}")
    for page in pg.evaluate("()=>obPages()"):
        s, _, q = page.partition(':')
        pg.evaluate("([s,q])=>{OB.step=obSteps().indexOf(s);OB.hq=+q||0;if(s==='ms'&&!OB.profile.ms.length)obGo(OB.step);else renderOB()}", [s, q]); pg.wait_for_timeout(40)
        o = pg.evaluate(OVERFLOW, '#ob'); ok(f'[narrow, extra-large] nothing sticks out sideways on setup page {page}', not o, o)
    pg.evaluate("()=>{OB.step=obSteps().indexOf('health');OB.hq=2;renderOB()}")
    ok('[narrow, extra-large] NFR-31 Yes and No are at least 76 px high with big buttons', pg.evaluate(HEIGHT, '#ob [data-act=obhq][data-v="1"]') >= 76)
    pg.evaluate("()=>{OB.step=obSteps().indexOf('ready');renderOB()}"); pg.click('[data-act=obdone]'); pg.wait_for_timeout(400)
    o = pg.evaluate(OVERFLOW, '#app'); ok('[narrow, extra-large] nothing sticks out sideways on Today', not o, o)
    o = pg.evaluate(OVERFLOW, '#top'); ok('[narrow, extra-large] nothing sticks out sideways in the top bar', not o, o)
    ok('[narrow, extra-large] the seven day dots stay round and inside the card', pg.evaluate("()=>{const c=document.getElementById('daystrip').getBoundingClientRect();return [...document.querySelectorAll('#daystrip .wd i')].every(e=>{const r=e.getBoundingClientRect();return Math.abs(r.width-r.height)<1.5&&r.left>=c.left&&r.right<=c.right})}"))
    pg.screenshot(path=os.path.join(SHOTS, 'v41-narrow-today.png'))
    pg.click('.hero [data-act=play]'); pg.wait_for_timeout(200); to_first_set(pg); pg.tap('#player [data-act=pdone]'); pg.wait_for_timeout(100)
    o = pg.evaluate(OVERFLOW, '#player'); ok('[narrow, extra-large] nothing sticks out sideways on the rest screen', not o, o)
    ok('[narrow, extra-large] the set feedback is not cut off at the top', pg.evaluate("()=>{document.getElementById('player').scrollTop=0;const h=document.querySelector('#player .phead').getBoundingClientRect();return document.getElementById('setdone').getBoundingClientRect().top>=h.bottom-1}"))
    pg.evaluate(FINISH); pg.wait_for_timeout(300)
    o = pg.evaluate(OVERFLOW, '#player'); ok('[narrow, extra-large] nothing sticks out sideways on the finish screen', not o, o)
    ok('[narrow, extra-large] the top of the finish screen can be reached', pg.evaluate("()=>{document.getElementById('player').scrollTop=0;return document.querySelector('#finish .trophyring').getBoundingClientRect().top>=0}"))
    pg.screenshot(path=os.path.join(SHOTS, 'v41-narrow-finish.png'))
    ctx.close()

    # ================= reduced motion: nothing moves =================
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='en-GB', reduced_motion='reduce', service_workers='block')
    pg = ctx.new_page(); hook(pg, 'reduced'); pg.goto(URL); pg.wait_for_timeout(500)
    pg.evaluate("()=>{OB.lang='en';Object.assign(OB.profile,{name:'Sam',age:'40',exp:'some',goal:'health',goals:['health'],coach:'calm'});finishOB()}"); pg.wait_for_timeout(300)
    pg.click('#wincard [data-act=windone]'); pg.wait_for_timeout(60)
    ok('NFR-32 with reduced motion the small win gives no burst, and still counts', pg.locator('.burst').count() == 0 and pg.evaluate("()=>S.wins.length") == 1)
    pg.click('.hero [data-act=play]'); pg.wait_for_timeout(200); to_first_set(pg); pg.tap('#player [data-act=pdone]'); pg.wait_for_timeout(60)
    ok('NFR-32 with reduced motion a finished set gives no burst, and the tick and words still show', pg.locator('.burst').count() == 0 and pg.is_visible('#setdone .tickring'))
    ok('NFR-32 with reduced motion the feedback does not animate', pg.evaluate("()=>getComputedStyle(document.getElementById('setdone')).animationName") == 'none')
    pg.evaluate("()=>{closePlayer();openOB(true,false,'goal')}"); pg.wait_for_timeout(100)
    ok('NFR-32 with reduced motion setup pages do not slide', pg.evaluate("()=>getComputedStyle(document.querySelector('#ob .obstep')).animationName") == 'none')
    ctx.close()

    # ================= the real update: 4.0 data already on the phone, then 4.1 opens =================
    FX = json.load(open(os.path.join(HERE, 'fixtures', 'v4.0.0.json'), encoding='utf-8'))
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='en-GB', service_workers='allow')
    ctx.add_init_script("(()=>{const d=%s;if(!localStorage.getItem('iy.seeded')){for(const k in d)localStorage.setItem(k,d[k]);localStorage.setItem('iy.seeded','1')}})()" % json.dumps(FX['storage']))
    pg = ctx.new_page(); hook(pg, 'update'); pg.goto(URL); pg.wait_for_timeout(700)
    ok('US-313 with 4.0 data on the phone, 4.1 opens on the list of people, not on setup', pg.is_visible('#picker') and not pg.is_visible('#ob'))
    pg.click(f"#picker [data-act=pick][data-id=\"{FX['people']['second']}\"]"); pg.wait_for_timeout(300)
    old = json.loads(FX['storage']['iy.p.' + FX['people']['second']])
    ok('US-313 progress and the goal are as they were', pg.evaluate("()=>S.n") == old['n'] and pg.evaluate("()=>S.profile.goal") == old['profile']['goal'] and pg.evaluate("()=>S.profile.goals.join()") == old['profile']['goal'])
    ok('US-314 the one-time card about 4.1 is shown', pg.is_visible('#news41'))
    bad = pg.evaluate(PURITY, 'fa'); ok('[fa] no mixed language on Today after the update', not bad, bad[:5])
    o = pg.evaluate(OVERFLOW, '#app'); ok('nothing sticks out sideways on Today after the update', not o, o)
    pg.click('#news41 [data-act=news41goals]'); pg.wait_for_timeout(200)
    ok('US-314 "Add goals" opens the goals page with the old goal as the main one', pg.locator('#ob [data-act=obgoal][aria-pressed=true]').count() == 1 and pg.get_attribute('#ob [data-act=obgoal][aria-pressed=true]', 'data-v') == old['profile']['goal'])
    pg.click('#ob [data-act=obclose]'); pg.wait_for_timeout(150)
    ok('FR-323 the card does not come back', not pg.is_visible('#news41'))
    ok('US-313 an untouched copy of the 4.0 data is kept', pg.evaluate("()=>JSON.parse(localStorage.getItem('iy.bak')).from") == '4.0.0')

    # ---- offline with the new file (NFR-36)
    pg.wait_for_timeout(900); ready = pg.evaluate("async()=>{const r=await navigator.serviceWorker.ready;return !!r.active}")
    cached = pg.evaluate("async()=>{const ks=await caches.keys();const c=await caches.open(ks[0]);return [ks[0],(await c.keys()).map(r=>new URL(r.url).pathname).join(' ')]}")
    ok('NFR-36 the new file is saved for offline use', ready and 'js/habit.js' in cached[1], cached)
    ok('FR-324 the offline cache carries the app version', cached[0] == 'iron-years-v' + pg.evaluate('()=>VERSION'), cached[0])
    ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(900)
    ok('NFR-36 the app opens without a connection', pg.is_visible('#picker') or pg.is_visible('#daystrip'))
    if pg.is_visible('#picker'): pg.click(f"#picker [data-act=pick][data-id=\"{FX['people']['second']}\"]"); pg.wait_for_timeout(300)
    ok('NFR-36 the day strip and the small win work without a connection', pg.is_visible('#daystrip') and pg.evaluate("()=>typeof dayStreak()==='number'&&winsAllowed().length>=5"))
    ctx.set_offline(False); ctx.close()
    b.close()

passed = sum(1 for r in RESULTS if r[1]); failed = [r for r in RESULTS if not r[1]]
print('\n=== SUMMARY ===\n%d passed, %d failed' % (passed, len(failed)))
for f in failed: print('FAILED:', f[0], '::', str(f[2])[:300])
print('JS ERRORS:', ERRS if ERRS else 'none')
sys.exit(1 if failed or ERRS else 0)
