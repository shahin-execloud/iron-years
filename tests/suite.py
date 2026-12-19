"""Iron Years key scenario tests, run in headless Chrome against a local server."""
import json, os, sys
from playwright.sync_api import sync_playwright
URL=os.environ.get('IRON_YEARS_URL','http://127.0.0.1:8765/')
SHOTS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'screenshots')
os.makedirs(SHOTS,exist_ok=True)
CHROME=os.environ.get('CHROME_PATH')
LAUNCH={'executable_path':CHROME} if CHROME else {}
RESULTS=[]; ERRS=[]
def ok(name,cond,detail=''):
    RESULTS.append((name,bool(cond),detail)); print(('PASS ' if cond else 'FAIL ')+name+(' :: '+str(detail)[:300] if detail and not cond else ''))
PURITY="""(lang)=>{const bad=[];const re=lang==='fa'?/[A-Za-z]/:/[\\u0600-\\u06FF]/;
 const skip=el=>el.closest('script,style,[data-l],[data-raw],option');
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const el=n.parentElement;if(!el||skip(el))continue;if(!el.getClientRects().length)continue;if(re.test(n.nodeValue))bad.push(n.nodeValue.trim().slice(0,70))}
 document.querySelectorAll('[aria-label],[placeholder],[title]').forEach(el=>{if(skip(el)||!el.getClientRects().length)return;['aria-label','placeholder','title'].forEach(a=>{const v=el.getAttribute(a);if(v&&re.test(v)&&v!=='IY3.')bad.push(a+':'+v.slice(0,50))})});
 return bad}"""
def purity(pg,lang,where):
    bad=pg.evaluate(PURITY,lang); ok(f'[{lang}] no mixed language on {where}',not bad,bad[:6])
def hook(pg,label):
    pg.on('pageerror',lambda e: ERRS.append(f'{label}: {e}'))
    pg.on('console',lambda m: ERRS.append(f'{label} console: {m.text}') if m.type=='error' else None)
def plan_ex(pg): return pg.evaluate("()=>plan().secs.flatMap(s=>(s.ex||[]).map(x=>({key:x.key,pat:x.pat,id:x.e.id,eq:x.e.eq,s:x.p.s,rir:x.p.rir})))")
def secs(pg): return pg.evaluate("()=>plan().secs.map(s=>s.id)")
VOICE_STUB="""(()=>{const voices=[{name:'Test English',lang:'en-GB',voiceURI:'test-en',default:true,localService:true}];window.__spoken=[];
 const ss={getVoices:()=>voices,speak:u=>window.__spoken.push({text:u.text,lang:u.lang}),cancel:()=>{},addEventListener:()=>{},pause:()=>{},resume:()=>{}};
 Object.defineProperty(window,'speechSynthesis',{value:ss,configurable:true});
 window.SpeechSynthesisUtterance=function(t){this.text=t;this.lang='';this.voice=null;this.rate=1}})()"""

with sync_playwright() as p:
    b=p.chromium.launch(**LAUNCH)
    ctx=b.new_context(viewport={'width':390,'height':844},locale='fa-IR',service_workers='allow')
    ctx.add_init_script(VOICE_STUB)
    pg=ctx.new_page(); hook(pg,'main')
    pg.goto(URL); pg.wait_for_timeout(600)

    # ---------- Scenario 1: older Farsi user, bodyweight + band, health conditions ----------
    purity(pg,'fa','welcome (after picking Farsi)') if False else None
    pg.click('[data-act=oblang][data-v=fa]')
    purity(pg,'fa','onboarding name step')
    pg.fill('#obname','مریم'); pg.click('[data-act=obnext]')
    pg.click('[data-act=obpick][data-f=age][data-v="70"]'); pg.wait_for_timeout(450)
    ok('S1 Next is blocked until all health questions are answered', pg.is_disabled('[data-act=obnext]'))
    for k in ['heart','chest','dizzy','chronic','meds','joint','super','preg']:
        pg.click(f'[data-act=obhq][data-k={k}][data-v="{1 if k in ("heart","joint") else 0}"]')
        if k=='dizzy': purity(pg,'fa','health questions')
    pg.wait_for_selector('[data-act=obhq]',state='detached')   # the last answer moves on by itself
    ok('S1 a "yes" answer opens the direct follow-up questions', pg.is_visible('[data-act=obcond][data-v=osteo]'))
    pg.click('[data-act=obcond][data-v=osteo]'); pg.click('[data-act=obcond][data-v=arthritis]')
    pg.fill('#obother','زانوی چپ گاهی خشک است')
    purity(pg,'fa','condition follow-up')
    ok('S1 follow-up explains what the app will do', 'کاری که انجام می‌دهیم' in pg.inner_text('#ob'))
    pg.click('[data-act=obnext]'); pg.click('[data-act=obnext]')
    pg.click('[data-act=obpick][data-f=exp][data-v=new]'); pg.wait_for_timeout(450)
    pg.click('[data-act=eq][data-v=band]'); purity(pg,'fa','equipment'); pg.click('[data-act=obnext]')
    pg.click('[data-act=obgoal][data-v=independent]'); pg.click('[data-act=obnext]')
    purity(pg,'fa','goal milestones')
    ok('S1 goal suggestions fit an older person (floor or chair test first)', pg.evaluate("()=>OB.profile.ms[0]") in ('floor','chair','oneleg','stairs'), pg.evaluate("()=>OB.profile.ms"))
    pg.click('[data-act=obnext]')
    pg.click('[data-act=days][data-v="3"]'); pg.click('[data-act=mins][data-v="30"]'); pg.click('[data-act=obnext]')
    pg.click('[data-act=obpick][data-f=coach][data-v=calm]'); pg.wait_for_timeout(150)
    ok('S1 coach step says there is no Persian voice (stub has English only)', 'صدای فارسی نصب نیست' in pg.inner_text('#ob'))
    purity(pg,'fa','coach and voice')
    pg.click('[data-act=obnext]')
    ok('S1 70+ gets extra-large text, big buttons and the giant timer by default', pg.evaluate("()=>[OB.ui.size,OB.ui.tap,OB.ui.gym]")==['xl','big',True], pg.evaluate("()=>OB.ui"))
    purity(pg,'fa','look and feel')
    pg.click('[data-act=obnext]'); purity(pg,'fa','plan ready summary')
    pg.screenshot(path=os.path.join(SHOTS,'s1-ready.png'),full_page=True)
    pg.click('[data-act=obdone]'); pg.wait_for_timeout(500)
    ex=plan_ex(pg)
    ok('S1 equipment respected: only bodyweight or band moves', all(e['eq'] in ('bw','band') for e in ex), ex)
    bad_ids={'hollow','dragon_neg','trx_pike','sq_jump','broad','bound','sl_hop','clap_pu','snatch','walkout','pistol','kb_pistol','skater','pistol_box','nordic','copenhagen'}
    ok('S1 osteoporosis and knee/hip arthritis exclusions respected', not any(e['id'] in bad_ids for e in ex), [e['id'] for e in ex])
    ok('S1 balance work is in the plan for age 70', any(e['pat']=='balance' for e in ex), [e['pat'] for e in ex])
    ok('S1 no jump power for age 70', not any(e['pat']=='jump' for e in ex))
    ok('S1 new lifter starts at the first step of every ladder', pg.evaluate("()=>Object.values(S.lv).every(v=>v===1)"))
    ok('S1 caution level keeps plenty in reserve (2–3 or more)', all(e['rir'] in ('2–3','3–4','crisp') for e in ex), [e['rir'] for e in ex])
    for v in ['today','progress','library','plan']:
        pg.goto(URL+'#'+v); pg.wait_for_timeout(250); purity(pg,'fa',f'tab {v}')
        pg.screenshot(path=os.path.join(SHOTS,f's1-{v}.png'))
    pg.goto(URL+'#today'); pg.wait_for_timeout(300)
    # player
    pg.click('[data-act=play]'); pg.wait_for_timeout(300)
    purity(pg,'fa','player warm-up')
    pg.click('[data-act=chk][data-i="0"]'); pg.click('[data-act=secok]'); pg.wait_for_timeout(200)
    ok('S1 player moves from warm-up to the first set', pg.is_visible('[data-act=pdone]'))
    pg.screenshot(path=os.path.join(SHOTS,'s1-player.png')); purity(pg,'fa','player set screen')
    first_name=pg.inner_text('.pname')
    # since 4.3 the rest timer is a choice and a new person starts without it; this journey switches it on
    pg.evaluate("()=>{S.ui.rtimer=true;save()}")
    pg.click('[data-act=pinc]'); pg.click('[data-act=pdone]'); pg.wait_for_timeout(250)
    ok('S1 with the rest timer on, Done starts a rest with a giant countdown', pg.is_visible('#restnum'))
    big=pg.evaluate("()=>parseFloat(getComputedStyle(document.getElementById('restnum')).fontSize)")
    ok('S1 gym timer digits are huge (over 140px on a phone)', big>140, big)
    pg.screenshot(path=os.path.join(SHOTS,'s1-rest.png')); purity(pg,'fa','rest screen')
    pg.click('[data-act=restskip]'); pg.wait_for_timeout(200)
    # since 4.3 Swap and More are behind the Adjust tab
    pg.click('#player [data-act=ptab][data-v=adjust]'); pg.wait_for_timeout(150); purity(pg,'fa','adjust tab')
    pg.click('#player [data-act=swap]'); pg.wait_for_timeout(200); purity(pg,'fa','swap sheet')
    alts=pg.eval_on_selector_all('[data-act=doswap]','e=>e.map(x=>x.dataset.id)')
    alt_eq=pg.evaluate("ids=>ids.filter(Boolean).map(i=>EXD[i][0])",alts)
    ok('S1 swap options only use equipment the person has', all(q in ('bw','band') for q in alt_eq) and len(alts)>0, alt_eq)
    pg.screenshot(path=os.path.join(SHOTS,'s1-swap.png'))
    pg.click('[data-act=doswap] >> nth=0'); pg.wait_for_timeout(200)
    ok('S1 swap is applied for today', pg.evaluate("()=>Object.keys(cur().swap).length>0"))
    pg.click('#player [data-act=pmore]'); pg.wait_for_timeout(150); purity(pg,'fa','adjust sheet'); pg.click('[data-act=adj][data-f=ds][data-v="1"]')
    ok('S1 adding a set changes today only', pg.evaluate("()=>Object.values(cur().adj).some(a=>a.ds===1)")); pg.click('[data-act=sheetclose]')
    pg.click('[data-act=pdone]'); pg.wait_for_timeout(200)
    pg.click('[data-act=pfinish]'); pg.wait_for_timeout(500)
    ok('S1 finishing shows a celebration screen', 'تمرین تمام شد' in pg.inner_text('#player')); purity(pg,'fa','celebration')
    pg.screenshot(path=os.path.join(SHOTS,'s1-done.png'))
    pg.click('#player [data-act=pclose]'); pg.wait_for_timeout(200)
    ok('S1 session saved and counted', pg.evaluate("()=>S.n===1&&S.log.length===1&&S.log[0].sets>=2"), pg.evaluate("()=>[S.n,S.log]"))
    ok('S1 Persian voice never used an English voice', all(not (s['lang'] or '').startswith('en') for s in pg.evaluate("()=>window.__spoken")) , pg.evaluate("()=>window.__spoken"))
    # today adjustments
    pg.click('[data-act=mod][data-k=short]'); ok('S1 "short on time" drops the extras and finisher', 'C' not in secs(pg) and 'fin' not in secs(pg), secs(pg))
    pg.click('[data-act=mod][data-k=short]')
    # activity + tests
    pg.click('[data-act=activity]'); pg.click('[data-act=actm][data-v="30"]'); pg.click('[data-act=actsave]'); pg.wait_for_timeout(200)
    ok('S1 logging a walk fills the active-minutes ring', pg.evaluate("()=>weekActive()")==30)
    pg.goto(URL+'#progress'); pg.wait_for_timeout(200)
    pg.click('[data-act=test][data-k=chair30]'); pg.click('[data-act=teststart]'); pg.evaluate("()=>endTest()"); pg.fill('#testval','9'); pg.click('[data-act=testsave]'); pg.wait_for_timeout(200)
    ok('S1 chair test saved', pg.evaluate("()=>bestTest('chair30')")==9)
    ok('S1 chair goal uses the CDC age norm (11 for age 75–79)', pg.evaluate("()=>chairTarget()")==11, pg.evaluate("()=>chairTarget()"))
    purity(pg,'fa','progress after data')
    s1_id=pg.evaluate("()=>S.id")

    # ---------- Scenario 2: second person on the same phone, English, full kit ----------
    pg.goto(URL+'#plan'); pg.wait_for_timeout(200); pg.click('[data-act=switch] >> nth=0'); pg.wait_for_timeout(250)
    ok('S2 picker lists the first person', pg.is_visible('[data-act=pick]'))
    purity(pg,'fa','people picker')
    pg.click('[data-act=newperson]'); pg.wait_for_timeout(200)
    pg.click('[data-act=oblang][data-v=en]'); purity(pg,'en','onboarding name step')
    pg.fill('#obname','Sam'); pg.click('[data-act=obnext]')
    pg.click('[data-act=obpick][data-f=age][data-v="30"]'); pg.wait_for_timeout(450)
    for k in ['heart','chest','dizzy','chronic','meds','joint','super','preg']: pg.click(f'[data-act=obhq][data-k={k}][data-v="0"]')
    pg.wait_for_selector('[data-act=obhq]',state='detached')   # the last answer moves on by itself
    ok('S2 no follow-up questions when every answer is no', not pg.is_visible('[data-act=obcond]'))
    pg.click('[data-act=obnone]'); pg.click('[data-act=obnext]')
    pg.click('[data-act=obpick][data-f=exp][data-v=vet]'); pg.wait_for_timeout(450)
    for q in ['kb','trx','bar','band']: pg.click(f'[data-act=eq][data-v={q}]')
    pg.click('[data-act=ownkb][data-v="16"]'); pg.click('[data-act=ownkb][data-v="24"]'); purity(pg,'en','equipment'); pg.click('[data-act=obnext]')
    pg.click('[data-act=obgoal][data-v=muscle]'); pg.click('[data-act=obnext]')
    (pg.get_attribute('[data-act=obms][data-v=pushup20]','aria-pressed')=='true') or pg.click('[data-act=obms][data-v=pushup20]'); ok('S2 a veteran is not offered goals already reached (first pull-up or push-up)', not pg.is_visible('[data-act=obms][data-v=pullup1]') and not pg.is_visible('[data-act=obms][data-v=pushup1]')); purity(pg,'en','milestones'); pg.click('[data-act=obnext]')
    pg.click('[data-act=days][data-v="4"]'); pg.click('[data-act=mins][data-v="60"]'); pg.click('[data-act=obnext]')
    pg.click('[data-act=obpick][data-f=coach][data-v=cheer]'); pg.wait_for_timeout(150)
    pg.click('[data-act=vo][data-k=on]'); pg.wait_for_timeout(100)
    ok('S2 English voice list shows the English voice', pg.is_visible('#vosel'))
    purity(pg,'en','coach and voice')
    pg.click('[data-act=obnext]'); pg.click('[data-act=ui][data-k=look][data-v=light]'); purity(pg,'en','look')
    pg.click('[data-act=obnext]'); pg.click('[data-act=obdone]'); pg.wait_for_timeout(500)
    ex2=plan_ex(pg); sid=secs(pg)
    ok('S2 full kit uses weighted and strap moves', any(e['eq'] in ('kb','trx','bar') for e in ex2), ex2)
    ok('S2 60-minute plan has power, three pairs and a finisher', all(k in sid for k in ['pow','A','B','C','fin']), sid)
    ok('S2 veteran starts mid-ladder', pg.evaluate("()=>S.lv.squat")>2, pg.evaluate("()=>S.lv"))
    ok('S2 has its own look (light) and language (English)', pg.evaluate("()=>[document.documentElement.dataset.look,document.documentElement.dir]")==['light','ltr'])
    for v in ['today','progress','library','plan']:
        pg.goto(URL+'#'+v); pg.wait_for_timeout(250); purity(pg,'en',f'tab {v}'); pg.screenshot(path=os.path.join(SHOTS,f's2-{v}.png'))
    # full workout through the player
    pg.goto(URL+'#today'); pg.wait_for_timeout(200); expected=pg.evaluate("()=>plan().secs.flatMap(s=>s.ex||[]).reduce((a,x)=>a+x.p.s,0)"); pg.click('[data-act=play]'); pg.wait_for_timeout(200)
    for _ in range(80):
        if pg.is_visible('#player [data-act=sharewin]'): break
        if pg.is_visible('[data-act=restskip]'):
            if pg.is_visible('.effort button'): pg.click('.effort button >> nth=2')
            pg.click('[data-act=restskip]')
        elif pg.is_visible('[data-act=pdone]'): pg.click('[data-act=pdone]')
        elif pg.is_visible('[data-act=secok]'): pg.click('[data-act=secok]')
        pg.wait_for_timeout(40)
    ok('S2 a full workout runs to the end through the player', pg.is_visible('#player [data-act=sharewin]'))
    purity(pg,'en','celebration')
    pg.click('#player [data-act=pclose]')
    ok('S2 every planned set was logged', pg.evaluate("()=>S.log[0].sets")==expected, [expected,pg.evaluate("()=>S.log[0]")])
    spoken=pg.evaluate("()=>window.__spoken")
    ok('S2 voice coach spoke in English', len(spoken)>5 and all((s['lang'] or '').startswith('en') for s in spoken), spoken[:3])
    # no equipment today
    pg.click('[data-act=mod][data-k=noEq]'); ex3=plan_ex(pg)
    ok('S2 "no equipment today" switches every move to bodyweight', all(e['eq']=='bw' for e in ex3), ex3)
    pg.click('[data-act=mod][data-k=noEq]')
    pg.click('[data-act=sore]'); pg.click('[data-act=soreset][data-v=knees]'); pg.click('[data-act=sheetclose]')
    ok('S2 "something hurts: knees" removes knee-heavy moves today', not any(e['id'] in ('pistol','kb_pistol','sq_jump','broad','skater','pistol_box') for e in plan_ex(pg)))
    s2_id=pg.evaluate("()=>S.id")
    # PIN
    pg.goto(URL+'#plan'); pg.wait_for_timeout(200); pg.click('[data-act=pinset]')
    for d in '24682468': pg.click(f'[data-act=pin][data-v="{d}"]'); pg.wait_for_timeout(30)
    pg.wait_for_timeout(300)
    ok('S2 PIN saved', pg.evaluate(f"()=>!!D.profiles.find(p=>p.id==='{s2_id}').pin"))
    # separation
    ok('Profiles are stored separately', pg.evaluate(f"()=>{{const a=JSON.parse(localStorage.getItem('iy.p.{s1_id}'));const b=JSON.parse(localStorage.getItem('iy.p.{s2_id}'));return a.n===1&&b.n===1&&a.ui.look!==b.ui.look&&a.lang==='fa'&&b.lang==='en'&&a.acts.length===1&&b.acts.length===0}}"))
    pg.click('[data-act=switch] >> nth=0'); pg.wait_for_timeout(200)
    pg.click(f'[data-act=pick][data-id="{s2_id}"]'); pg.wait_for_timeout(200)
    ok('PIN pad appears for a protected person', pg.is_visible('.pinpad'))
    for d in '1111': pg.click(f'[data-act=pin][data-v="{d}"]'); pg.wait_for_timeout(30)
    pg.wait_for_timeout(300)
    ok('Wrong PIN is refused', pg.evaluate("()=>S===null") and pg.is_visible('.pinpad'))
    for d in '2468': pg.click(f'[data-act=pin][data-v="{d}"]'); pg.wait_for_timeout(30)
    pg.wait_for_timeout(400)
    ok('Right PIN opens the right person', pg.evaluate(f"()=>S&&S.id==='{s2_id}'"))
    # backup and restore
    code=pg.evaluate("()=>backupCode()")
    pg.goto(URL+'#plan'); pg.wait_for_timeout(200); pg.click('details:has([data-act=delprofile]) summary'); pg.click('[data-act=delprofile]'); pg.wait_for_timeout(300)
    ok('Deleting a person removes only that person', pg.evaluate(f"()=>!localStorage.getItem('iy.p.{s2_id}')&&!!localStorage.getItem('iy.p.{s1_id}')"))
    pg.click('#picker [data-act=restore]'); pg.fill('#rscode',code); pg.click('[data-act=rsgo]'); pg.wait_for_timeout(400)
    ok('Backup code restores the person with all progress', pg.evaluate(f"()=>S&&S.id==='{s2_id}'&&S.n===1&&S.log.length===1"))
    pg.fill if False else None
    # bad code
    pg.goto(URL+'#plan'); pg.wait_for_timeout(150); pg.click('[data-act=restore]'); pg.fill('#rscode','nonsense'); pg.click('[data-act=rsgo]'); pg.wait_for_timeout(150)
    ok('A broken backup code shows a friendly message', 'does not look right' in pg.inner_text('#rsmsg')); pg.click('[data-act=sheetclose]')
    # share QR
    ok('Share card shows a QR code', pg.is_visible('.qr svg'))

    # ---------- Scenario 3: clearance needed ----------
    pg.click('[data-act=switch] >> nth=0'); pg.wait_for_timeout(200); pg.click('[data-act=newperson]')
    pg.click('[data-act=oblang][data-v=en]'); pg.fill('#obname','Pat'); pg.click('[data-act=obnext]')
    pg.click('[data-act=obpick][data-f=age][data-v="60"]'); pg.wait_for_timeout(450)
    for k in ['heart','chest','dizzy','chronic','meds','joint','super','preg']: pg.click(f'[data-act=obhq][data-k={k}][data-v="{1 if k=="chest" else 0}"]')
    pg.wait_for_selector('[data-act=obhq]',state='detached')   # the last answer moves on by itself
    ok('S3 chest pain asks whether a doctor has cleared them', pg.is_visible('[data-act=obclear]'))
    for _ in range(12):
        if pg.is_visible('[data-act=obdone]'): break
        if pg.is_visible('[data-act=obpick][data-f=exp]'): pg.click('[data-act=obpick][data-f=exp][data-v=some]'); pg.wait_for_timeout(400); continue
        if pg.is_visible('[data-act=obgoal]') and not pg.evaluate("()=>OB.profile.goal"): pg.click('[data-act=obgoal][data-v=health]')
        if pg.is_visible('[data-act=obpick][data-f=coach]') and not pg.evaluate("()=>OB.profile.coach"): pg.click('[data-act=obpick][data-f=coach][data-v=science]'); pg.wait_for_timeout(150)
        pg.click('[data-act=obnext]'); pg.wait_for_timeout(60)
    pg.click('[data-act=obdone]'); pg.wait_for_timeout(400)
    sid3=secs(pg); ex4=plan_ex(pg)
    ok('S3 until cleared: gentle plan, no power or finisher, 2 sets, 3–4 in reserve', 'pow' not in sid3 and 'fin' not in sid3 and all(e['s']==2 and e['rir']=='3–4' for e in ex4), [sid3,ex4])
    ok('S3 doctor warning shows on Today', pg.is_visible('[data-act=cleared]'))
    pg.click('[data-act=cleared]'); pg.wait_for_timeout(200)
    ok('S3 after clearance the full plan returns', 'B' in secs(pg))
    purity(pg,'en','today after clearance')

    # ---------- Scenario 4: offline ----------
    pg.wait_for_timeout(800)
    ready=pg.evaluate("async()=>{const r=await navigator.serviceWorker.ready;return !!r.active}")
    ok('Offline support is installed', ready)
    ctx.set_offline(True); pg.reload(); pg.wait_for_timeout(800)
    ok('App opens with no internet', pg.is_visible('.tabs') and (pg.is_visible('#picker') or pg.is_visible('#app')), pg.title())
    fonts=pg.evaluate("async()=>{await document.fonts.ready;return [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family).length}")
    ok('Bundled font works offline', fonts>=1, fonts)
    ctx.set_offline(False)

    # ---------- Scenario 5: desktop width and every look ----------
    pg2=ctx.new_page(); hook(pg2,'desk'); pg2.set_viewport_size({'width':1200,'height':900}); pg2.goto(URL); pg2.wait_for_timeout(500)
    if pg2.is_visible('#picker'): pg2.click(f'[data-act=pick][data-id="{s1_id}"]'); pg2.wait_for_timeout(300)
    for sk in ['navy','light','contrast']:
        pg2.evaluate(f"()=>{{S.ui.look='{sk}';render()}}"); pg2.wait_for_timeout(60)
    pg2.screenshot(path=os.path.join(SHOTS,'desk.png'))
    ok('No horizontal overflow on phone or desktop', pg2.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1") and pg.evaluate("()=>document.documentElement.scrollWidth<=innerWidth+1"))
    b.close()

print('\n=== SUMMARY ===')
failed=[r for r in RESULTS if not r[1]]
print(f'{len(RESULTS)-len(failed)} passed, {len(failed)} failed')
for f in failed: print('FAILED:',f[0],'::',str(f[2])[:400])
print('JS ERRORS:',ERRS if ERRS else 'none')
sys.exit(1 if failed or ERRS else 0)
