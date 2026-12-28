"""Browser checks for version 4.4 (the new look), in a real browser.

Covers what a simulated browser cannot do: the colours as they are really drawn in the three looks, the four section
headings and tabs, the artwork, the raised buttons and their press effect, button sizes, a narrow screen with extra-large
text, Farsi, offline use with the artwork file, and a real update from an installed 4.3.0. See tests/README.md.

The update rehearsal needs the 4.3.0 code in a folder:
  git worktree add /tmp/iy430 v4.3.0 && IRON_YEARS_PREV43=/tmp/iy430 python3 tests/v44.py
"""
import http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
URL = os.environ.get('IRON_YEARS_URL', 'http://127.0.0.1:8765/')
PREV43 = os.environ.get('IRON_YEARS_PREV43', '')
CUR = re.search(r"const VERSION='([0-9.]+)'", open(os.path.join(ROOT, 'js', 'app.js'), encoding='utf-8').read()).group(1)
SHOTS = os.path.join(HERE, 'screenshots'); os.makedirs(SHOTS, exist_ok=True)
CHROME = os.environ.get('CHROME_PATH'); LAUNCH = {'executable_path': CHROME} if CHROME else {}
RESULTS = []; ERRS = []
SEC = ['today', 'progress', 'library', 'plan']

def ok(name, cond, detail=''):
    RESULTS.append((name, bool(cond), detail)); print(('PASS ' if cond else 'FAIL ') + name + (' :: ' + str(detail)[:300] if detail and not cond else ''))

def hook(pg, label):
    pg.on('pageerror', lambda e: ERRS.append(f'{label}: {e}'))
    pg.on('console', lambda m: ERRS.append(f'{label} console: {m.text}') if m.type == 'error' else None)

SEED = """(o)=>{OB.lang=o.lang;Object.assign(OB.profile,{name:o.name,age:'40',exp:'some',goal:'health',goals:['health','strength'],ms:[],days:3,mins:45,coach:'calm'});
 OB.profile.health.q={};OB.profile.eq.kb=true;OB.profile.eq.bar=true;OB.profile.kbs=[8,12];Object.assign(OB.ui,o.ui||{});finishOB();
 const t=today();[-9,-7,-5,-2].forEach((k,j)=>{S.log.push({d:addDays(t,k),n:TPL[3][j%3].n,i:j,sets:14,dur:38,light:false,bal:false});S.n++});save();render()}"""
OVERFLOW = """(root)=>{const out=[];if(document.documentElement.scrollWidth>innerWidth+1)out.push('page '+document.documentElement.scrollWidth);
 document.querySelectorAll(root+' *').forEach(e=>{if(e.closest('.burst,.confetti,[hidden]'))return;const r=e.getBoundingClientRect();if(r.width&&(r.left<-1||r.right>innerWidth+1))out.push(String(e.getAttribute('class')||e.tagName)+' '+Math.round(r.left)+'..'+Math.round(r.right))});return out.slice(0,6)}"""
# what a section looks like as drawn: the colours come from the browser, so they are the ones a person sees
LOOKAT = """(v)=>{go(v);const cs=e=>getComputedStyle(e),rootv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
 const probe=document.createElement('i');document.body.appendChild(probe);const col=c=>{probe.style.color=c;return cs(probe).color};
 const top=document.getElementById('top'),tile=top.querySelector('.sectile'),art=top.querySelector('.secart'),tab=document.querySelector('.tabs a[data-tab="'+v+'"]'),tic=tab.querySelector('.tabic');
 const others=[...document.querySelectorAll('.tabs a:not([aria-current]) .tabic')].map(e=>cs(e).backgroundColor);
 const tr=tile.getBoundingClientRect(),hr=top.getBoundingClientRect(),ar=art.getBoundingClientRect(),who=top.querySelector('.who').getBoundingClientRect(),tb=tab.getBoundingClientRect();
 const o={want:col(rootv('--s-'+v)),wantb:col(rootv('--s-'+v+'-b')),start:(()=>{const b=document.querySelector('#app .hero .btn.white');return b?cs(b).backgroundColor:null})(),wantbg:col(rootv('--s-'+v+'-bg')),on:col(rootv('--on')),tile:cs(tile).backgroundColor,tileink:cs(tile).color,line:cs(top).borderBottomColor,bg:cs(top).backgroundColor,
  tab:cs(tic).backgroundColor,tabink:cs(tic).color,tablabel:cs(tab).color,current:tab.getAttribute('aria-current'),others,
  art:cs(art).display,artw:Math.round(ar.width),artink:cs(art).color,artin:ar.left>=hr.left-1&&ar.right<=hr.right+1,
  title:document.getElementById('sectitle').textContent,tilew:Math.round(tr.width),head:Math.round(hr.height),who:[Math.round(who.width),Math.round(who.height)],tabh:Math.round(tb.height),
  h2ink:(()=>{const i=document.querySelector('#app .card>h2>.ic:first-child,#app .card>.spread>h2>.ic:first-child');return i?cs(i).color:null})(),
  primary:(()=>{const b=document.querySelector('#app .btn.primary');return b?cs(b).backgroundColor:null})()};probe.remove();return o}"""
BTN = """(sel)=>{const b=document.querySelector(sel);if(!b)return null;const cs=getComputedStyle(b),i=b.querySelector('svg.ic'),ic=i&&getComputedStyle(i),r=b.getBoundingClientRect(),ir=i&&i.getBoundingClientRect();
 return {bg:cs.backgroundColor,shadow:cs.boxShadow,h:Math.round(r.height),w:Math.round(r.width),transform:cs.transform,dur:cs.transitionDuration,text:b.textContent.trim(),
  icon:ic&&{radius:ic.borderTopLeftRadius,w:Math.round(ir.width),h:Math.round(ir.height),bg:ic.backgroundColor,html:i.innerHTML},x:r.left+r.width/2,y:r.top+r.height/2}}"""
def to_first_set(pg):
    pg.evaluate("()=>{if(!PL.open)openPlayer();const st=plSteps();PL.idx=st.findIndex(s=>s.t==='set');PL.rest=0;PL.resting=false;renderPlayer()}"); pg.wait_for_timeout(350)

with sync_playwright() as p:
    b = p.chromium.launch(**LAUNCH)

    # ================= the three looks, in English =================
    for look in ['navy', 'light', 'contrast']:
        T = f'[{look}] '
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='en-GB', service_workers='block')
        pg = ctx.new_page(); hook(pg, look); pg.goto(URL); pg.wait_for_timeout(500)
        pg.evaluate("()=>newPerson()"); pg.wait_for_timeout(200); pg.evaluate(SEED, {'lang': 'en', 'name': 'Alex', 'ui': {'look': look, 'motion': False}}); pg.wait_for_timeout(500)
        seen = {}
        for v in SEC:
            m = pg.evaluate(LOOKAT, v); pg.wait_for_timeout(250); m = pg.evaluate(LOOKAT, v); seen[v] = m
            ok(T + f'FR-23 {v}: the tile and the line under the heading are drawn in the colour of the section', m['tile'] == m['want'] and m['line'] == m['want'], m)
            ok(T + f'FR-23 {v}: the heading has the tint of the section and the picture on its tile is drawn in the dark ink', m['bg'] == m['wantbg'] and m['tileink'] == m['on'], m)
            ok(T + f'FR-23 {v}: its tab is filled with the same colour, and the other three tabs are not', m['current'] == 'page' and m['tab'] == m['want'] and m['tabink'] == m['on'] and m['tablabel'] == m['want'] and all(x != m['want'] for x in m['others']) and len(m['others']) == 3, m)
            ok(T + f'FR-23 {v}: the pictures in its card headings and its main button take the colour of the section', (m['h2ink'] in (None, m['want'])) and (m['primary'] in (None, m['want'])) and (m['start'] in (None, m['wantb'])) and (m['h2ink'] or m['primary'] or m['start']), m)
            if look == 'contrast':
                ok(T + f'FR-28 {v}: the high-contrast look shows no artwork', m['art'] == 'none', m)
            else:
                ok(T + f'FR-27 {v}: the artwork is shown behind the heading, in the colour of the section and inside the heading', m['art'] != 'none' and m['artw'] > 120 and m['artink'] == m['want'] and m['artin'], m)
            ok(T + f'NFR {v}: the tab and the switch-person button are at least 44 px', m['tabh'] >= 44 and m['who'][0] >= 44 and m['who'][1] >= 44, m)
            o = pg.evaluate(OVERFLOW, '#top'); o2 = pg.evaluate(OVERFLOW, '#app')
            ok(T + f'NFR {v}: nothing sticks out sideways', not o and not o2, [o, o2])
            pg.screenshot(path=os.path.join(SHOTS, f'v44-{look}-{v}.png'))
        ok(T + 'FR-24 the four sections are drawn in four different colours, with four different names', len({seen[v]['tile'] for v in SEC}) == 4 and len({seen[v]['title'] for v in SEC}) == 4, {v: seen[v]['tile'] for v in SEC})
        ok(T + 'FR-23 the heading is the same height in every section, so nothing jumps when you change section', len({seen[v]['head'] for v in SEC}) == 1, {v: seen[v]['head'] for v in SEC})
        # the main buttons
        pg.evaluate("()=>go('today')"); pg.wait_for_timeout(250)
        s = pg.evaluate(BTN, '#app .hero [data-act=play]')
        ok(T + 'FR-30 Start workout is raised: a solid edge 5 px under it', re.search(r'0px 5px 0px 0px', s['shadow'] or '') is not None, s)
        ok(T + 'FR-30 its picture sits in a round disc, next to the words', s['icon'] and s['icon']['radius'] == '50%' and abs(s['icon']['w'] - s['icon']['h']) <= 1 and s['icon']['w'] >= 30 and 'Start workout' in s['text'], s)
        ok(T + 'FR-30 Start workout is at least 60 px high', s['h'] >= 60, s)
        pg.mouse.move(s['x'], s['y']); pg.mouse.down(); pg.wait_for_timeout(260); d = pg.evaluate(BTN, '#app .hero [data-act=play]'); pg.mouse.move(5, 300); pg.mouse.up(); pg.wait_for_timeout(200)
        ok(T + 'FR-30 held down, the button sinks 3 px and its edge shrinks', (d['transform'] or '').replace(' ', '').endswith(',0,3)') and d['shadow'] != s['shadow'] and not pg.evaluate('()=>PL.open'), [d['transform'], d['shadow']])
        pg.tap('#app .hero [data-act=play]'); pg.wait_for_timeout(300); to_first_set(pg)
        dn = pg.evaluate(BTN, '#player [data-act=pdone]'); fin = pg.evaluate(BTN, '#player [data-act=pfinish]')
        good = pg.evaluate("()=>{const i=document.createElement('i');i.style.color=getComputedStyle(document.documentElement).getPropertyValue('--good');document.body.appendChild(i);const c=getComputedStyle(i).color;i.remove();return c}")
        ok(T + 'FR-30 Done is green, raised, with its picture in a round disc', dn['bg'] == good and '0px 5px 0px 0px' in dn['shadow'] and dn['icon']['radius'] == '50%' and 'Done' in dn['text'], dn)
        ok(T + 'FR-25 Finish and Done show different pictures', fin['icon']['html'] != dn['icon']['html'], [fin['icon']['html'][:40], dn['icon']['html'][:40]])
        ok(T + 'FR-29 the workout screen has no artwork and keeps the plain background', pg.locator('#player .secart').count() == 0 and pg.evaluate("()=>getComputedStyle(document.getElementById('player')).backgroundImage") == 'none')
        tabs = pg.evaluate("()=>[...document.querySelectorAll('#player .ptabs [role=tab]')].map(b=>[b.textContent.trim(),b.querySelector('svg.ic').innerHTML,Math.round(b.getBoundingClientRect().height)])")
        ok(T + 'FR-25 How, Adjust and History each show their own picture next to their word, 44 px high or more', len({x[1] for x in tabs}) == 3 and [x[0] for x in tabs] == ['How', 'Adjust', 'History'] and all(x[2] >= 44 for x in tabs), tabs)
        pg.screenshot(path=os.path.join(SHOTS, f'v44-{look}-exercise.png'))
        pg.tap('#player [data-act=pdone]'); pg.wait_for_timeout(400)
        rd = pg.evaluate(BTN, '#player #readybtn')
        ok(T + 'FR-30 Ready is raised too and is not green, so it is told apart from Done', '0px 4px 0px 0px' in rd['shadow'] and rd['bg'] != good and rd['icon']['radius'] == '50%', rd)
        pg.evaluate("()=>closePlayer()"); ctx.close()

    # ================= reduced motion =================
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='en-GB', service_workers='block', reduced_motion='reduce')
    pg = ctx.new_page(); hook(pg, 'reduced motion'); pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate("()=>newPerson()"); pg.wait_for_timeout(200); pg.evaluate(SEED, {'lang': 'en', 'name': 'Alex'}); pg.wait_for_timeout(400)
    s = pg.evaluate(BTN, '#app .hero [data-act=play]')
    ok('FR-30 with reduced motion the buttons do not animate', all(x.strip() == '0s' for x in s['dur'].split(',')), s['dur'])
    ctx.close()

    # ================= Farsi =================
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='fa-IR', service_workers='block')
    pg = ctx.new_page(); hook(pg, 'fa'); pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate("()=>newPerson()"); pg.wait_for_timeout(200); pg.evaluate(SEED, {'lang': 'fa', 'name': 'سارا', 'ui': {'motion': False}}); pg.wait_for_timeout(500)
    for v in SEC:
        m = pg.evaluate(LOOKAT, v); pg.wait_for_timeout(200)
        fa = pg.evaluate("()=>{const t=document.getElementById('top'),tile=t.querySelector('.sectile').getBoundingClientRect(),art=t.querySelector('.secart').getBoundingClientRect(),who=t.querySelector('.who').getBoundingClientRect();return {tileRight:tile.left>innerWidth/2,artLeft:art.left<2,whoLeft:who.right<innerWidth/2,flip:getComputedStyle(t.querySelector('.secart svg')).transform,text:t.textContent}}")
        ok(f'[fa] {v}: the heading is laid out right to left, with the artwork mirrored to the left', fa['tileRight'] and fa['artLeft'] and fa['whoLeft'] and fa['flip'].startswith('matrix(-1'), fa)
        ok(f'[fa] {v}: the heading shows no Latin letters and no Western digits', not re.search(r'[A-Za-z]{2,}|[0-9]', fa['text'].replace('سارا', '')), fa['text'])
        o = pg.evaluate(OVERFLOW, '#top'); ok(f'[fa] {v}: nothing sticks out sideways in the heading', not o, o)
    pg.evaluate("()=>go('today')"); pg.wait_for_timeout(200); pg.screenshot(path=os.path.join(SHOTS, 'v44-fa-today.png')); ctx.close()

    # ================= a narrow phone with extra-large text =================
    ctx = b.new_context(viewport={'width': 320, 'height': 640}, has_touch=True, is_mobile=True, locale='en-GB', service_workers='block')
    pg = ctx.new_page(); hook(pg, 'narrow'); pg.goto(URL); pg.wait_for_timeout(500); pg.evaluate("()=>newPerson()"); pg.wait_for_timeout(200); pg.evaluate(SEED, {'lang': 'en', 'name': 'Alexandria', 'ui': {'size': 'xl', 'motion': False}}); pg.wait_for_timeout(500)
    for v in SEC:
        m = pg.evaluate(LOOKAT, v); pg.wait_for_timeout(200)
        o = pg.evaluate(OVERFLOW, '#top'); o2 = pg.evaluate(OVERFLOW, '.tabs')
        fit = pg.evaluate("()=>{const t=document.getElementById('sectitle'),r=t.getBoundingClientRect(),c=document.getElementById('topstreak').getBoundingClientRect();return {clear:r.right<=c.left+1,w:Math.round(r.width),lines:Math.round(r.height/parseFloat(getComputedStyle(t).lineHeight))}}")
        ok(f'[320 px, extra-large text] {v}: the heading and the tabs fit, and the name of the section is on one line clear of the streak', not o and not o2 and fit['clear'] and fit['lines'] == 1, [o, o2, fit])
    pg.screenshot(path=os.path.join(SHOTS, 'v44-narrow-me.png')); ctx.close()

    # ================= offline, with the artwork file =================
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='en-GB', service_workers='allow')
    pg = ctx.new_page(); hook(pg, 'offline'); pg.goto(URL); pg.wait_for_timeout(700); pg.evaluate("()=>newPerson()"); pg.wait_for_timeout(200); pg.evaluate(SEED, {'lang': 'en', 'name': 'Sam'}); pg.wait_for_timeout(300)
    files = pg.evaluate("async()=>{await navigator.serviceWorker.ready;await new Promise(r=>setTimeout(r,1500));const ks=await caches.keys();const c=await caches.open(ks[0]);return [ks,(await c.keys()).map(r=>new URL(r.url).pathname.split('/').pop()).join(' ')]}")
    ok('FR-28 the app is saved for offline use under the new version, with the artwork file', files[0] == ['iron-years-v' + CUR] and 'art.js' in files[1], files)
    ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(900)
    pg.evaluate(LOOKAT, 'library'); pg.wait_for_timeout(300); m = pg.evaluate(LOOKAT, 'library')
    ok('FR-28 with no internet the sections open with their colours and artwork', pg.evaluate('()=>VERSION') == CUR and m['tile'] == m['want'] and m['art'] != 'none' and m['artw'] > 120, m)
    ctx.set_offline(False); ctx.close()

    # ================= the real update: 4.3.0 installed with data, then 4.4 is published at the same address =================
    if PREV43 and os.path.isdir(PREV43):
        site = {'root': PREV43}
        class Handler(http.server.SimpleHTTPRequestHandler):
            def translate_path(self, path):
                rel = path.split('?', 1)[0].split('#', 1)[0]
                rel = rel[len('/iron-years'):] if rel.startswith('/iron-years') else rel
                return os.path.join(site['root'], *[x for x in rel.split('/') if x and x not in ('.', '..')]) + ('/' if rel.endswith('/') else '')
            def send_head(self):
                for h in ('If-Modified-Since', 'If-None-Match'):
                    if h in self.headers: del self.headers[h]
                return super().send_head()
            def log_message(self, *a): pass
        srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Handler); threading.Thread(target=srv.serve_forever, daemon=True).start()
        U = f'http://127.0.0.1:{srv.server_address[1]}/iron-years/'
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, locale='en-GB', service_workers='allow')
        pg = ctx.new_page(); hook(pg, 'installed 4.3.0'); pg.goto(U); pg.wait_for_timeout(800)
        ok('rehearsal: version 4.3.0 is installed first', pg.evaluate('()=>VERSION') == '4.3.0')
        pg.evaluate("()=>{OB.lang='en';Object.assign(OB.profile,{name:'Shah',age:'40',exp:'exp',goal:'muscle',goals:['muscle','strength','health'],ms:['pushup20','pullupsN'],days:3,mins:45,coach:'cheer'});OB.profile.eq.kb=true;OB.profile.eq.bar=true;OB.ui.look='light';finishOB()}")
        # this runs in the 4.3.0 code: one finished workout, and a second one left half done
        STEP = "const {s}=curStep();if(inRest()){PL.rest=0;PL.effKey=null;PL.effOnly=false;advance();continue}if(s.t==='set')logSet(s,suggest(s.x,s.i),true);else{cur().secDone[s.sec.id]=true;save();advance()}"
        pg.evaluate("()=>{openPlayer();for(let i=0;i<500&&PL.open&&!PL.end;i++){" + STEP + "}if(!PL.end)finishWorkout();closePlayer()}")
        pg.evaluate("()=>{openPlayer();for(let i=0;i<6;i++){" + STEP + "}closePlayer()}")
        pg.wait_for_timeout(1500)
        before = pg.evaluate("()=>({p:localStorage.getItem('iy.p.'+S.id),keys:Object.keys(localStorage).sort(),n:S.n,xp:xp(),id:S.id,sets:JSON.stringify(S.cur.sets)})")
        sw = pg.evaluate("async()=>{const r=await navigator.serviceWorker.ready;return [!!r.active,await caches.keys()]}")
        ok('rehearsal: 4.3.0 is saved for offline use and holds one finished workout and one under way', sw[0] and sw[1] == ['iron-years-v4.3.0'] and before['n'] == 1 and len(before['sets']) > 10, [sw, before['n']])
        pg.close(); site['root'] = ROOT                      # publish 4.4 at the same address
        pg = ctx.new_page(); hook(pg, 'updated'); pg.goto(U); v = ''
        for i in range(40):
            pg.wait_for_timeout(500)
            try: v = pg.evaluate('()=>VERSION')
            except Exception: v = '(reloading)'
            if v == CUR: break
        ok(f'on reopening, the installed app updates itself to {CUR} within 20 seconds', v == CUR, v)
        pg.wait_for_timeout(900)
        if v == CUR:
            after = pg.evaluate("()=>({p:localStorage.getItem('iy.p.'+S.id),keys:Object.keys(localStorage).sort(),n:S.n,xp:xp(),goals:goalsOf().join(),sets:JSON.stringify(S.cur.sets),look:document.documentElement.dataset.look})")
            ok('the update leaves the person\'s stored data exactly as it was, and adds no new stored item', after['p'] == before['p'] and after['keys'] == before['keys'], [after['keys'], before['keys']])
            ok('sessions, points, goals, the chosen look and the workout under way are the same', after['n'] == before['n'] and after['xp'] == before['xp'] and after['goals'] == 'muscle,strength,health' and after['sets'] == before['sets'] and after['look'] == 'light', after)
            ok('no setup again, and the one-time card about the new look is shown', pg.is_visible('#news44') and not pg.is_visible('#ob') and pg.is_visible('#daystrip'))
            caches = pg.evaluate("async()=>{const ks=await caches.keys();const c=await caches.open(ks[0]);return [ks,(await c.keys()).map(r=>new URL(r.url).pathname.split('/').pop()).join(' ')]}")
            ok('the old saved copy of the app is gone and the new one holds the artwork file', caches[0] == ['iron-years-v' + CUR] and 'art.js' in caches[1], caches)
            pg.tap('#news44 [data-act=news44ok]'); pg.wait_for_timeout(250)
            ok('"Got it" closes the card', not pg.is_visible('#news44'))
            pg.evaluate(LOOKAT, 'progress'); pg.wait_for_timeout(300); m = pg.evaluate(LOOKAT, 'progress')
            ok('after the update the sections have their colours, in the look the person had chosen', m['tile'] == m['want'] and m['tab'] == m['want'], m)
            pg.evaluate("()=>go('today')"); pg.tap('.hero [data-act=play]'); pg.wait_for_timeout(400)
            was = {k: x.get('reps') for k, x in json.loads(before['sets']).items() if x.get('reps')}
            now = pg.evaluate("()=>{const o={};Object.keys(cur().sets).forEach(k=>{if((cur().sets[k].reps||[]).length)o[k]=cur().sets[k].reps});return o}")
            ok('the workout that was under way opens with the sets that were already done', pg.evaluate("()=>PL.open") and now == was and len(was) >= 1, [was, now])
            pg.evaluate("()=>closePlayer()")
            ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(900)
            ok('the updated app works with no internet', pg.evaluate('()=>VERSION') == CUR and pg.is_visible('#daystrip'))
        else:
            ok('the checks after the update', False, 'the app did not update')
        ctx.set_offline(False); ctx.close(); srv.shutdown()
    else:
        print('  (update rehearsal skipped: set IRON_YEARS_PREV43 to a folder with the 4.3.0 code)')
    b.close()

bad = [r for r in RESULTS if not r[1]]
print('\n=== SUMMARY ===')
print(f'{len(RESULTS) - len(bad)} passed, {len(bad)} failed')
for n, _, d in bad: print('FAILED:', n, '::', str(d)[:300])
print('JS ERRORS:', ERRS if ERRS else 'none')
sys.exit(1 if bad or ERRS else 0)
