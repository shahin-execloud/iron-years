"""Browser checks for version 4.3, in a real browser.

Covers what a simulated browser cannot do: what really fits on the first screen of the exercise screen and of the rest
screen, the size of the new buttons, the three looks, a narrow screen with extra-large text, both calendars in the
month grid, offline use with the two new files, and a real update from an installed 4.2.0. See tests/README.md.

The update rehearsal needs the 4.2.0 code in a folder:
  git worktree add /tmp/iy420 v4.2.0 && IRON_YEARS_PREV42=/tmp/iy420 python3 tests/v43.py
"""
import http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
URL = os.environ.get('IRON_YEARS_URL', 'http://127.0.0.1:8765/')
PREV42 = os.environ.get('IRON_YEARS_PREV42', '')
CUR = re.search(r"const VERSION='([0-9.]+)'", open(os.path.join(ROOT, 'js', 'app.js'), encoding='utf-8').read()).group(1)
SHOTS = os.path.join(HERE, 'screenshots'); os.makedirs(SHOTS, exist_ok=True)
CHROME = os.environ.get('CHROME_PATH'); LAUNCH = {'executable_path': CHROME} if CHROME else {}
PURITY = open(os.path.join(HERE, 'suite.py'), encoding='utf-8').read().split('PURITY="""')[1].split('"""')[0].replace('\\\\', '\\')
RESULTS = []; ERRS = []

def ok(name, cond, detail=''):
    RESULTS.append((name, bool(cond), detail)); print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(detail)[:300] if detail and not cond else ''))

def hook(pg, label):
    pg.on('pageerror', lambda e: ERRS.append(f'{label}: {e}'))
    pg.on('console', lambda m: ERRS.append(f'{label} console: {m.text}') if m.type == 'error' else None)

# A new person with a bar and weights, and some history so that the History tab and Progress have dates to show.
SEED = """(o)=>{OB.lang=o.lang;Object.assign(OB.profile,{name:o.name,age:'40',exp:'some',goal:'health',goals:['health','strength'],ms:[],days:3,mins:45,coach:'calm'});
 OB.profile.health.q={};OB.profile.eq.kb=true;OB.profile.eq.bar=true;OB.profile.kbs=[8,12];Object.assign(OB.ui,o.ui||{});finishOB();
 const t=today();[-9,-7,-5,-2].forEach((k,j)=>{S.log.push({d:addDays(t,k),n:TPL[3][j%3].n,i:j,sets:14,dur:38,light:false,bal:false,x:j===3?[{id:'plank',v:30}]:undefined});S.n++});
 plan().secs.flatMap(s=>s.ex||[]).forEach(x=>{S.hist[x.e.id]=[{d:addDays(t,-9),reps:[8,8],eff:'solid'},{d:addDays(t,-5),reps:[9,8],eff:'solid'}]});save();render()}"""
OVERFLOW = """(root)=>{const out=[];if(document.documentElement.scrollWidth>innerWidth+1)out.push('page '+document.documentElement.scrollWidth);
 document.querySelectorAll(root+' *').forEach(e=>{if(e.closest('.burst,.confetti,[hidden]'))return;const r=e.getBoundingClientRect();if(r.width&&(r.left<-1||r.right>innerWidth+1))out.push((e.className||e.tagName)+' '+Math.round(r.left)+'..'+Math.round(r.right))});return out.slice(0,4)}"""
# Where the parts of the exercise screen are: is each one fully on the first screen, with nothing scrolled?
SET = """()=>{const p=document.getElementById('player'),q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {top:Math.round(r.top),bottom:Math.round(r.bottom),h:Math.round(r.height)}};
 const head=document.querySelector('#player .phead').getBoundingClientRect().bottom;const on=r=>!!r&&r.top>=head-1&&r.bottom<=innerHeight;
 const f=q('#player .figpair'),n=q('#player .pname'),d=q('#player [data-act=pdone]'),t=q('#player .ptabs');return {fig:on(f),name:on(n),done:on(d),tabs:on(t),top:p.scrollTop,tabh:t&&t.h,scrolls:p.scrollHeight>p.clientHeight+1,d:d,t:t,vh:innerHeight}}"""
# Small buttons: every visible one inside root is at least 44 px high and 44 px wide.
SMALL = """(root)=>[...document.querySelectorAll(root+' button, '+root+' a[href]')].filter(e=>!e.closest('[hidden]')&&e.getBoundingClientRect().width>0).map(e=>{const r=e.getBoundingClientRect();return {a:e.dataset.act||e.textContent.trim().slice(0,12),w:Math.round(r.width),h:Math.round(r.height)}}).filter(x=>x.h<44||x.w<44)"""
# Works through the workout until the rest between two exercises (where the suggestions are), or to the cooldown.
BETWEEN = """()=>{for(let i=0;i<80&&PL.open&&!PL.end;i++){if(inRest()){if(PL.last&&PL.last.exDone&&document.getElementById('xopts'))return true;PL.rest=0;PL.effKey=null;advance();continue}const {s}=curStep();if(s.t==='set')logSet(s,suggest(s.x,s.i),true);else{cur().secDone[s.sec.id]=true;save();advance()}}return false}"""
COOL = """()=>{for(let i=0;i<300&&PL.open&&!PL.end;i++){if(inRest()){PL.rest=0;PL.effKey=null;advance();continue}const {s}=curStep();if(s.t==='set')logSet(s,suggest(s.x,s.i),true);else if(s.sec.id==='cool'){renderPlayer();return true}else{cur().secDone[s.sec.id]=true;save();advance()}}return false}"""

def drawn(pg, sel, timeout=8000):
    pg.wait_for_function("s=>{const c=document.querySelector(s);return !!(c&&c.dataset.drawn)}", arg=sel, timeout=timeout); pg.wait_for_timeout(350)

def to_first_set(pg):
    for _ in range(6):
        if pg.is_visible('#player [data-act=pdone]'): return
        if pg.is_visible('#player [data-act=secok]'): pg.click('#player [data-act=secok]'); pg.wait_for_timeout(120)

with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH, args=['--no-sandbox'])

    # ================= a phone, in both languages =================
    for lang, name in [('en', 'Sam'), ('fa', 'سارا')]:
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='fa-IR' if lang == 'fa' else 'en-GB', service_workers='block')
        pg = ctx.new_page(); hook(pg, lang); T = f'[{lang}] '
        pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate(SEED, {'lang': lang, 'name': name}); pg.wait_for_timeout(400)
        ok(T + 'a new person sees no "what is new" card', not pg.is_visible('#news43') and not pg.is_visible('#news42'))
        pg.tap('.hero [data-act=play]'); pg.wait_for_timeout(250); to_first_set(pg); drawn(pg, '#player .figpair canvas.posecv')
        m = pg.evaluate(SET)
        ok(T + 'US-05 the figure, the name, Done and the three tabs are all on the first screen, with nothing scrolled', m['fig'] and m['name'] and m['done'] and m['tabs'] and m['top'] == 0, m)
        ok(T + 'US-05 nothing is below the first screen: the exercise screen does not scroll', not m['scrolls'], m)
        ok(T + 'US-06 the tabs are at least 44 px high', m['tabh'] >= 44, m)
        ok(T + 'US-05 there is one main (filled) button on the screen', pg.evaluate("()=>[...document.querySelectorAll('#player .pmain .primary')].filter(e=>!e.closest('[hidden]')&&e.getBoundingClientRect().width>0).length") == 1)
        bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on the exercise screen', not bad, bad[:5])
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'nothing sticks out sideways on the exercise screen', not o, o)
        pg.screenshot(path=os.path.join(SHOTS, f'v43-{lang}-set.png'))
        for k in ['how', 'adjust', 'hist']:
            pg.tap(f'#player [data-act=ptab][data-v={k}]'); pg.wait_for_timeout(200)
            vis = pg.evaluate("k=>{const e=document.getElementById('pp-'+k),r=e.getBoundingClientRect();return {shown:!e.hidden&&r.height>20,top:Math.round(r.top),vh:innerHeight,others:['how','adjust','hist'].filter(x=>x!==k).every(x=>document.getElementById('pp-'+x).hidden)}}", k)
            ok(T + f'US-06 the {k} tab opens its panel, alone, and brings it into view', vis['shown'] and vis['others'] and vis['top'] < vis['vh'] - 40, vis)
            sm = pg.evaluate(SMALL, '#pp-' + k); ok(T + f'NFR touch: every button in the {k} panel is at least 44 px', not sm, sm)
            o = pg.evaluate(OVERFLOW, '#player'); ok(T + f'nothing sticks out sideways with the {k} tab open', not o, o)
            bad = pg.evaluate(PURITY, lang); ok(T + f'no mixed language with the {k} tab open', not bad, bad[:5])
            pg.screenshot(path=os.path.join(SHOTS, f'v43-{lang}-tab-{k}.png'))
        ok(T + 'US-11 the History tab shows two past sessions with both calendars', pg.evaluate("()=>[...document.querySelectorAll('#exhist li .dual')].filter(d=>d.querySelector('.d1').textContent&&d.querySelector('.d2').textContent).length") == 2)
        pg.tap('#player [data-act=ptab][data-v=hist]'); pg.wait_for_timeout(150)
        ok(T + 'US-06 tapping the open tab closes it, and the screen is the plain one again', pg.evaluate("()=>['how','adjust','hist'].every(x=>document.getElementById('pp-'+x).hidden)"))
        # the rest screen without the timer
        pg.evaluate("()=>{document.getElementById('player').scrollTop=0}")
        pg.tap('#player [data-act=pdone]'); pg.wait_for_timeout(700)
        r = pg.evaluate("()=>{const q=s=>{const e=document.querySelector(s);return e?e.getBoundingClientRect():null},rb=q('#readybtn'),sd=q('#setdone'),nx=q('#nextstrip'),tg=q('#player [data-act=rtimer]');return {ready:!!rb&&rb.bottom<=innerHeight&&rb.height>=44,banner:!!sd&&sd.top>=0,next:!!nx&&nx.bottom<=innerHeight,toggle:!!tg&&tg.bottom<=innerHeight&&tg.height>=44,top:document.getElementById('player').scrollTop,clock:!!document.getElementById('restnum'),free:!!document.getElementById('restfree')}}")
        ok(T + 'US-07 the rest screen shows the banner, Ready, the Next strip and the timer switch on the first screen', r['ready'] and r['banner'] and r['next'] and r['toggle'] and r['top'] == 0, r)
        ok(T + 'US-08 a new person has no countdown, only the time rested', r['free'] and not r['clock'], r)
        pg.wait_for_timeout(2300)
        ok(T + 'US-07 the time rested counts up on its own', pg.evaluate("()=>{const t=document.getElementById('restel').textContent;return /[2-9۲-۹]$/.test(t)}"), pg.inner_text('#restel'))
        ok(T + 'US-07 after the seconds have passed the same set is still waiting', pg.evaluate("()=>inRest()") and pg.is_visible('#readybtn'))
        bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on the rest screen', not bad, bad[:5])
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'nothing sticks out sideways on the rest screen', not o, o)
        pg.screenshot(path=os.path.join(SHOTS, f'v43-{lang}-rest.png'))
        pg.tap('#player [data-act=rtimer]'); pg.wait_for_timeout(300)
        r = pg.evaluate("()=>{const rb=document.getElementById('readybtn').getBoundingClientRect(),n=document.getElementById('restnum');return {clock:!!n,ready:rb.bottom<=innerHeight,adj:document.querySelectorAll('#player [data-act=restadj]').length,on:S.ui.rtimer}}")
        ok(T + 'US-08 one tap on the switch brings the countdown, with Ready still on the first screen', r['clock'] and r['ready'] and r['adj'] == 2 and r['on'] is True, r)
        sm = pg.evaluate(SMALL, '#player .pmain'); ok(T + 'NFR touch: every button on the rest screen with the timer is at least 44 px', not sm, sm)
        pg.screenshot(path=os.path.join(SHOTS, f'v43-{lang}-rest-timer.png'))
        pg.evaluate("()=>{PL.rest=2}"); pg.wait_for_timeout(3200)
        ok(T + 'US-08 at zero the app says the time is up and waits on the same set', pg.is_visible('#restover') and pg.evaluate("()=>inRest()&&PL.rest===0"))
        pg.tap('#player [data-act=rtimer]'); pg.wait_for_timeout(200)
        pg.tap('#player #readybtn'); pg.wait_for_timeout(300)
        ok(T + 'US-07 Ready opens the next set', pg.is_visible('#player [data-act=pdone]') and not pg.evaluate("()=>inRest()"))
        # between two exercises
        got = pg.evaluate(BETWEEN); pg.wait_for_timeout(600)
        ok(T + 'US-09 between two exercises the rest screen offers one to three things to do', got and 1 <= pg.locator('#xopts .xopt').count() <= 3)
        r = pg.evaluate("()=>{const rb=document.getElementById('readybtn').getBoundingClientRect(),x=document.getElementById('xopts').getBoundingClientRect();return {ready:rb.bottom<=innerHeight,below:x.top>=rb.bottom-1}}")
        ok(T + 'US-09 Ready stays on the first screen, above the suggestions', r['ready'] and r['below'], r)
        sm = pg.evaluate(SMALL, '#xopts'); ok(T + 'NFR touch: the suggestion buttons are at least 44 px', not sm, sm)
        pg.evaluate("()=>document.getElementById('xopts').scrollIntoView({block:'center'})"); pg.wait_for_timeout(500)
        ok(T + 'US-09 each suggestion shows a drawn figure', pg.evaluate("()=>[...document.querySelectorAll('#xopts .xopt canvas.posecv')].filter(c=>c.dataset.drawn).length") >= 1)
        pg.tap('#xopts .xopt [data-act=xlog]'); pg.wait_for_timeout(300)
        ok(T + 'US-10 one tap logs the extra and says so', pg.evaluate("()=>cur().extras.length") == 1 and pg.is_visible('#toast') and pg.locator('#xopts .xopt.done').count() == 1)
        sm = pg.evaluate(SMALL, '#xopts .xopt.done'); ok(T + 'NFR touch: the buttons that correct a logged extra are at least 44 px', not sm, sm)
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'nothing sticks out sideways with a logged extra', not o, o)
        spill = pg.evaluate("()=>[...document.querySelectorAll('#xopts .xopt')].map(e=>{const r=e.getBoundingClientRect();return [...e.children].filter(c=>{const q=c.getBoundingClientRect();return q.left<r.left-1||q.right>r.right+1||q.bottom>r.bottom+1}).length}).reduce((a,b)=>a+b,0)")
        ok(T + 'nothing runs over the edge of a suggestion box', spill == 0, spill)
        bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on the rest screen with suggestions', not bad, bad[:5])
        pg.screenshot(path=os.path.join(SHOTS, f'v43-{lang}-between.png'), full_page=False)
        # the cooldown
        ok(T + 'the workout reaches the cooldown', pg.evaluate(COOL)); pg.wait_for_timeout(400)
        c = pg.evaluate("()=>{const rows=[...document.querySelectorAll('#player .checklist [data-stretch]')];return {n:rows.length,fig:rows.filter(r=>{const f=r.querySelector('.sfig svg');return f&&f.getBoundingClientRect().height>30}).length,lit:rows.filter(r=>r.querySelector('use.hot')).length,forw:rows.filter(r=>r.querySelector('.forwhat').getBoundingClientRect().height>8).length,today:!!document.getElementById('cooltoday')}}")
        ok(T + 'US-01 every stretch shows what it is for, in words and on a figure', c['n'] >= 3 and c['fig'] == c['n'] and c['lit'] == c['n'] and c['forw'] == c['n'] and c['today'], c)
        red = pg.evaluate("()=>{const u=document.querySelector('#player .checklist [data-stretch] use.hot');const f=getComputedStyle(u).fill;return f}")
        ok(T + 'US-04 the target muscle of a stretch is painted (it has a fill)', bool(red) and red != 'none', red)
        sm = pg.evaluate(SMALL, '#player .checklist'); ok(T + 'NFR touch: every stretch row is at least 44 px', not sm, sm)
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'nothing sticks out sideways on the cooldown', not o, o)
        bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on the cooldown', not bad, bad[:5])
        pg.screenshot(path=os.path.join(SHOTS, f'v43-{lang}-cooldown.png'))
        pg.tap('#player [data-act=secok]'); pg.wait_for_timeout(700)
        ok(T + 'US-10 the summary lists the extra', pg.is_visible('#finish') and pg.evaluate("()=>!!document.getElementById('finextras')"))
        bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on the summary', not bad, bad[:5])
        pg.evaluate('()=>closePlayer()'); pg.wait_for_timeout(200)
        # both calendars
        pg.evaluate("()=>go('month')"); pg.wait_for_timeout(300)
        g = pg.evaluate("()=>{const cells=[...document.querySelectorAll('#mgrid .mcell:not(.empty)')];const bad=cells.filter(c=>{const a=c.querySelector('b').getBoundingClientRect(),s=c.querySelector('small.d2').getBoundingClientRect(),r=c.getBoundingClientRect();return !(s.height>5&&s.top>=a.bottom-3&&s.bottom<=r.bottom+1&&s.left>=r.left-1&&s.right<=r.right+1)});return {n:cells.length,bad:bad.length,h:Math.round(Math.min(...cells.map(c=>c.getBoundingClientRect().height))),head:document.getElementById('month2').getBoundingClientRect().height>8}}")
        ok(T + 'US-11 every day of the month shows both day numbers, one under the other, inside its cell', g['n'] >= 28 and g['bad'] == 0 and g['head'], g)
        ok(T + 'NFR touch: the day cells are still at least 44 px high', g['h'] >= 44, g)
        o = pg.evaluate(OVERFLOW, '#app'); ok(T + 'nothing sticks out sideways on Month', not o, o)
        bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on Month', not bad, bad[:5])
        pg.screenshot(path=os.path.join(SHOTS, f'v43-{lang}-month.png'))
        for v in ['week', 'progress']:
            pg.evaluate("v=>go(v)", v); pg.wait_for_timeout(300)
            n = pg.evaluate("()=>[...document.querySelectorAll('#app .dual')].filter(d=>d.querySelector('.d1').getBoundingClientRect().width>0&&d.querySelector('.d2').getBoundingClientRect().width>0).length")
            ok(T + f'US-11 {v} shows its dates in both calendars', n >= (7 if v == 'week' else 4), n)
            o = pg.evaluate(OVERFLOW, '#app'); ok(T + f'nothing sticks out sideways on {v}', not o, o)
            bad = pg.evaluate(PURITY, lang); ok(T + f'no mixed language on {v}', not bad, bad[:5])
            pg.screenshot(path=os.path.join(SHOTS, f'v43-{lang}-{v}.png'), full_page=True)
        pg.evaluate("()=>go('plan')"); pg.wait_for_timeout(300)
        ok(T + 'US-08 the settings hold the two new switches, at least 44 px high', pg.evaluate("()=>['rtimer','arest'].every(k=>{const e=document.querySelector('#app [data-act=ui][data-k='+k+']');return e&&e.getBoundingClientRect().height>=44})"))
        bad = pg.evaluate(PURITY, lang); ok(T + 'no mixed language on Me', not bad, bad[:5])
        ctx.close()

    # ================= small phones: the exercise screen and the rest screen still fit =================
    for (w, h) in [(360, 640), (375, 667), (360, 740)]:
        ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True, locale='en-GB', service_workers='block')
        pg = ctx.new_page(); hook(pg, f'{w}x{h}'); T = f'[{w}x{h}] '
        pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate(SEED, {'lang': 'en', 'name': 'Sam'}); pg.wait_for_timeout(300)
        pg.evaluate("()=>{openPlayer();for(let i=0;i<20&&curStep().s.t!=='set';i++){cur().secDone[curStep().s.sec.id]=true;save();advance()}}"); pg.wait_for_timeout(500)
        m = pg.evaluate(SET)
        ok(T + 'NFR-07 the figure, the name and Done are on the first screen, with nothing scrolled', m['fig'] and m['name'] and m['done'] and m['top'] == 0, m)
        ok(T + 'US-05 the three tabs are on the first screen too', m['tabs'], m)
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'nothing sticks out sideways on the exercise screen', not o, o)
        pg.tap('#player [data-act=pdone]'); pg.wait_for_timeout(600)
        r = pg.evaluate("()=>{const rb=document.getElementById('readybtn').getBoundingClientRect(),sd=document.getElementById('setdone').getBoundingClientRect(),hd=document.querySelector('#player .phead').getBoundingClientRect();return {ready:rb.bottom<=innerHeight&&rb.height>=44,banner:sd.top>=hd.bottom-1,top:document.getElementById('player').scrollTop}}")
        ok(T + 'US-07 the done banner and Ready are on the first screen of the rest', r['ready'] and r['banner'] and r['top'] == 0, r)
        pg.tap('#player [data-act=rtimer]'); pg.wait_for_timeout(300)
        r = pg.evaluate("()=>{const rb=document.getElementById('readybtn').getBoundingClientRect();return {ready:rb.bottom<=innerHeight,clock:!!document.getElementById('restnum')}}")
        ok(T + 'US-08 with the countdown switched on, Ready is still on the first screen', r['ready'] and r['clock'], r)
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'nothing sticks out sideways on the rest screen', not o, o)
        ctx.close()

    # ================= a narrow screen with extra-large text and big buttons, in both languages =================
    for lang, name in [('en', 'Sam'), ('fa', 'سارا')]:
        ctx = b.new_context(viewport={'width': 320, 'height': 568}, has_touch=True, is_mobile=True, locale='fa-IR' if lang == 'fa' else 'en-GB', service_workers='block')
        pg = ctx.new_page(); hook(pg, 'narrow ' + lang); T = f'[320 px, extra-large, {lang}] '
        pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate(SEED, {'lang': lang, 'name': name, 'ui': {'size': 'xl', 'tap': 'big'}}); pg.wait_for_timeout(300)
        pg.evaluate("()=>{openPlayer();for(let i=0;i<20&&curStep().s.t!=='set';i++){cur().secDone[curStep().s.sec.id]=true;save();advance()}}"); pg.wait_for_timeout(500)
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'the exercise screen with its tabs fits the width', not o, o)
        ok(T + 'Done can be seen without the person scrolling', pg.evaluate("()=>{const r=document.querySelector('#player [data-act=pdone]').getBoundingClientRect();return r.bottom<=innerHeight+1&&r.top>=0}"))
        clip = pg.evaluate("()=>[...document.querySelectorAll('#player .ptabs button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.textContent.trim())")
        ok(T + 'the word on each tab fits its button', not clip, clip)
        for k in ['how', 'adjust', 'hist']:
            pg.evaluate("k=>document.querySelector('#player [data-act=ptab][data-v='+k+']').click()", k); pg.wait_for_timeout(200)
            o = pg.evaluate(OVERFLOW, '#player'); ok(T + f'the {k} panel fits the width', not o, o)
        pg.evaluate("()=>document.querySelector('#player [data-act=ptab][data-v=hist]').click()")
        pg.evaluate("()=>document.querySelector('#player [data-act=pdone]').click()"); pg.wait_for_timeout(500)
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'the rest screen fits the width', not o, o)
        ok(T + 'Ready can be reached without scrolling', pg.evaluate("()=>document.getElementById('readybtn').getBoundingClientRect().bottom<=innerHeight+1"))
        pg.evaluate(BETWEEN); pg.wait_for_timeout(500)
        if pg.locator('#xopts .xopt [data-act=xlog]').count():
            pg.evaluate("()=>document.querySelector('#xopts .xopt [data-act=xlog]').click()"); pg.wait_for_timeout(300)
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'the suggestions, with one logged, fit the width', not o, o)
        pg.evaluate(COOL); pg.wait_for_timeout(400)
        o = pg.evaluate(OVERFLOW, '#player'); ok(T + 'the cooldown fits the width', not o, o)
        pg.evaluate("()=>{closePlayer();go('month')}"); pg.wait_for_timeout(300)
        o = pg.evaluate(OVERFLOW, '#app'); ok(T + 'the month with both calendars fits the width', not o, o)
        pg.evaluate("()=>go('week')"); pg.wait_for_timeout(300)
        o = pg.evaluate(OVERFLOW, '#app'); ok(T + 'the week with both calendars fits the width', not o, o)
        pg.evaluate("()=>go('progress')"); pg.wait_for_timeout(300)
        o = pg.evaluate(OVERFLOW, '#app'); ok(T + 'the history with both calendars fits the width', not o, o)
        ctx.close()

    # ================= the three looks, and reduced contrast needs =================
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='en-GB', service_workers='block')
    pg = ctx.new_page(); hook(pg, 'looks'); pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate(SEED, {'lang': 'en', 'name': 'Sam'}); pg.wait_for_timeout(300)
    LUM = "c=>{const m=/rgba?\\(([^)]+)\\)/.exec(c).slice(1)[0].split(',').map(Number).slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*m[0]+.7152*m[1]+.0722*m[2]}"
    for look in ['navy', 'light', 'contrast']:
        pg.evaluate("l=>{S.ui.look=l;S.ui.rtimer=false;save();applyUI();if(!PL.open)openPlayer();PL.rest=0;PL.resting=false;PL.effOnly=false;PL.idx=plSteps().findIndex(s=>s.t==='set'&&!stepDone(s,cur()));PL.tab='how';renderPlayer()}", look); pg.wait_for_timeout(350)
        cr = pg.evaluate("(LUM)=>{const L=eval(LUM);const bg=e=>{for(;e;e=e.parentElement){const c=getComputedStyle(e).backgroundColor;if(c&&!/rgba\\(0, 0, 0, 0\\)|transparent/.test(c))return c}return 'rgb(255,255,255)'};const out={};['#pt-how span','#pt-adjust span'].forEach(s=>{const e=document.querySelector(s);const a=L(getComputedStyle(e).color),b=L(bg(e));out[s]=+((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2)});return out}", LUM)
        ok(f'NFR contrast: in the {look} look the tab words stand out from their background (at least 4.5 to 1)', all(v >= 4.5 for v in cr.values()), cr)
        pg.evaluate("()=>{PL.tab=null;renderPlayer();document.querySelector('#player [data-act=pdone]').click()}"); pg.wait_for_timeout(350)
        cr = pg.evaluate("(LUM)=>{const L=eval(LUM);const bg=e=>{for(;e;e=e.parentElement){const c=getComputedStyle(e).backgroundColor;if(c&&!/rgba\\(0, 0, 0, 0\\)|transparent/.test(c))return c}return 'rgb(255,255,255)'};const out={};['#restel','#restfree .muted','.resttog span'].forEach(s=>{const e=document.querySelector(s);const a=L(getComputedStyle(e).color),b=L(bg(e));out[s]=+((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2)});return out}", LUM)
        ok(f'NFR contrast: in the {look} look the rest screen texts stand out (at least 4.5 to 1)', all(v >= 4.5 for v in cr.values()), cr)
        pg.screenshot(path=os.path.join(SHOTS, f'v43-look-{look}-rest.png'))
        pg.evaluate("()=>{PL.rest=0;PL.effKey=null;advance()}")
    pg.evaluate('()=>closePlayer()'); ctx.close()

    # ================= offline, with the two new files =================
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='en-GB', service_workers='allow')
    pg = ctx.new_page(); hook(pg, 'offline'); pg.goto(URL); pg.wait_for_timeout(700); pg.evaluate(SEED, {'lang': 'en', 'name': 'Sam'}); pg.wait_for_timeout(300)
    files = pg.evaluate("async()=>{const r=await navigator.serviceWorker.ready;const ks=await caches.keys();const c=await caches.open(ks[0]);return [ks,(await c.keys()).map(q=>new URL(q.url).pathname.split('/').pop())]}")
    ok('NFR offline: the app is saved for offline use under the new version, with the two new files', files[0] == ['iron-years-v' + CUR] and 'dates.js' in files[1] and 'recover.js' in files[1], files)
    ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(900)
    ok('NFR offline: with no internet the app opens', pg.is_visible('#daystrip') and pg.evaluate('()=>VERSION') == CUR)
    pg.tap('.hero [data-act=play]'); pg.wait_for_timeout(250); to_first_set(pg); pg.tap('#player [data-act=pdone]'); pg.wait_for_timeout(300)
    ok('NFR offline: the rest screen, the suggestions and the cooldown work with no internet', pg.is_visible('#readybtn') and pg.evaluate(BETWEEN) and pg.evaluate(COOL) and pg.locator('#player .checklist [data-stretch]').count() >= 3)
    pg.evaluate("()=>{closePlayer();go('month')}"); pg.wait_for_timeout(250)
    ok('NFR offline: both calendars are shown with no internet', pg.evaluate("()=>document.querySelectorAll('#mgrid small.d2').length") >= 28 and pg.is_visible('#month2'))
    ctx.set_offline(False); ctx.close()

    # ================= the real update: 4.2.0 installed with data, then 4.3 is published at the same address =================
    if PREV42 and os.path.isdir(PREV42):
        site = {'root': PREV42}
        class Handler(http.server.SimpleHTTPRequestHandler):
            def translate_path(self, path):
                rel = path.split('?', 1)[0].split('#', 1)[0]
                rel = rel[len('/iron-years'):] if rel.startswith('/iron-years') else rel
                return os.path.join(site['root'], *[x for x in rel.split('/') if x and x not in ('.', '..')]) + ('/' if rel.endswith('/') else '')
            def send_head(self):
                # Always send the file. This plain server compares only file dates, so it could answer "not changed" for the new sw.js.
                for h in ('If-Modified-Since', 'If-None-Match'):
                    if h in self.headers: del self.headers[h]
                return super().send_head()
            def log_message(self, *a): pass
        srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler); threading.Thread(target=srv.serve_forever, daemon=True).start()
        U = f'http://127.0.0.1:{srv.server_address[1]}/iron-years/'
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='en-GB', service_workers='allow')
        pg = ctx.new_page(); hook(pg, 'installed 4.2.0'); pg.goto(U); pg.wait_for_timeout(800)
        ok('rehearsal: version 4.2.0 is installed first', pg.evaluate('()=>VERSION') == '4.2.0')
        pg.evaluate("()=>{OB.lang='en';Object.assign(OB.profile,{name:'Shah',age:'40',exp:'exp',goal:'muscle',goals:['muscle','strength','health'],ms:['pushup20','pullupsN'],days:3,mins:45,coach:'cheer'});OB.profile.eq.kb=true;OB.profile.eq.bar=true;finishOB()}")
        # this runs in the 4.2.0 code: one finished workout, and a second one left half done
        pg.evaluate("()=>{openPlayer();for(let i=0;i<500&&PL.open&&!PL.end;i++){const {s}=curStep();if(PL.rest>0||PL.effOnly){PL.rest=0;PL.effKey=null;PL.effOnly=false;advance();continue}if(s.t==='set')logSet(s,suggest(s.x,s.i),true);else{cur().secDone[s.sec.id]=true;save();advance()}}if(!PL.end)finishWorkout();closePlayer()}")
        pg.evaluate("()=>{openPlayer();for(let i=0;i<6;i++){const {s}=curStep();if(PL.rest>0||PL.effOnly){PL.rest=0;PL.effKey=null;PL.effOnly=false;advance();continue}if(s.t==='set')logSet(s,suggest(s.x,s.i),true);else{cur().secDone[s.sec.id]=true;save();advance()}}closePlayer()}")
        pg.wait_for_timeout(1500)
        before = pg.evaluate("()=>({p:localStorage.getItem('iy.p.'+S.id),dev:localStorage.getItem('iy.device'),keys:Object.keys(localStorage).sort(),n:S.n,xp:xp(),id:S.id,sets:JSON.stringify(S.cur.sets)})")
        sw = pg.evaluate("async()=>{const r=await navigator.serviceWorker.ready;return [!!r.active,await caches.keys()]}")
        ok('rehearsal: 4.2.0 is saved for offline use and holds one finished workout and one under way', sw[0] and sw[1] == ['iron-years-v4.2.0'] and before['n'] == 1 and len(before['sets']) > 10, [sw, before['n']])
        pg.close(); site['root'] = ROOT                      # publish 4.3 at the same address
        pg = ctx.new_page(); hook(pg, 'updated'); pg.goto(U); v = ''
        for i in range(40):
            pg.wait_for_timeout(500)
            try: v = pg.evaluate('()=>VERSION')
            except Exception: v = '(reloading)'
            if v == CUR: break
        ok(f'US-12 on reopening, the installed app updates itself to {CUR} within 20 seconds', v == CUR, v)
        pg.wait_for_timeout(900)
        after = pg.evaluate("()=>({p:localStorage.getItem('iy.p.'+S.id),dev:localStorage.getItem('iy.device'),keys:Object.keys(localStorage).sort(),n:S.n,xp:xp(),goals:goalsOf().join(),ms:S.profile.ms.join(),sets:JSON.stringify(S.cur.sets),bak:localStorage.getItem('iy.bak')})")
        def kept(a, c, path=''):
            if not isinstance(a, dict): return [] if a == c else [path]
            return [path + '.' + k for k in a if not isinstance(c, dict) or k not in c] + [x for k in a if isinstance(c, dict) and k in c for x in kept(a[k], c[k], path + '.' + k)]
        pb, pa = json.loads(before['p']), json.loads(after['p'])
        ok('US-12 every value the person stored is as it was before the update', [x for x in kept(pb, pa) if x != '.dv'] == [] and after['keys'] == sorted(before['keys'] + ['iy.bak']), [kept(pb, pa), after['keys']])
        ok('FR-22 the update only adds the new settings, with the rest timer left on', sorted(set(pa) - set(pb)) == ['coolLast', 'xcount', 'xlast'] and sorted(set(pa['ui']) - set(pb['ui'])) == ['arest', 'rtimer'] and pa['ui']['rtimer'] is True and pa['ui']['arest'] is True, [sorted(set(pa) - set(pb)), sorted(set(pa['ui']) - set(pb['ui']))])
        ok('FR-22 an untouched copy of the 4.2.0 data is kept on the phone', after['bak'] and json.loads(after['bak'])['data']['iy.p.' + before['id']] == before['p'] and json.loads(after['bak'])['from'] == '4.2.0')
        ok('US-12 sessions, points, goals, targets and the workout under way are the same', after['n'] == before['n'] and after['xp'] == before['xp'] and after['goals'] == 'muscle,strength,health' and after['ms'] == 'pushup20,pullupsN' and after['sets'] == before['sets'], after)
        ok('US-12 no setup again, and the one-time card about 4.3 is shown', pg.is_visible('#news43') and not pg.is_visible('#ob') and pg.is_visible('#daystrip'))
        caches = pg.evaluate("async()=>{const ks=await caches.keys();const c=await caches.open(ks[0]);return [ks,(await c.keys()).map(r=>new URL(r.url).pathname.split('/').pop()).join(' ')]}")
        ok('the old saved copy of the app is gone and the new one holds the two new files', caches[0] == ['iron-years-v' + CUR] and 'dates.js' in caches[1] and 'recover.js' in caches[1] and 'figure.js' in caches[1], caches)
        if v == CUR:
            pg.tap('#news43 [data-act=news43ok]'); pg.wait_for_timeout(250)
            ok('US-12 "Got it" closes the card', not pg.is_visible('#news43'))
            pg.tap('.hero [data-act=play]'); pg.wait_for_timeout(400)
            was = {k: v.get('reps') for k, v in json.loads(before['sets']).items() if v.get('reps')}
            now = pg.evaluate("()=>{const o={};Object.keys(cur().sets).forEach(k=>{if((cur().sets[k].reps||[]).length)o[k]=cur().sets[k].reps});return o}")
            ok('US-12 the workout that was under way opens with the sets that were already done', pg.evaluate("()=>PL.open") and now == was and len(was) >= 1, [was, now])
            pg.evaluate("()=>{for(let i=0;i<20&&curStep().s.t!=='set';i++){cur().secDone[curStep().s.sec.id]=true;save();advance()}if(inRest()){PL.rest=0;advance()}}"); pg.wait_for_timeout(300)
            pg.tap('#player [data-act=pdone]'); pg.wait_for_timeout(500)
            ok('US-08 after the update the rest timer is still on for this person, and it can be switched off on the spot', pg.is_visible('#restnum') and pg.is_visible('#readybtn') and pg.is_visible('#player [data-act=rtimer]'))
            pg.tap('#player [data-act=rtimer]'); pg.wait_for_timeout(250)
            ok('US-08 switched off, the countdown is gone and the choice is stored', not pg.is_visible('#restnum') and pg.evaluate("()=>JSON.parse(localStorage.getItem('iy.p.'+S.id)).ui.rtimer") is False)
            pg.evaluate("()=>closePlayer()")
            ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(900)
            ok('NFR offline: the updated app works with no internet', pg.evaluate('()=>VERSION') == CUR and pg.is_visible('#daystrip'))
        else:
            ok('US-12 the checks after the update', False, 'the app did not update')
        ctx.set_offline(False); ctx.close(); srv.shutdown()
    else:
        print('  (update rehearsal skipped: set IRON_YEARS_PREV42 to a folder with the 4.2.0 code)')
    b.close()

print('\n=== SUMMARY ===')
bad = [r for r in RESULTS if not r[1]]
print(f'{len(RESULTS) - len(bad)} passed, {len(bad)} failed')
for r in bad: print('FAILED:', r[0], '::', str(r[2])[:300])
print('JS ERRORS:', ERRS if ERRS else 'none')
sys.exit(1 if bad or ERRS else 0)
