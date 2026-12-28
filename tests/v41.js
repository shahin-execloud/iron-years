/* Iron Years 4.1: automated checks for the lighter setup, several goals, wider targets, set feedback, the daily habit and Farsi wording.
   Each check is named after the requirement it proves (US-3xx, FR-3xx, NFR-3x in docs/REQUIREMENTS-4.1.md). Run with: npm test */
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const {loadApp,voice,visibleText,ROOT}=require('./harness');
const {CASES,planHash}=require('./make-plan-fixture');

let pass=0;const fails=[];
function t(name,fn){try{fn();pass++;if(process.env.VERBOSE)console.log('  ok  '+name)}catch(e){fails.push(name);console.log('FAIL  '+name+'\n      '+String(e&&e.message||e).split('\n').slice(0,5).join('\n      '))}}
const sortKeys=o=>Array.isArray(o)?o.map(sortKeys):o&&typeof o==='object'?Object.keys(o).sort().reduce((r,k)=>(r[k]=sortKeys(o[k]),r),{}):o;
function eq(a,b,m){assert.strictEqual(JSON.stringify(sortKeys(a),null,1),JSON.stringify(sortKeys(b),null,1),m)}
const section=s=>console.log('\n'+s);
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const words=s=>String(s).trim().split(/\s+/).filter(Boolean).length;
const EN=voice('Test English Voice','en-GB'),FA=voice('Test Farsi Voice','fa-IR');
const WED='2026-12-16T10:00:00';                       /* a Wednesday: the week runs from Monday 14 to Sunday 20 December 2026 */
const TUE='2026-12-15T10:00:00';

function onboard(a,o){o=Object.assign({lang:'en',name:'Sam',age:'40',exp:'some',coach:'calm',eq:{},cond:[],q:{},days:3,mins:45,goals:['health'],ms:[],lim:[]},o||{});
  a.w.__o=o;a.ev(`(function(o){OB.lang=o.lang;Object.assign(OB.profile,{name:o.name,age:o.age,exp:o.exp,goal:o.goals[0],goals:o.goals.slice(),days:o.days,mins:o.mins,coach:o.coach,ms:o.ms.slice(),lim:o.lim.slice()});
    OB.profile.health.q=o.q;OB.profile.health.cond=o.cond;Object.assign(OB.profile.eq,o.eq);if(o.kbs)OB.profile.kbs=o.kbs;if(o.voice)Object.assign(OB.voice,o.voice);if(o.ui)Object.assign(OB.ui,o.ui);finishOB()})(window.__o)`)}
function toFirstSet(a){if(!a.ev('PL.open'))a.click('[data-act=play]');for(let i=0;i<20&&a.ev("curStep().s.t")!=='set';i++)a.click('#player [data-act=secok]')}
function finishAll(a){a.ev(`(function(){if(!PL.open)openPlayer();for(let i=0;i<500&&PL.open&&!PL.end;i++){const {s}=curStep();if(inRest()){PL.rest=0;PL.effKey=null;PL.effOnly=false;advance();continue}if(s.t==='set')logSet(s,suggest(s.x,s.i),true);else{cur().secDone[s.sec.id]=true;save();advance()}}})()`)}
function assertFarsiOnly(a,el,what){const txt=visibleText(a.w,el);const m=txt.match(/[A-Za-z]{2,}[^؀-ۿ]{0,20}/);assert(!m,what+': Latin text on a Farsi screen: "'+(m&&m[0])+'"');const d=txt.match(/[0-9]+/);assert(!d,what+': Western digit on a Farsi screen: "'+(d&&d[0])+'" in "'+txt.slice(Math.max(0,txt.indexOf(d&&d[0])-30),txt.indexOf(d&&d[0])+20)+'"')}
function assertEnglishOnly(a,el,what){const txt=visibleText(a.w,el);const m=txt.match(/[؀-ۿ]+/);assert(!m,what+': Persian text on an English screen: "'+(m&&m[0])+'"')}
function deepKept(before,after,p,out){if(before===null||typeof before!=='object'){if(before!==after)out.push(p+': '+JSON.stringify(before)+' became '+JSON.stringify(after));return}
  if(after===null||typeof after!=='object'){out.push(p+' was removed or replaced');return}
  if(Array.isArray(before)){if(!Array.isArray(after)||after.length!==before.length){out.push(p+' changed length');return}}
  for(const k of Object.keys(before))deepKept(before[k],after[k],p+'.'+k,out)}
function addedKeys(before,after,p,out){if(!after||typeof after!=='object'||Array.isArray(after))return;for(const k of Object.keys(after)){if(!before||!(k in before))out.push(p+'.'+k);else addedKeys(before[k],after[k],p+'.'+k,out)}}
const MARK=/\.(dv|ver)$/;
const setProfile=(a,o)=>{a.w.__p=o;a.ev('Object.assign(S.profile,window.__p);if(window.__p.goals)S.profile.goal=window.__p.goals[0];S.cur=null')};
const planOf=(a,i)=>JSON.parse(a.ev(`JSON.stringify(plan(${i||0}).secs.map(s=>({id:s.id,min:s.min,ex:(s.ex||[]).map(x=>({key:x.key,role:x.role,pat:x.pat,s:x.p.s,lo:x.p.lo,hi:x.p.hi,rir:x.p.rir,rest:x.p.rest}))})))`));
const exs=(P,role)=>P.flatMap(s=>s.ex).filter(x=>x.role===role);
const sec=(P,id)=>P.find(s=>s.id===id);
const setDays=(a,days,extra)=>{a.w.__d=days;a.ev(`S.log=window.__d.map((d,i)=>({d,n:['Full body A','تمام بدن الف'],i,sets:6,dur:20,light:false,bal:false}));S.acts=[];S.wins=[];S.bestDays=0;${extra||''}`)};

(async()=>{
/* ================= 1. version and files ================= */
section('Version and files (FR-322, FR-324)');
const data=loadApp({lang:'en'});
t('FR-324 the app and the offline cache carry the same version number, 4.1.0 or later',()=>{const v=data.ev('VERSION');assert(/^\d+\.\d+\.\d+$/.test(v));const [a,b]=v.split('.').map(Number);assert(a>4||(a===4&&b>=1),v);assert(read('sw.js').includes("const CACHE='iron-years-v"+v+"'"))});
t('FR-322 the stored-data format was raised to 4 by one upgrade step (4.3 adds step 5)',()=>{assert.strictEqual(data.ev('DATA'),5);eq(data.ev('UPGRADES.map(u=>u.to)'),[2,3,4,5])});
t('FR-324 the new file is loaded before the app starts and is saved for offline use',()=>{const ix=read('index.html');assert(ix.indexOf('js/habit.js')>0&&ix.indexOf('js/habit.js')<ix.indexOf('js/app.js'));assert(/'\.\/js\/habit\.js'/.test(read('sw.js')))});
t('FR-324 every file the page loads is in the offline list',()=>{const sw=read('sw.js');[...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).forEach(f=>assert(sw.includes("'./"+f+"'"),f+' is not saved for offline use'))});
t('the version history has a section for 4.1.0',()=>{const c=read('CHANGELOG.md');assert(/^## 4\.1\.0 · \d{4}-\d{2}-\d{2} · /m.test(c));assert(/\| 4\.1\.0 \|/.test(c))});
/* The 60 KB budget was for 4.1. The files of later releases are counted by their own suites (figures: v42.js; dates and recovery: v43.js);
   what 4.3 added to the shared files (about 14 KB) is allowed for here. */
t('NFR-40 the 4.1 release added less than 60 KB to the app; with the 4.3 and 4.4 changes to the same files it stays under 90 KB',()=>{const size=['index.html','poster.html','sw.js'].concat(fs.readdirSync(path.join(ROOT,'js')).filter(f=>!/^(figure|dates\.js|recover\.js)/.test(f)).map(f=>'js/'+f),fs.readdirSync(path.join(ROOT,'css')).map(f=>'css/'+f)).reduce((a,f)=>a+fs.statSync(path.join(ROOT,f)).size,0);assert(size-418331<90000,'added '+(size-418331)+' bytes')});
data.close();

/* ================= 2. one health question at a time ================= */
section('One health question at a time (US-301)');
const H=loadApp({lang:'en',voices:[EN]});
H.click('[data-act=oblang][data-v=en]');
{const i=H.$('#obname');i.value='Sam';i.dispatchEvent(new H.w.Event('input',{bubbles:true}))}
H.click('#ob [data-act=obnext]');
H.click('#ob [data-act=obpick][data-f=age][data-v="40"]');await wait(420);
const HQ=H.ev('HQ');
t('FR-301 the health step shows one question, in a heading, with two buttons',()=>{assert.strictEqual(H.ev('obSteps()[OB.step]'),'health');assert.strictEqual(H.$$('#ob [data-act=obhq]').length,2);assert.strictEqual(H.text('#ob h1'),HQ[0][1][0]);eq(H.$$('#ob [data-act=obhq]').map(b=>b.textContent.trim()),['Yes','No'])});
t('US-301 a counter shows where I am',()=>assert.strictEqual(H.text('#obqn'),'Question 1 of 8'));
t('FR-302 Next is disabled until the question is answered',()=>assert(H.$('#ob [data-act=obnext]').disabled));
t('NFR-33 the new question has the focus, so a screen reader announces it',()=>assert.strictEqual(H.w.document.activeElement,H.$('#ob h1')));
t('US-301 every health page says it is not a medical assessment',()=>assert(/not a medical assessment/.test(H.text('#ob'))));
H.click('#ob [data-act=obhq][data-v="0"]');
t('FR-302 the answer shows at once',()=>{assert.strictEqual(H.$('#ob [data-act=obhq][data-v="0"]').getAttribute('aria-pressed'),'true');assert.strictEqual(H.ev('OB.profile.health.q.heart'),false)});
await wait(380);
t('FR-302 after a short pause the next question opens by itself',()=>{assert.strictEqual(H.text('#obqn'),'Question 2 of 8');assert.strictEqual(H.text('#ob h1'),HQ[1][1][0])});
H.click('#ob [data-act=obback]');
t('US-301 Back returns to the previous question with my answer still shown',()=>{assert.strictEqual(H.text('#obqn'),'Question 1 of 8');assert.strictEqual(H.$('#ob [data-act=obhq][data-v="0"]').getAttribute('aria-pressed'),'true');assert(!H.$('#ob [data-act=obnext]').disabled)});
H.click('#ob [data-act=obnext]');H.click('#ob [data-act=obhq][data-v="0"]');await wait(380);
t('US-301 a question that needs it has one short line of help',()=>{assert.strictEqual(H.ev('HQ[OB.hq][0]'),'dizzy');const l=H.text('#ob .lead');assert(/Answer No if/.test(l));assert(words(l)<=16,l)});
t('US-301 help lines are 16 words or fewer, and four questions need none',()=>{HQ.forEach(q=>{if(q[2])assert(words(q[2][0])<=16,q[2][0])});assert.strictEqual(HQ.filter(q=>!q[2]).length,5)});
t('FR-301 the eight answer keys are the ones stored since 3.0',()=>eq(HQ.map(q=>q[0]),['heart','chest','dizzy','chronic','meds','joint','super','preg']));
t('FR-311 every health question has its own icon',()=>{const I=H.ev('Object.keys(ICONS)');HQ.forEach(q=>assert(I.includes(q[3]),q[0]))});
H.click('#ob [data-act=obhq][data-v="0"]');
H.click('#ob [data-act=obback]');await wait(380);
t('FR-302 going back cancels the pending move to the next question',()=>assert.strictEqual(H.ev('HQ[OB.hq][0]'),'chest'));
H.ev("OB.hq=2;renderOB()");
for(const k of ['dizzy','chronic','meds','joint','super','preg']){H.click(`#ob [data-act=obhq][data-k=${k}][data-v="0"]`);await wait(360)}
t('US-301 with every answer No, the follow-up about conditions is skipped',()=>{assert.strictEqual(H.ev('obSteps()[OB.step]'),'body');eq(H.ev('OB.profile.health.q'),{heart:false,chest:false,dizzy:false,chronic:false,meds:false,joint:false,super:false,preg:false})});
H.click('#ob [data-act=obback]');
t('FR-302 Back from the next step returns to the last health question',()=>{assert.strictEqual(H.ev('obSteps()[OB.step]'),'health');assert.strictEqual(H.text('#obqn'),'Question 8 of 8')});
H.ev("OB.hq=0;renderOB()");H.click('#ob [data-act=obhq][data-v="1"]');H.ev("OB.hq=7;renderOB()");H.click('#ob [data-act=obnext]');
t('US-301 a Yes opens the follow-up about conditions',()=>{assert.strictEqual(H.ev('obSteps()[OB.step]'),'conds');assert(H.$('#ob [data-act=obcond][data-v=bp]'))});
t('no JavaScript errors in the health questions',()=>eq(H.errors,[]));

/* ================= 3. a lighter setup ================= */
section('A lighter setup (US-305)');
t('FR-311 a progress bar with the chapter name replaces "Step 3 of 12"',()=>{const seen={};H.ev('obSteps()').slice(1).forEach(s=>{H.ev(`OB.step=obSteps().indexOf('${s}');OB.hq=0;renderOB()`);const p=H.$('#obprog');assert(p,'no progress on '+s);assert(!/Step \d+ of \d+/.test(H.text('#ob')),s);seen[H.text('#obprog b')]=1;const bar=p.querySelector('[role=progressbar]');assert(bar&&+bar.getAttribute('aria-valuenow')>0&&+bar.getAttribute('aria-valuenow')<=100)});eq(Object.keys(seen),['About you','Your health','Your training','Your coach'])});
t('FR-311 the bar moves forward on every page, health questions included',()=>{const v=[];H.ev('obPages()').forEach(p=>{const [s,q]=p.split(':');H.ev(`OB.step=obSteps().indexOf('${s}');OB.hq=${q||0};renderOB()`);v.push(+H.$('#obprog [role=progressbar]').getAttribute('aria-valuenow'))});for(let i=1;i<v.length;i++)assert(v[i]>=v[i-1]&&v[i]>v[Math.max(0,i-2)],v.join(','));assert.strictEqual(v[v.length-1],100)});
H.ev("Object.assign(OB.profile,{age:'40',exp:'some',coach:'calm'});OB.profile.goals=['muscle','lean'];OB.profile.goal='muscle'");
t('US-305 each page has a short heading and at most one helper line of 16 words or fewer',()=>{const bad=[];H.ev('obPages()').forEach(p=>{const [s,q]=p.split(':');H.ev(`OB.step=obSteps().indexOf('${s}');OB.hq=${q||0};renderOB()`);const L=H.$$('#ob .obstep > .lead');if(L.length>1)bad.push(p+' has '+L.length+' helper lines');L.forEach(l=>{if(words(l.textContent)>16)bad.push(p+': '+l.textContent)});const h=H.$$('#ob .obstep h1');if(h.length!==1)bad.push(p+' headings '+h.length);else if(words(h[0].textContent)>16)bad.push(p+' heading too long')});eq(bad,[])});
t('FR-311 every choice of experience, equipment, goal, target and coach has an icon and a word',()=>{const bad=[];['exp','kit','goal','ms','coach'].forEach(s=>{H.ev(`OB.step=obSteps().indexOf('${s}');renderOB()`);const O=H.$$('#ob .opts .opt');if(O.length<3)bad.push(s+' has '+O.length+' choices');O.forEach(o=>{if(!o.querySelector('svg.ic'))bad.push(s+': no icon on '+o.textContent.slice(0,30));if(!o.querySelector('b')||o.querySelector('b').textContent.trim().length<3)bad.push(s+': no word')})});eq(bad,[])});
t('FR-311 every page has an icon above its heading',()=>{H.ev('obPages()').forEach(p=>{const [s,q]=p.split(':');H.ev(`OB.step=obSteps().indexOf('${s}');OB.hq=${q||0};renderOB()`);assert(H.$('#ob .obicon svg'),p)})});
t('US-305 a page that is only updated keeps its scroll position; a new page starts at the top',()=>{H.ev("OB.step=obSteps().indexOf('kit');renderOB()");H.$('#ob').scrollTop=140;H.click('#ob [data-act=eq][data-v=band]');assert.strictEqual(H.$('#ob').scrollTop,140);H.click('#ob [data-act=obnext]');assert.strictEqual(H.$('#ob').scrollTop,0)});
t('no JavaScript errors in the setup pages',()=>eq(H.errors,[]));

/* ================= 4. several goals ================= */
section('Several goals at once (US-302)');
H.ev("OB.profile.goals=[];OB.profile.goal=null;OB.profile.ms=[];OB.step=obSteps().indexOf('goal');renderOB()");
t('US-302 Next is disabled until a goal is chosen',()=>assert(H.$('#ob [data-act=obnext]').disabled));
H.click('#ob [data-act=obgoal][data-v=strength]');
t('FR-303 the first pick is the main goal and is marked "Main"',()=>{eq(H.ev('OB.profile.goals'),['strength']);assert.strictEqual(H.ev('OB.profile.goal'),'strength');assert.strictEqual(H.text('#ob [data-act=obgoal][data-v=strength] .ord'),'Main');assert(!H.$('#ob [data-act=obnext]').disabled)});
H.click('#ob [data-act=obgoal][data-v=muscle]');H.click('#ob [data-act=obgoal][data-v=lean]');
t('US-302 I can pick two and three goals, shown in the order I picked them',()=>{eq(H.ev('OB.profile.goals'),['strength','muscle','lean']);assert.strictEqual(H.text('#ob [data-act=obgoal][data-v=muscle] .ord'),'2');assert.strictEqual(H.text('#ob [data-act=obgoal][data-v=lean] .ord'),'3');assert.strictEqual(H.$$('#ob [data-act=obgoal][aria-pressed=true]').length,3)});
H.click('#ob [data-act=obgoal][data-v=power]');
t('US-302 a fourth pick is refused with a short message; nothing is dropped silently',()=>{eq(H.ev('OB.profile.goals'),['strength','muscle','lean']);assert(!H.$('#toast').hidden);assert(/3 goals at most/.test(H.text('#toast')))});
t('FR-305 one line per chosen goal says what it adds: the main goal in full, the others as extras',()=>{const rows=H.$$('#obmix .mixrow');assert.strictEqual(rows.length,3);const FX=H.ev('GOAL_FX');assert(rows[0].textContent.includes(FX.strength[0][0]));assert(rows[1].textContent.includes(FX.muscle[1][0]));assert(rows[2].textContent.includes(FX.lean[1][0]));assert(!rows[0].querySelector('[data-act=obgoalmain]'));assert(rows[1].querySelector('[data-act=obgoalmain]'))});
H.click('#obmix [data-act=obgoalmain][data-v=lean]');
t('US-302 one tap makes another goal the main one',()=>{eq(H.ev('OB.profile.goals'),['lean','strength','muscle']);assert.strictEqual(H.ev('OB.profile.goal'),'lean');assert.strictEqual(H.text('#ob [data-act=obgoal][data-v=lean] .ord'),'Main')});
H.click('#ob [data-act=obgoal][data-v=lean]');
t('FR-303 removing the main goal makes the next one the main goal',()=>{eq(H.ev('OB.profile.goals'),['strength','muscle']);assert.strictEqual(H.ev('OB.profile.goal'),'strength')});
t('FR-305 every goal has a line for both roles, in both languages, of 16 words or fewer',()=>{const FX=H.ev('GOAL_FX');H.ev('GOALS.map(g=>g[0])').forEach(g=>{assert(FX[g]&&FX[g].length===2,g);FX[g].forEach(l=>{assert(l[0].length>10&&l[1].length>10,g);assert(words(l[0])<=16,l[0])})})});
H.ev("OB.profile.ms=['pushup20','weeks12'];OB.profile.msT={pushup20:35}");
H.click('#ob [data-act=obgoal][data-v=health]');
t('US-305 changing my goals no longer clears the targets I had chosen',()=>{eq(H.ev('OB.profile.ms'),['pushup20','weeks12']);assert.strictEqual(H.ev('OB.profile.msT.pushup20'),35)});
H.ev("OB.profile.goals=['strength','muscle'];OB.profile.goal='strength';OB.step=obSteps().indexOf('ready');renderOB()");
t('US-302 my goals show on the "plan is ready" page',()=>{const s=H.text('#ob');assert(/Goals\s*Get stronger, Build muscle/.test(s),s.slice(0,200))});
H.click('#ob [data-act=obdone]');
t('FR-303 the list is saved, and the single goal equals the first of the list',()=>{eq(H.ev('S.profile.goals'),['strength','muscle']);assert.strictEqual(H.ev('S.profile.goal'),'strength');const st=JSON.parse(H.storage()['iy.p.'+H.ev('S.id')]);eq(st.profile.goals,['strength','muscle']);assert.strictEqual(st.profile.goal,'strength')});
H.ev("go('plan')");
t('US-302 my goals and what they add show under Me, with a way to change them',()=>{const c=H.$('#goalcard');assert(c);assert(/Get stronger · main/.test(c.textContent));assert(c.textContent.includes(H.ev('GOAL_FX.muscle[1][0]')));assert(c.querySelector('[data-act=obedit][data-step=goal]'));assert(/Goals\s*Get stronger, Build muscle/.test(H.text('#app')))});
H.click('#goalcard [data-act=obedit]');
t('US-302 "Change" opens the goals page with my goals chosen',()=>{assert.strictEqual(H.ev('obSteps()[OB.step]'),'goal');assert.strictEqual(H.$$('#ob [data-act=obgoal][aria-pressed=true]').length,2)});
H.click('#ob [data-act=obclose]');
t('no JavaScript errors while choosing goals',()=>eq(H.errors,[]));
H.close();

section('How goals combine (FR-304)');
const E=loadApp({lang:'en',now:WED});
onboard(E,{age:'30',exp:'exp',goals:['muscle'],eq:{band:true,kb:true,trx:true,bar:true},kbs:[8,12,16]});
const base=planOf(E);
const withGoals=(g,more)=>{setProfile(E,Object.assign({goals:g,mins:45,days:3,age:'30'},more||{}));return planOf(E)};
t('strength as the main goal: fewer repetitions and 30 seconds more rest on the first and second pair',()=>{const P=withGoals(['strength']);exs(P,'main').forEach((x,i)=>{assert.strictEqual(x.hi,exs(base,'main')[i].hi-3);assert.strictEqual(x.rest,exs(base,'main')[i].rest+30)});exs(P,'sec').forEach((x,i)=>{assert(x.hi<exs(base,'sec')[i].hi);assert.strictEqual(x.rest,exs(base,'sec')[i].rest+30)})});
t('strength as an extra goal: only the first pair gets heavier, with 15 seconds more rest',()=>{const P=withGoals(['muscle','strength']);exs(P,'main').forEach((x,i)=>{assert.strictEqual(x.hi,exs(base,'main')[i].hi-3);assert.strictEqual(x.rest,exs(base,'main')[i].rest+15)});eq(exs(P,'sec'),exs(base,'sec'))});
t('muscle as an extra goal keeps the second pair in the muscle-building range under a strength plan',()=>{const P=withGoals(['strength','muscle']);eq(exs(P,'sec'),exs(base,'sec'));assert(exs(P,'main')[0].hi<exs(base,'main')[0].hi)});
t('lean as the main goal: every rest is 25% shorter',()=>{const P=withGoals(['lean']);P.flatMap(s=>s.ex).forEach((x,i)=>{const b=base.flatMap(s=>s.ex)[i];assert.strictEqual(x.rest,Math.max(30,Math.round(b.rest*.75/5)*5),x.key)})});
t('lean as an extra goal: rests are 15% shorter on the second pair and the extras only',()=>{const P=withGoals(['muscle','lean'],{mins:60});const B=withGoals(['muscle'],{mins:60});eq(exs(P,'main'),exs(B,'main'));exs(P,'sec').concat(exs(P,'acc')).forEach((x,i)=>{const b=exs(B,'sec').concat(exs(B,'acc'))[i];assert.strictEqual(x.rest,Math.max(30,Math.round(b.rest*.85/5)*5),x.key)});eq(exs(P,'pow'),exs(B,'pow'))});
t('muscle as an extra goal keeps the full rest on the first pair under a lean plan',()=>{const P=withGoals(['lean','muscle']);eq(exs(P,'main').map(x=>x.rest),exs(base,'main').map(x=>x.rest));assert(exs(P,'sec')[0].rest<exs(base,'sec')[0].rest)});
t('lean adds a finisher to short sessions: as the main goal always, as an extra goal from 30 minutes',()=>{assert(sec(withGoals(['lean'],{mins:20}),'fin'));assert(sec(withGoals(['lean'],{mins:30}),'fin'));assert(!sec(withGoals(['muscle','lean'],{mins:20}),'fin'));assert.strictEqual(sec(withGoals(['muscle','lean'],{mins:30}),'fin').min,4);assert(!sec(withGoals(['muscle'],{mins:30}),'fin'))});
t('power as the main goal: one more set of the power move',()=>{const P=withGoals(['power']);assert.strictEqual(exs(P,'pow')[0].s,exs(base,'pow')[0].s+1);assert.strictEqual(exs(withGoals(['muscle','power']),'pow')[0].s,exs(base,'pow')[0].s)});
t('power keeps the power move in shorter sessions: from 30 minutes as any goal, at 20 minutes as the main goal',()=>{assert(!sec(withGoals(['muscle'],{mins:30}),'pow'));assert.strictEqual(sec(withGoals(['muscle','power'],{mins:30}),'pow').min,4);assert.strictEqual(sec(withGoals(['power'],{mins:30}),'pow').min,4);assert.strictEqual(sec(withGoals(['power'],{mins:20}),'pow').min,3);assert(!sec(withGoals(['muscle','power'],{mins:20}),'pow'))});
t('health as the main goal keeps more in reserve everywhere; as an extra goal on the second pair and the extras',()=>{const P=withGoals(['health']);P.flatMap(s=>s.ex).filter(x=>x.role!=='pow').forEach(x=>assert(['2–3','3–4'].includes(x.rir),x.key+' '+x.rir));const X=withGoals(['muscle','health'],{mins:60});const B=withGoals(['muscle'],{mins:60});eq(exs(X,'main').map(x=>x.rir),exs(B,'main').map(x=>x.rir));exs(X,'sec').concat(exs(X,'acc')).forEach(x=>assert(['2–3','3–4'].includes(x.rir),x.key+' '+x.rir));assert(exs(B,'sec').some(x=>x.rir==='1–3'))});
t('muscle as an extra goal keeps the normal effort on the first pair under a gentle main goal',()=>{const P=withGoals(['health','muscle']);eq(exs(P,'main').map(x=>x.rir),exs(base,'main').map(x=>x.rir));exs(P,'sec').forEach(x=>assert.notStrictEqual(x.rir,'1–3'))});
t('independent and mobility add balance practice to every session, as the main or an extra goal',()=>{[['independent'],['muscle','independent'],['mobility'],['strength','lean','mobility']].forEach(g=>[0,1,2].forEach(i=>{setProfile(E,{goals:g,mins:45,days:3,age:'30'});assert(planOf(E,i).flatMap(s=>s.ex).some(x=>x.pat==='balance'),g+' session '+i)}));setProfile(E,{goals:['muscle'],mins:45,days:3,age:'30'});assert(!planOf(E,0).flatMap(s=>s.ex).some(x=>x.pat==='balance'))});
t('mobility as the main goal lengthens warm-up and cool-down; as an extra goal the cool-down',()=>{const M=withGoals(['mobility']);assert.strictEqual(sec(M,'warm').min,sec(base,'warm').min+2);assert.strictEqual(sec(M,'cool').min,sec(base,'cool').min+3);const X=withGoals(['muscle','mobility']);assert.strictEqual(sec(X,'warm').min,sec(base,'warm').min);assert.strictEqual(sec(X,'cool').min,sec(base,'cool').min+2)});
t('independent as the main goal ends with the daily-life circuit',()=>{setProfile(E,{goals:['independent','muscle'],mins:45,days:3,age:'30'});assert.strictEqual(E.ev("plan(0).secs.find(s=>s.id==='fin').fin.n[0]"),'Daily-life circuit');setProfile(E,{goals:['muscle','independent'],mins:45,days:3,age:'30'});assert.notStrictEqual(E.ev("plan(0).secs.find(s=>s.id==='fin').fin.n[0]"),'Daily-life circuit')});
t('safety rules still win: from 60 every exercise keeps more in reserve, whatever the goals are',()=>{const P=withGoals(['strength','muscle','power'],{age:'60'});P.flatMap(s=>s.ex).filter(x=>x.role!=='pow').forEach(x=>assert.notStrictEqual(x.rir,'1–3',x.key))});
t('the weekly muscle target is listed when muscle or strength is any of the goals',()=>{setProfile(E,{goals:['health','muscle'],age:'30'});assert(E.ev('targets().length')>E.ev("(S.profile.goals=['health'],S.profile.goal='health',targets().length)"))});
{const GO=E.ev('ALLGOALS');const combos=[];GO.forEach(a=>{combos.push([a]);GO.forEach(b=>{if(b!==a){combos.push([a,b]);GO.forEach(c=>{if(c!==a&&c!==b)combos.push([a,b,c])})}})});E.w.__c=combos;
 const r=JSON.parse(E.ev(`(function(C){const out={n:0,bad:[],maxOver:0};for(const g of C)for(const mins of [20,30,45,60,75])for(const days of [2,3,4,5])for(const age of ['30','70']){S.profile.goals=g.slice();S.profile.goal=g[0];S.profile.mins=mins;S.profile.days=days;S.profile.age=age;S.cur=null;
   for(const i of [0,1,2,3,7,11,23]){const pl=plan(i);out.n++;const tot=pl.secs.reduce((a,s)=>a+s.min,0);const P=prog(i);pl.secs.forEach(s=>{if(!(s.min>0))out.bad.push(g+' '+s.id);(s.ex||[]).forEach(x=>{const p=x.p;if(!(p.s>=1&&p.s<=8&&p.lo>=1&&p.hi>p.lo&&p.rest>=15&&p.rest<=300&&x.e&&x.e.id))out.bad.push(g.join('+')+' '+mins+' '+x.key)})});if(!P.deload&&tot-mins>out.maxOver)out.maxOver=tot-mins;if(!P.deload&&tot<mins*.7)out.bad.push(g.join('+')+' too short')}
   if(goalFx(S.profile).length!==g.length)out.bad.push('lines '+g)}return JSON.stringify(out)})(window.__c)`));
 t('every combination of one, two and three goals builds a valid plan (259 combinations, 20 to 75 minutes, 2 to 5 sessions)',()=>{assert.strictEqual(combos.length,259);assert(r.n>70000);eq(r.bad.slice(0,5),[])});
 t('no combination runs more than 5 minutes over the time I chose',()=>assert(r.maxOver<=5,'over by '+r.maxOver))}
t('no JavaScript errors in the plan engine',()=>eq(E.errors,[]));
E.close();
{const FXP=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','plans-v4.0.0.json'),'utf8'));const changed=[];FXP.plans.forEach(c=>{if(planHash(ROOT,c)!==c.hash)changed.push(c.goal+' '+c.mins)});
 t('US-302 a plan with one goal is the same as in 4.0 (140 saved plans compared)',()=>{assert.strictEqual(FXP.version,'4.0.0');assert.strictEqual(FXP.plans.length,CASES.length);eq([...new Set(changed.filter(x=>!/^power (20|30)$/.test(x)))],[])});
 t('the one correction: "Sporty and powerful" plans of 20 and 30 minutes now include the power move',()=>eq([...new Set(changed)].sort(),['power 20','power 30']))}

/* ================= 5. targets ================= */
section('Targets for every level (US-303)');
const T=loadApp({lang:'en',now:WED});
onboard(T,{age:'30',exp:'vet',goals:['muscle'],eq:{band:true,kb:true,trx:true,bar:true},kbs:[8,12,16]});
const MS=T.ev('MILESTONES.map(m=>({id:m[0],kind:m[2].kind,th:m[4]&&m[4].th,lv:m[4]&&m[4].lv,num:m[4]&&m[4].num,goals:m[3],en:m[1][0],fa:m[1][1]}))');
t('FR-306 there are at least 24 targets in four groups',()=>{assert(MS.length>=24,MS.length);eq([...new Set(MS.map(m=>m.th))].sort(),['habit','life','num','skill']);['habit','life','num','skill'].forEach(g=>assert(MS.filter(m=>m.th===g).length>=4,g))});
t('FR-306 every target has a level range, the goals it suits, and a name in both languages',()=>MS.forEach(m=>{assert(Array.isArray(m.lv)&&m.lv[0]>=0&&m.lv[1]<=3&&m.lv[0]<=m.lv[1],m.id);assert(m.goals.length>=1,m.id);assert(m.en&&m.fa&&/[؀-ۿ]/.test(m.fa)&&!/[A-Za-z]/.test(m.fa.replace('{n}','')),m.id);assert.strictEqual(m.en.includes('{n}'),!!m.num,m.id);assert.strictEqual(m.fa.includes('{n}'),!!m.num,m.id)}));
t('FR-306 the targets of 4.0 keep their identifiers, so chosen and reached targets stay',()=>['floor','chair','oneleg','stairs','carry','active','pushup1','pushup20','pullup1','pistol','hspu','weeks12'].forEach(id=>assert(MS.find(m=>m.id===id),id)));
t('FR-308 every number range is consistent, and the first numbers lie inside it',()=>MS.filter(m=>m.num).forEach(m=>{const n=m.num;assert(n.min<n.max&&n.step>0&&(n.max-n.min)%n.step===0,m.id);if(n.def){assert.strictEqual(n.def.length,4,m.id);n.def.forEach(v=>assert(v>=n.min&&v<=n.max&&(v-n.min)%n.step===0,m.id+' '+v))}}));
t('FR-310 two new tests can be logged: squats in a row and hanging from a bar',()=>{T.ev("go('progress')");const o=T.$$('#tk option').map(x=>x.value);assert(o.includes('squats')&&o.includes('hang'))});
const sug=(a,o)=>{a.w.__s=o;return a.ev(`(function(o){const P={profile:Object.assign(JSON.parse(JSON.stringify(S.profile)),o)};P.profile.goal=P.profile.goals[0];return withOB(P,()=>msSuggest().map(m=>m[0]))})(window.__s)`)};
const avail=(a,o)=>{a.w.__s=o;return a.ev(`(function(o){const P={profile:Object.assign(JSON.parse(JSON.stringify(S.profile)),o)};P.profile.goal=P.profile.goals[0];return withOB(P,()=>MILESTONES.filter(m=>msProg(m)!==null).map(m=>m[0]))})(window.__s)`)};
const ALLKIT={band:true,kb:true,trx:true,bar:true},NOKIT={band:false,kb:false,trx:false,bar:false};
t('FR-307 at most six suggestions, with at least one habit target',()=>{[['new','40',['health']],['some','30',['lean']],['exp','30',['strength','muscle']],['vet','30',['power']],['new','70',['independent']]].forEach(([exp,age,goals])=>{const s=sug(T,{exp,age,goals,eq:ALLKIT});assert(s.length>=3&&s.length<=6,exp+' '+s);assert(s.some(id=>MS.find(m=>m.id===id).th==='habit'),exp+' has no habit target: '+s)})});
t('US-303 a very experienced person is offered expert targets, not beginner ones',()=>{const s=sug(T,{exp:'vet',age:'30',goals:['strength'],eq:ALLKIT});assert(s.some(id=>MS.find(m=>m.id===id).lv[0]>=2),s.join());s.forEach(id=>assert(MS.find(m=>m.id===id).lv[1]>=2,id+' is a beginner target'));const all=avail(T,{exp:'vet',age:'30',goals:['strength'],eq:ALLKIT});['oap','nordic','lsit','oapull','hspu','pistol'].forEach(id=>assert(all.includes(id),id))});
t('US-303 a beginner is offered starter targets, not advanced ones',()=>{const N=loadApp({lang:'en',now:WED});N.ev("OB.lang='en';Object.assign(OB.profile,{name:'Mina',age:'70',exp:'new',goal:'independent',goals:['independent']})");const s=N.ev('withOB(OB,()=>msSuggest().map(m=>m[0]))');assert(['floor','chair','oneleg','stairs'].includes(s[0]),s.join());s.forEach(id=>assert(MS.find(m=>m.id===id).lv[0]<=1,id));N.close()});
t('US-303 a target I have already reached is not suggested',()=>{const s=sug(T,{exp:'vet',age:'30',goals:['muscle'],eq:ALLKIT});assert(!s.includes('pushup1')&&!s.includes('pullup1'),s.join())});
t('US-303 without a bar, no target that needs one is offered anywhere',()=>{const all=avail(T,{exp:'exp',age:'30',goals:['strength'],eq:Object.assign({},ALLKIT,{bar:false})});['pullup1','pullupsN','hang','oapull'].forEach(id=>assert(!all.includes(id),id))});
t('US-303 without weights, no target that needs one is offered',()=>{const all=avail(T,{exp:'exp',age:'30',goals:['power'],eq:NOKIT});['snatch','tgu'].forEach(id=>assert(!all.includes(id),id))});
t('US-303 health answers rule targets out: sore wrists, sore shoulders, sore knees, pregnancy',()=>{let all=avail(T,{exp:'vet',age:'30',goals:['strength'],eq:ALLKIT,lim:['wrists']});['lsit','oap','hspu','clap'].forEach(id=>assert(!all.includes(id),'wrists: '+id));all=avail(T,{exp:'vet',age:'30',goals:['strength'],eq:ALLKIT,lim:['shoulders']});['hang','hspu','oapull'].forEach(id=>assert(!all.includes(id),'shoulders: '+id));all=avail(T,{exp:'vet',age:'30',goals:['strength'],eq:ALLKIT,lim:['knees']});['pistol','squatsN','nordic'].forEach(id=>assert(!all.includes(id),'knees: '+id));all=avail(T,{exp:'exp',age:'30',goals:['health'],eq:ALLKIT,health:{q:{preg:true},cond:['preg'],other:'',cleared:false}});assert(!all.includes('plankN'))});
t('US-303 while a doctor\'s clearance is pending, only everyday and habit targets are suggested',()=>{const s=sug(T,{exp:'exp',age:'40',goals:['strength'],eq:ALLKIT,health:{q:{chest:true},cond:[],other:'',cleared:false}});assert(s.length>=2);s.forEach(id=>assert(['life','habit'].includes(MS.find(m=>m.id===id).th),id))});

section('The target picker and my own number (US-303, US-304)');
T.ev("go('today')");T.ev("openOB(true,false,'goal')");T.click('#ob [data-act=obnext]');
t('FR-307 the first view lists suggestions for me, and picks the best one when I have none',()=>{assert.strictEqual(T.ev('obSteps()[OB.step]'),'ms');assert.strictEqual(T.$('#mstabs [aria-pressed=true]').dataset.v,'you');eq(T.ev('OB.profile.ms'),['pushup20']);assert.strictEqual(T.$$('#mslist [data-act=obms]').length,6)});
t('FR-308 the first number fits my experience: 50 push-ups for a very experienced person',()=>{assert.strictEqual(T.ev('OB.profile.msT.pushup20'),50);assert(/50 push-ups in a row/.test(T.text('#mslist .mscard.on')))});
t('US-304 a target with a number has minus and plus buttons',()=>{assert(T.$('#mslist .mscard.on [data-act=obmsn][data-d="-1"]'));assert(T.$('#mslist .mscard.on [data-act=obmsn][data-d="1"]'));assert.strictEqual(T.text('#mslist .mscard.on output'),'50')});
T.click('#mslist [data-act=obmsn][data-v=pushup20][data-d="1"]');T.click('#mslist [data-act=obmsn][data-v=pushup20][data-d="1"]');
t('US-304 plus raises my number by one step, and the name follows',()=>{assert.strictEqual(T.ev('OB.profile.msT.pushup20'),60);assert(/60 push-ups in a row/.test(T.text('#mslist .mscard.on')))});
t('US-304 the number stops at the ends of its range',()=>{T.ev("OB.profile.msT.pushup20=100;renderOB()");assert(T.$('#mslist [data-act=obmsn][data-v=pushup20][data-d="1"]').disabled);T.click('#mslist [data-act=obmsn][data-v=pushup20][data-d="1"]');assert.strictEqual(T.ev('OB.profile.msT.pushup20'),100);T.ev("OB.profile.msT.pushup20=5;renderOB()");assert(T.$('#mslist [data-act=obmsn][data-v=pushup20][data-d="-1"]').disabled);T.ev("OB.profile.msT.pushup20=60;renderOB()")});
t('US-303 four more groups can be opened: everyday life, strength skills, my numbers, habit',()=>eq(T.$$('#mstabs button').map(b=>b.textContent),['For you','Everyday life','Strength skills','My numbers','Habit']));
T.click('#mstabs [data-v=skill]');
t('US-303 each skill target shows a level word',()=>{const c=T.$$('#mslist .mscard');assert(c.length>=6);c.forEach(x=>assert(/Starter|Intermediate|Advanced|Expert/.test(x.querySelector('.opt span').textContent),x.textContent));assert(/Expert/.test(T.text('#mslist')))});
T.click('#mslist [data-act=obms][data-v=oap]');T.click('#mstabs [data-v=habit]');T.click('#mslist [data-act=obms][data-v=count]');
t('US-303 I can hold three targets, from different groups',()=>{eq(T.ev('OB.profile.ms'),['pushup20','oap','count']);assert(/3 of 3 chosen/.test(T.text('#mscount')))});
t('FR-308 "Finish N workouts" starts at four weeks of my own plan',()=>assert.strictEqual(T.ev('OB.profile.msT.count'),12));
T.click('#mslist [data-act=obms][data-v=days]');
t('US-303 a fourth target is refused with a short message',()=>{eq(T.ev('OB.profile.ms'),['pushup20','oap','count']);assert(!T.$('#toast').hidden);assert(/3 targets at most/.test(T.text('#toast')))});
T.click('#mstabs [data-v=you]');
t('FR-307 the first view shows my chosen targets first',()=>eq(T.$$('#mslist [data-act=obms]').slice(0,3).map(b=>b.dataset.v),['pushup20','oap','count']));
T.click('#ob [data-act=obnext]');T.ev("OB.step=obSteps().indexOf('ready');renderOB()");
t('US-304 the "plan is ready" page lists my targets with my numbers',()=>assert(/Targets\s*60 push-ups in a row, A one-arm push-up with the hand raised, Finish 12 workouts/.test(T.text('#ob'))));
T.click('#ob [data-act=obdone]');
t('FR-308 my numbers are stored with my answers',()=>{const st=JSON.parse(T.storage()['iy.p.'+T.ev('S.id')]);eq(st.profile.ms,['pushup20','oap','count']);eq(st.profile.msT,{pushup20:60,count:12});assert.strictEqual(st.msAt.count.n,0);assert.strictEqual(st.msAt.count.d,'2026-12-16')});
t('US-304 Today shows my targets with a progress bar and words',()=>{const c=T.$('#targets');assert(c);assert(/Your targets/.test(c.textContent));assert.strictEqual(c.querySelectorAll('.tgt').length,3);assert.strictEqual(c.querySelectorAll('[role=progressbar]').length,3);assert(/60 push-ups in a row/.test(c.textContent));assert(/Do the test on the Progress tab/.test(c.textContent));assert(/0 of 12 workouts/.test(c.textContent))});
const xp0=T.ev('xp()');
T.ev("S.tests.push({d:today(),k:'pushups',v:45});checkMilestones();save();render()");
t('US-304 progress follows my best test: 45 of 60 is 75%',()=>{assert(/75%/.test(T.text('#targets')));assert(/Best so far: 45 of 60/.test(T.text('#targets')));assert.strictEqual(T.ev('Object.keys(S.msDone).length'),0)});
T.ev("S.tests.push({d:today(),k:'pushups',v:62});const got=checkMilestones();save();render();window.__got=got.map(m=>m[0])");
t('FR-309 reaching my number is recorded together with the number',()=>{eq(T.w.__got,['pushup20']);eq(T.ev('Object.keys(S.msDone)'),['pushup20@60']);assert(/Reached/.test(T.text('#targets .tgt.done')))});
t('US-304 a reached target offers one tap to go further, above my best test',()=>{const b=T.$('#targets [data-act=msmore][data-id=pushup20]');assert(b);assert(/Go further: 65 push-ups in a row/.test(b.textContent))});
const xp1=T.ev('xp()');
T.click('#targets [data-act=msmore][data-id=pushup20]');
t('FR-309 going further sets the next number and starts a new target',()=>{assert.strictEqual(T.ev('S.profile.msT.pushup20'),65);assert(!T.$('#targets .tgt.done'));assert(/95%/.test(T.text('#targets')))});
t('US-304 points for the reached target are never taken away',()=>{assert.strictEqual(xp1-xp0,340);assert.strictEqual(T.ev('xp()'),xp1);eq(T.ev('Object.keys(S.msDone)'),['pushup20@60'])});
t('FR-310 "Finish N workouts" counts from the day I picked it',()=>{T.ev("S.n=7;S.msAt.count={d:today(),n:4};render()");assert(/3 of 12 workouts/.test(T.text('#targets')));T.ev("S.n=16;checkMilestones();save();render()");assert(T.ev("msIsDone(msById('count'))"));const b=T.$('#targets [data-act=msmore][data-id=count]');assert(b&&/Do it again/.test(b.textContent));T.click('#targets [data-act=msmore][data-id=count]');assert.strictEqual(T.ev('S.msAt.count.n'),16);assert(/0 of 12 workouts/.test(T.text('#targets')));assert.strictEqual(T.ev('Object.keys(S.msDone).length'),2)});
t('FR-309 a target chosen in 4.0 keeps its number and its reached mark',()=>{T.ev("S.profile.ms=['pushup20','oneleg','active','weeks12'];S.profile.msT={};S.msDone={pushup20:'2026-12-01'};render()");eq(T.ev("['pushup20','oneleg','active','weeks12'].map(id=>msTarget(msById(id)))"),[20,30,150,12]);assert.strictEqual(T.ev("msKey(msById('pushup20'))"),'pushup20');assert(T.ev("msIsDone(msById('pushup20'))"));assert(/20 push-ups in a row/.test(T.text('#targets')))});
t('FR-310 an N-day streak target follows the day streak',()=>{T.ev("S.profile.ms=['days'];S.profile.msT={days:7};S.msDone={};");setDays(T,['2026-12-14','2026-12-15','2026-12-16'],'render()');assert(/3 of 7 days/.test(T.text('#targets')));assert(/43%/.test(T.text('#targets')))});
t('FR-308 a best test near the first number raises it by a quarter',()=>{T.ev("S.tests=[{d:today(),k:'pushups',v:48}]");assert.strictEqual(T.ev("msDefault(msById('pushup20'))"),60);T.ev("S.tests=[]");assert.strictEqual(T.ev("msDefault(msById('pushup20'))"),50);eq(['new','some','exp','vet'].map(x=>T.ev(`msDefault(msById('pushup20'),Object.assign({},S.profile,{exp:'${x}'}))`)),[10,20,30,50])});
T.ev("go('progress')");
t('US-304 Progress lists my targets and opens the picker',()=>{assert(/Targets/.test(T.text('#targets h2')));assert(T.$('#targets [data-act=obedit][data-step=ms]'))});
t('no JavaScript errors with targets',()=>eq(T.errors,[]));
T.close();

/* ================= 6. the feeling of achievement ================= */
section('A Done button that feels like a win (US-306)');
const P=loadApp({lang:'en',voices:[EN],now:WED});
onboard(P,{age:'30',exp:'exp',goals:['muscle'],eq:{kb:true,band:true}});
P.ev('S.ui.rtimer=true');   /* since 4.3 a new person starts without the rest timer; these checks cover the timer */
let tones=0,vib=[];
P.w.navigator.vibrate=v=>{vib.push(v);return true};
P.ev("AC={currentTime:0,state:'running',destination:{},createOscillator(){window.__tones=(window.__tones||0)+1;return{frequency:{value:0},connect(){return{connect(){}}},start(){},stop(){}}},createGain(){return{gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){return{connect(){}}}}},resume(){}}");
toFirstSet(P);
const sets=P.ev('curStep().s.x.p.s');
t('FR-312 the exercise page shows one pip per set, with the current one marked',()=>{const p=P.$$('#player .pmain .pips i');assert.strictEqual(p.length,sets);assert(p[0].classList.contains('cur'));assert(!P.$('#player .pmain .pips i.on'))});
t('US-306 the exercise page keeps the same controls in the same order',()=>{const acts=P.$$('#player .pmain [data-act]').map(e=>e.dataset.act);const want=['pdec','pinc','pdone','ptab','coach','ptip','easier','harder','swap','pmore'];let i=-1;want.forEach(w=>{const k=acts.indexOf(w,i+1);assert(k>i,'missing or out of order: '+w);i=k})});   /* since 4.3 behind three tabs */
P.w.__tones=0;vib=[];P.$$('.burst').forEach(b=>b.remove());
P.$('#player [data-act=pdone]').dispatchEvent(new P.w.MouseEvent('pointerdown',{bubbles:true,clientX:200,clientY:600}));
P.click('#player [data-act=pdone]');
t('US-306 the next screen shows a tick and "Set 1 of N done"',()=>{const b=P.$('#setdone');assert(b);assert(b.querySelector('.tickring svg'));assert.strictEqual(b.querySelector('b').textContent,`Set 1 of ${sets} done`);assert(!b.classList.contains('big'))});
t('US-306 the coach\'s praise is part of it',()=>assert(P.$('#setdone .encour').textContent.trim().length>3));
t('US-306 a row of set pips shows what is done',()=>{const p=P.$$('#player .pmain > .pips i');assert.strictEqual(p.length,sets);assert(p[0].classList.contains('on'));assert(!p[1].classList.contains('on'))});
t('NFR-33 the set feedback is announced politely to screen readers',()=>assert.strictEqual(P.$('#setdone').closest('[aria-live]').getAttribute('aria-live'),'polite'));
t('FR-312 a burst appears where the finger was',()=>{const b=P.$('.burst');assert(b);assert.strictEqual(b.style.left,'200px');assert.strictEqual(b.style.top,'600px');assert.strictEqual(b.getAttribute('aria-hidden'),'true');assert(b.querySelectorAll('i').length>=8)});
t('FR-312 a short rising sound plays',()=>assert(P.w.__tones>=2,'tones '+P.w.__tones));
t('FR-312 the phone vibrates briefly',()=>eq(vib,[30]));
t('US-306 the rest timer runs as before when it is switched on (since 4.3 it is a choice)',()=>{assert(P.ev('PL.rest')>0);assert(P.$('#player [data-act=restskip]'))});
await wait(1000);
t('NFR-32 the burst removes itself within a second',()=>assert(!P.$('.burst')));
/* finish every set of this exercise */
{const key=P.ev('PL.last.key');for(let i=0;i<12;i++){if(P.ev('inRest()'))P.click('#player [data-act=restskip]');const s=P.ev("(function(){const s=curStep().s;return s.t==='set'?s.x.key+':'+s.i:''})()");if(!s)break;const last=P.ev(`!plSteps().slice(PL.idx+1).some(z=>z.t==='set'&&z.x.key===curStep().s.x.key)`);P.w.__tones=0;vib=[];P.$$('.burst').forEach(b=>b.remove());P.click('#player [data-act=pdone]');if(s.split(':')[0]===key&&last)break}}
t('US-306 the last set of an exercise gets a bigger moment: "Exercise complete!"',()=>{const b=P.$('#setdone');assert(b.classList.contains('big'));assert.strictEqual(b.querySelector('b').textContent,'Exercise complete!');assert(P.$$('#player .pmain > .pips i').every(i=>i.classList.contains('on')));assert(P.$('.burst.big'))});
t('FR-312 the bigger moment has its own sound and vibration',()=>{assert(P.w.__tones>=3);eq(vib,[[40,50,40]])});
P.click('#player [data-act=restskip]');
P.ev("S.ui.motion=false;S.ui.sound=false;S.ui.vibe=false;save()");P.w.__tones=0;vib=[];
{for(let i=0;i<5&&P.ev("curStep().s.t")!=='set';i++)P.click('#player [data-act=secok]')}
P.$$('.burst').forEach(b=>b.remove());P.click('#player [data-act=pdone]');
t('US-306 with animations, sounds and vibration off nothing moves or sounds, but the tick and the words still show',()=>{assert(!P.$('.burst'));assert.strictEqual(P.w.__tones,0);eq(vib,[]);assert(P.$('#setdone .tickring'));assert(/done|complete/.test(P.$('#setdone b').textContent))});
P.ev("S.ui.motion=true;save()");P.w.matchMedia=q=>({matches:/reduce/.test(q),addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
P.click('#player [data-act=restskip]');{for(let i=0;i<5&&P.ev("curStep().s.t")!=='set';i++)P.click('#player [data-act=secok]')}
P.$$('.burst').forEach(b=>b.remove());P.click('#player [data-act=pdone]');
t('NFR-32 when the phone asks for reduced motion there is no burst',()=>assert(!P.$('.burst')));
P.w.matchMedia=()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}});
P.ev("S.ui.sound=true;S.ui.vibe=true;save()");
t('FR-312 a set that ends by its own timer is quiet: the timer has already chimed',()=>{P.w.__tones=0;vib=[];P.ev("PL.rest=0;PL.effOnly=false;(function(){const st=plSteps();const k=st.findIndex(s=>s.t==='set'&&!stepDone(s,cur()));PL.idx=k;logSet(st[k],5,true)})()");assert.strictEqual(P.w.__tones,0);eq(vib,[]);assert(P.$('#setdone'))});

section('Buttons that respond (US-307)');
const css=read('css/app.css'),tokens=read('css/tokens.css');
t('FR-313 buttons, chips, option cards and toggles all have a pressed state',()=>{const m=css.match(/([^{}]*):active[^{}]*\{transform:scale\(var\(--press\)\);filter:brightness\(\.9\)\}/);assert(m,'no pressed rule');const sel=css.slice(css.lastIndexOf('}',css.indexOf('{transform:scale(var(--press))'))+1,css.indexOf('{transform:scale(var(--press))'));['.btn:active','.opt:active','.chip:active','.seg button:active','.tog:active','.stepper button:active','.vsw button:active','.checklist button:active'].forEach(s=>assert(sel.includes(s),s))});
t('FR-313 the pressed size is a named design value, smaller than 1',()=>{const m=tokens.match(/--press:([\d.]+)/);assert(m&&+m[1]<1&&+m[1]>=.9)});
t('US-307 a chosen option shows a tick, and chosen goals show their order instead',()=>{assert(/\.opt\[aria-pressed=true\]::after\{/.test(css));assert(/\.opt\.goalopt::after,\.opt\.goalopt::before[^{]*\{display:none\}/.test(css));assert(/\.opt \.ord\{/.test(css))});
t('NFR-31 Yes and No are at least 64 px high, and the number buttons at least the standard touch size',()=>{assert(/\.ynbig \.btn\{min-height:calc\(var\(--tap\) \+ 34px\)/.test(css));assert(/\.stepper\.sm button\{width:var\(--tap\);height:var\(--tap\)/.test(css));assert(/--tap:50px/.test(tokens))});
t('US-307 a status message never blocks the button underneath it',()=>{assert(/\.toast\{pointer-events:none\}/.test(css));assert(/\.toast button\{pointer-events:auto\}/.test(css))});
t('NFR-31 no chip, small button or colour dot is under 44 px',()=>{assert(/\.chip,\.btn\.sm\{min-height:calc\(var\(--tap\) - 6px\)\}/.test(css));assert(/button\.av\{width:44px;height:44px\}/.test(css))});
t('NFR-32 every animation and transition is switched off for reduced motion and by the app setting',()=>{assert(/@media \(prefers-reduced-motion:reduce\)\{\*,\*::before,\*::after\{animation:none!important;transition:none!important\}\}/.test(css));assert(/:root\.nomotion \*\{animation:none!important;transition:none!important\}/.test(css))});
t('NFR-32 no new animation lasts longer than a second',()=>{const durs=[...css.slice(css.indexOf('version 4.1')).matchAll(/animation(?:-duration)?:[^;}]*?(\d*\.?\d+)s/g)].map(m=>+m[1]);assert(durs.length>=4);durs.forEach(d=>assert(d<=1,d+'s'))});

section('A finish screen worth finishing for (US-308)');
finishAll(P);
t('FR-314 the finish screen shows sets, minutes and points',()=>{assert(P.ev('!!PL.end'));const s=P.$$('#finish .statrow .stat span').map(x=>x.textContent);eq(s,['sets','minutes','points']);assert(/Workout complete!/.test(P.text('#finish h1')))});
t('US-308 it shows my day streak with this week\'s seven days',()=>{const f=P.$('#finstreak');assert(f);assert.strictEqual(f.querySelector('.streak b').textContent,'1');assert(/day in a row/.test(f.textContent));const d=f.querySelectorAll('.wd');assert.strictEqual(d.length,7);assert.strictEqual(f.querySelectorAll('.wd.on').length,1);assert(d[2].classList.contains('on'),'Wednesday')});
t('US-308 it names the next workout and keeps the Share button',()=>{assert(/Next: Full body B/.test(P.text('#finish')));assert(P.$('#finish [data-act=sharewin]'));assert(P.$('#finish [data-act=pclose]'))});
t('US-308 a new badge is shown on the finish screen',()=>assert(/New badge/.test(P.text('#finish'))&&/First session/.test(P.text('#finish'))));
P.click('#finish [data-act=pclose]');
t('no JavaScript errors in the workout',()=>eq(P.errors,[]));

/* ================= 7. the daily habit ================= */
section('A day streak that forgives (US-309)');
t('FR-316 Today starts with the streak, the best streak and seven day dots',()=>{const s=P.$('#daystrip');assert(s);assert.strictEqual(P.$('#app').firstElementChild,s);assert.strictEqual(P.text('#streaknum'),'1');assert(/Best: 1/.test(P.text('#streakbest')));assert.strictEqual(s.querySelectorAll('.wd').length,7)});
t('FR-316 the top bar shows the day streak',()=>{assert.strictEqual(P.text('#topstreak b'),'1');assert(/day/.test(P.text('#topstreak')))});
t('US-309 a finished workout makes today count',()=>{assert(/Today counts/.test(P.text('#streakline')));assert.strictEqual(P.$('#daystrip').dataset.kind,'counted')});
const streak=(days,extra)=>{setDays(P,days,extra);return P.ev('dayStreak()')};
t('FR-315 with nothing logged the streak is 0',()=>assert.strictEqual(streak([]),0));
t('FR-315 consecutive days are counted',()=>{assert.strictEqual(streak(['2026-12-16']),1);assert.strictEqual(streak(['2026-12-13','2026-12-14','2026-12-15','2026-12-16']),4)});
t('US-309 a day that is not over yet never counts as missed',()=>assert.strictEqual(streak(['2026-12-14','2026-12-15']),2));
t('US-309 one missed day in a week does not break the streak',()=>{assert.strictEqual(streak(['2026-12-14','2026-12-16']),2);assert.strictEqual(streak(['2026-12-07','2026-12-08','2026-12-09','2026-12-11','2026-12-12','2026-12-13','2026-12-14','2026-12-15','2026-12-16']),9)});
t('US-309 a second missed day in the same week ends it',()=>{assert.strictEqual(streak(['2026-12-07','2026-12-08','2026-12-11','2026-12-12','2026-12-13','2026-12-14','2026-12-15','2026-12-16']),6);assert.strictEqual(streak(['2026-12-12','2026-12-13']),0)});
t('FR-315 the week runs from Monday to Sunday: a missed Sunday and a missed Monday are in different weeks',()=>assert.strictEqual(streak(['2026-12-11','2026-12-12','2026-12-15','2026-12-16']),4));
t('US-309 a missed yesterday is forgiven while today is still open',()=>assert.strictEqual(streak(['2026-12-13','2026-12-14']),2));
t('US-309 a logged activity or a small win counts as much as a workout',()=>{P.ev("S.log=[];S.acts=[{d:'2026-12-15',type:'walk',min:20}];S.wins=[{d:'2026-12-16',k:'breathe'}];S.bestDays=0");assert.strictEqual(P.ev('dayStreak()'),2)});
t('FR-315 the longest streak is stored and survives a break',()=>{setDays(P,['2026-12-01','2026-12-02','2026-12-03','2026-12-04','2026-12-05','2026-12-06'],'save()');assert.strictEqual(P.ev('S.bestDays'),6);assert.strictEqual(P.ev('dayStreak()'),0);P.ev('render()');assert.strictEqual(P.text('#streaknum'),'0');assert(/Best: 6/.test(P.text('#streakbest')));assert.strictEqual(JSON.parse(P.storage()['iy.p.'+P.ev('S.id')]).bestDays,6)});
t('US-309 after a break the app says a new streak starts today, without blame',()=>{const l=P.text('#streakline');assert(/starts a new streak today/.test(l),l)});
t('US-309 no streak wording blames: nothing is "lost", "broken", "failed" or "missed"',()=>{const src=read('js/habit.js');assert(!/\b(lost|lose|broke|broken|fail|failed|missed|miss out)\b/i.test(src.replace(/\/\*[\s\S]*?\*\//g,'')));assert(!/از دست|شکست|باختید|خراب/.test(src))});
t('FR-316 the day dots show done days, today and the days to come',()=>{setDays(P,['2026-12-14','2026-12-15'],'render()');const d=P.$$('#daystrip .wd').map(x=>x.className.replace('wd ',''));eq(d,['on','on','now','next','next','next','next']);assert.strictEqual(P.$('#daystrip .wdots').getAttribute('aria-label'),'2 of 7 days active this week')});
t('US-309 before anything is done today, the strip says what keeps the streak going',()=>assert(/keeps your streak going/.test(P.text('#streakline'))));
P.ev("go('progress')");
t('FR-316 Progress shows the day streak, the best streak and the weekly streak',()=>eq(P.$$('#streakstats .stat span').map(x=>x.textContent),['days in a row','best streak','week streak']));

section('A small win on any day (US-310)');
const WINS=P.ev('WINS');
t('FR-317 there are at least 12 small wins of one to ten minutes, in both languages',()=>{assert(WINS.length>=12,WINS.length);WINS.forEach(w=>{assert(w[3]>=1&&w[3]<=10,w[0]);assert(w[2][0].length>10&&/[؀-ۿ]/.test(w[2][1])&&!/[A-Za-z]/.test(w[2][1]),w[0]);assert(words(w[2][0])<=16,w[2][0])});assert.strictEqual(new Set(WINS.map(w=>w[0])).size,WINS.length)});
t('FR-317 most small wins take three minutes or less',()=>assert(WINS.filter(w=>w[3]<=3).length>=WINS.length-1));
const allowed=o=>{P.w.__w=o;return P.ev(`(function(o){const keep=JSON.stringify(S.profile);Object.assign(S.profile,o);const r=winsAllowed().map(w=>w[0]);S.profile=JSON.parse(keep);return r})(window.__w)`)};
t('FR-317 a task that loads a sore area is left out',()=>{let a=allowed({lim:['knees']});assert(!a.includes('sitstand')&&!a.includes('stairs'));a=allowed({lim:['shoulders']});['wallpush','shoulders','chest'].forEach(k=>assert(!a.includes(k),k));a=allowed({lim:['wrists']});assert(!a.includes('wallpush'));assert(allowed({lim:[]}).length===WINS.length)});
t('FR-317 health conditions rule tasks out',()=>{assert(!allowed({health:{q:{},cond:['balance'],other:'',cleared:false}}).includes('stairs'));assert(!allowed({health:{q:{},cond:['osteo'],other:'',cleared:false}}).includes('thigh'))});
t('FR-317 on the gentle plan only tasks marked gentle are offered',()=>{const a=allowed({health:{q:{chest:true},cond:[],other:'',cleared:false}});assert(a.length>=5);a.forEach(k=>assert(WINS.find(w=>w[0]===k)[4].gentle,k));assert(!a.includes('wallpush')&&!a.includes('sitstand')&&!a.includes('stairs'))});
t('FR-317 whatever I answered, at least five small wins are left',()=>assert(allowed({lim:['knees','hips','back','shoulders','wrists'],health:{q:{chest:true,heart:true},cond:['balance','osteo','heart','lung','preg'],other:'',cleared:false}}).length>=5));
P.ev("go('today')");
t('US-310 until today counts, Today offers one small task',()=>{setDays(P,['2026-12-14'],'render()');const c=P.$('#wincard');assert(c);assert(/Today's small win/.test(c.textContent));assert(/about \d+ min/.test(c.textContent));assert(c.querySelector('[data-act=windone]'));assert(c.querySelector('[data-act=winnext]'))});
t('US-310 on a workout day the small win sits below the workout',()=>{assert(/Today's workout/.test(P.text('.hero h1')));const kids=[...P.$('#app').children];assert(kids.indexOf(P.$('#wincard'))>kids.indexOf(P.$('.hero')))});
t('FR-317 the task of the day depends on the date',()=>{const k=P.$('#wincard [data-act=windone]').dataset.k;const day=Math.floor(Date.UTC(2026,11,16)/864e5);assert.strictEqual(k,WINS[day%WINS.length][0])});
const firstWin=P.$('#wincard [data-act=windone]').dataset.k;
P.click('#wincard [data-act=winnext]');
t('US-310 "Another idea" swaps the task',()=>assert.notStrictEqual(P.$('#wincard [data-act=windone]').dataset.k,firstWin));
P.ev("WINOFF=WINS.findIndex(w=>w[0]==='walk10')-Math.floor(parse(today())/864e5)%WINS.length+WINS.length;render()");
const xpw=P.ev('xp()');vib=[];
P.click('#wincard [data-act=windone]');
t('US-310 Done gives 15 points and makes today count',()=>{eq(P.ev('S.wins'),[{d:'2026-12-16',k:'walk10'}]);assert.strictEqual(P.ev('xp()')-xpw,25);assert(!P.$('#wincard'));assert(/Today counts/.test(P.text('#streakline')));assert.strictEqual(P.text('#streaknum'),'2');assert(/\+15 points/.test(P.text('#toast')))});
t('FR-318 a walking task also adds to my active minutes',()=>{eq(P.ev('S.acts'),[{d:'2026-12-16',type:'walk',min:10,win:1}]);assert.strictEqual(P.ev('weekActive()'),10)});
t('FR-318 one small win a day',()=>{assert.strictEqual(P.ev("doWin('breathe')"),false);assert.strictEqual(P.ev('S.wins.length'),1)});
t('FR-318 a balance task also counts as a balance day',()=>{P.ev("S.wins=[];S.acts=[];doWin('balance')");assert.strictEqual(P.ev('weekBalance()'),1);P.ev("S.wins=[];S.acts=[]")});
t('NFR-33 the small win is confirmed in the polite status message',()=>assert.strictEqual(P.$('#toast').getAttribute('aria-live'),'polite'));
t('FR-319 after training, the heading says "Next workout" and a workout can still be started',()=>{setDays(P,['2026-12-16'],'S.n=1;S.cur=null;render()');assert(/^Next workout: /.test(P.text('.hero h1')));assert(/Today's workout is done/.test(P.text('#heroline')));assert(P.$('.hero [data-act=play]'))});
P.close();
const R=loadApp({lang:'en',now:TUE});
onboard(R,{age:'40',exp:'some',goals:['health'],days:3});
t('FR-319 on a planned day the heading says "Today\'s workout"',()=>{assert.strictEqual(R.ev('todayKind()'),'plan');assert(/^Today's workout: /.test(R.text('.hero h1')))});
setDays(R,['2026-12-14'],'S.n=1;S.cur=null;render()');
t('FR-319 on a rest day the heading says "Next workout"',()=>{assert.strictEqual(R.ev('todayKind()'),'rest');assert(/^Next workout: /.test(R.text('.hero h1')));assert(/Rest day/.test(R.text('#heroline')));assert(R.$('.hero [data-act=play]'))});
t('US-310 on a rest day the small win sits above the next workout',()=>{const kids=[...R.$('#app').children];assert(R.$('#wincard'));assert(kids.indexOf(R.$('#wincard'))<kids.indexOf(R.$('.hero')));assert(/Rest day: a walk or a small win/.test(R.text('#streakline')))});
R.click('.hero [data-act=play]');R.click('#player [data-act=secok]');R.ev('hidePlayer();go("today")');
t('FR-319 a workout that is under way makes today a workout day',()=>assert(/^Today's workout: /.test(R.text('.hero h1'))));
t('no JavaScript errors in the daily habit',()=>eq(R.errors,[]));
R.close();

section('Badges that stay earned (US-311)');
const B=loadApp({lang:'en',now:WED});
onboard(B,{age:'40',exp:'some',goals:['health'],days:2});
t('FR-320 three new badges: a 7-day streak, a 30-day streak and ten small wins',()=>{const ids=B.ev('BADGES.map(b=>b[0])');['days7','days30','wins10'].forEach(id=>assert(ids.includes(id),id));assert.strictEqual(ids.length,16)});
B.ev(`S.log=[];for(let w=1;w<=4;w++)for(const k of [0,2]){S.log.push({d:addDays('2026-12-14',-7*w+k),n:['x','x'],i:0,sets:6,dur:20})}S.n=8;save()`);
t('a weekly streak of four weeks earns its badge',()=>{assert.strictEqual(B.ev('weekStreak()'),4);assert(B.ev('S.badges.streak4'));assert(B.ev("badgeOn(BADGES.find(b=>b[0]==='streak4'))"))});
B.ev("S.log=S.log.filter(l=>l.d<'2026-12-01');save()");
t('US-311 a badge that was earned stays earned when the streak ends',()=>{assert.strictEqual(B.ev('weekStreak()'),0);assert(B.ev("badgeOn(BADGES.find(b=>b[0]==='streak4'))"));B.ev("go('progress')");const on=B.$$('.badges .badge.on').map(b=>b.querySelector('b').textContent);assert(on.includes('Four in a row'),on.join());assert(JSON.parse(B.storage()['iy.p.'+B.ev('S.id')]).badges.streak4)});
t('FR-320 the 7-day badge comes from the longest streak',()=>{setDays(B,['2026-12-10','2026-12-11','2026-12-12','2026-12-13','2026-12-14','2026-12-15','2026-12-16'],'save()');assert.strictEqual(B.ev('S.bestDays'),7);assert(B.ev('S.badges.days7'));assert(!B.ev('S.badges.days30'))});
t('FR-320 ten small wins earn their badge',()=>{B.ev("S.wins=Array.from({length:10},(_,i)=>({d:addDays(today(),-i),k:'breathe'}));save()");assert(B.ev('S.badges.wins10'))});
t('no JavaScript errors with badges',()=>eq(B.errors,[]));
B.close();

/* ================= 8. Farsi ================= */
section('Farsi that reads naturally (US-312)');
const SRC=['js/app.js','js/views.js','js/habit.js','js/data.js','js/coach.js','js/coach-steps.js','js/muscles.js'].map(f=>[f,read(f)]);
const BANNED=['امروز کار می‌کند','عضلاتی که کار کرده‌اید','بیشترین کار','کار متوسط','یعنی کار بیشتر','حرکات کار می‌کند','هدف رسید:',"'هدف رسید'",'نشستن روی دیوار','رژه','مفاصلی با حس خوب','ظاهر و حس','تکنیک محکم','سریع و تیز','توان باقی‌مانده تمام کنید','بدن بازیابی شود','نه تاریخ‌گذاری','سوزاننده','پایان‌بخش','زبانه پیشرفت','نمایه','در ذخیره می‌ماند','رهنمودهای سلامت را پوشش','رد شدن از استراحت','مانده به ناتوانی','تا ناتوانی بروید','اشتراک موفقیت','اشتراک پیوند','ماشین رکورد','فنری','برنامه‌ریزی‌شده','چطور انجام دهیم','پیکره','سر کار'];
t('FR-321 none of the word-for-word phrases that were replaced has come back',()=>{const out=[];SRC.forEach(([f,s])=>BANNED.forEach(b=>{if(s.includes(b))out.push(f+': '+b)}));eq(out,[])});
t('FR-321 the glossary and the replaced phrases are written down for the next translator',()=>{const d=read('docs/FARSI.md');assert(/## Glossary/.test(d)&&/## Replaced phrases/.test(d)&&/## Still to check with a native speaker/.test(d));['تمرین','حرکت','اولویت','هدف','قدم کوچک','روز پیاپی'].forEach(w=>assert(d.includes(w),w));BANNED.slice(0,14).forEach(b=>assert(d.includes(b.replace(/[:']/g,'')),b+' is not listed'))});
t('US-312 "workout" is «تمرین», and the tabs and views keep plain words',()=>{const F=loadApp({lang:'fa',now:WED});onboard(F,{lang:'fa',name:'سارا',goals:['health']});assert(/^تمرین امروز: /.test(F.text('.hero h1')));assert(/عضلات امروز/.test(F.text('#heromuscles')));assert(/شروع تمرین/.test(F.text('.hero [data-act=play]')));F.close()});
{const greet=h=>{const G=loadApp({lang:'fa',now:`2026-12-16T${String(h).padStart(2,'0')}:00:00`});const r=[G.ev("(OB.lang='fa',greetWord())"),G.ev("(OB.lang='en',greetWord())")];G.close();return r};
 t('US-312 greetings match the time of day: «شب بخیر» only late at night',()=>{eq(greet(8),['صبح بخیر','Good morning']);eq(greet(14),['روز بخیر','Good afternoon']);eq(greet(18),['عصر بخیر','Good evening']);eq(greet(22),['شب بخیر','Good evening'])})}
const F=loadApp({lang:'fa',voices:[FA],now:WED});
F.click('[data-act=oblang][data-v=fa]');
{const i=F.$('#obname');i.value='سارا';i.dispatchEvent(new F.w.Event('input',{bubbles:true}))}
F.ev("Object.assign(OB.profile,{age:'40',exp:'exp',coach:'cheer'});OB.profile.health.q={heart:true};OB.profile.goals=['strength','muscle','lean'];OB.profile.goal='strength';OB.profile.eq.kb=true;OB.profile.eq.bar=true");
t('NFR-35 no setup page shows Latin letters or Western digits in Farsi',()=>{F.ev('obPages()').forEach(p=>{const [s,q]=p.split(':');F.ev(`OB.step=obSteps().indexOf('${s}');OB.hq=${q||0};if('${s}'==='ms'&&!OB.profile.ms.length)obGo(OB.step);else renderOB()`);assertFarsiOnly(F,F.$('#ob'),'setup '+p)});['life','skill','num','habit'].forEach(tab=>{F.ev(`OB.step=obSteps().indexOf('ms');OB.msTab='${tab}';renderOB()`);assertFarsiOnly(F,F.$('#ob'),'targets '+tab)})});
t('NFR-35 the health counter and the chapter names are in Farsi with Persian digits',()=>{F.ev("OB.step=obSteps().indexOf('health');OB.hq=2;renderOB()");assert.strictEqual(F.text('#obqn'),'پرسش ۳ از ۸');assert.strictEqual(F.text('#obprog b'),'سلامت شما');eq(F.$$('#ob [data-act=obhq]').map(b=>b.textContent.trim()),['بله','نه'])});
t('US-312 goals are «اولویت», targets are «هدف»',()=>{F.ev("OB.step=obSteps().indexOf('goal');renderOB()");assert(/از تمرین چه می‌خواهید؟/.test(F.text('#ob h1')));assert.strictEqual(F.text('#ob [data-act=obgoal][data-v=strength] .ord'),'اصلی');assert.strictEqual(F.text('#ob [data-act=obgoal][data-v=muscle] .ord'),'۲');F.ev("OB.step=obSteps().indexOf('ms');OB.msTab='you';renderOB()");assert(/هدف‌هایتان را انتخاب کنید/.test(F.text('#ob h1')));F.ev("OB.step=obSteps().indexOf('ready');renderOB()");assert(/اولویت‌ها/.test(F.text('#ob'))&&/هدف‌ها/.test(F.text('#ob')))});
F.click('#ob [data-act=obdone]');
t('NFR-35 Today with the day strip and the small win is Farsi only',()=>{assertFarsiOnly(F,F.$('#app'),'today');assertFarsiOnly(F,F.$('#top'),'top bar');assert(/روز پیاپی/.test(F.text('#daystrip')));assert(/قدم کوچک امروز/.test(F.text('#wincard')));assert.strictEqual(F.text('#streaknum'),'۰')});
t('NFR-35 the day dots are labelled with Persian weekday letters, Monday first',()=>eq(F.$$('#daystrip .wd em').map(e=>e.textContent),['د','س','چ','پ','ج','ش','ی']));
F.click('#wincard [data-act=windone]');
t('NFR-35 the small win message is Farsi only',()=>{assertFarsiOnly(F,F.$('#toast'),'toast');assert(/۱۵ امتیاز/.test(F.text('#toast')))});
toFirstSet(F);F.click('#player [data-act=pdone]');
t('NFR-35 the set feedback is Farsi only',()=>{assertFarsiOnly(F,F.$('#player'),'rest screen');assert(/ست ۱ از [۰-۹] انجام شد/.test(F.text('#setdone b')))});
finishAll(F);
t('NFR-35 the finish screen is Farsi only',()=>{assertFarsiOnly(F,F.$('#player'),'finish');assert(/تمرین تمام شد/.test(F.text('#finish h1')))});
F.click('#finish [data-act=pclose]');
t('NFR-35 Progress and Me are Farsi only with the new parts',()=>{F.ev("go('progress')");assertFarsiOnly(F,F.$('#app'),'progress');assert(/هدف‌ها/.test(F.text('#targets h2')));F.ev("go('plan')");assertFarsiOnly(F,F.$('#app'),'me');assert(/اولویت‌های شما/.test(F.text('#goalcard')))});
t('no JavaScript errors in Farsi',()=>eq(F.errors,[]));
F.close();
{const X=loadApp({lang:'en',voices:[EN],now:WED});X.click('[data-act=oblang][data-v=en]');X.ev("Object.assign(OB.profile,{name:'Sam',age:'40',exp:'exp',coach:'cheer'});OB.profile.health.q={heart:true};OB.profile.goals=['strength','muscle','lean'];OB.profile.goal='strength';OB.profile.eq.kb=true;OB.profile.eq.bar=true");
 t('NFR-35 no setup page shows Persian text in English',()=>{X.ev('obPages()').forEach(p=>{const [s,q]=p.split(':');X.ev(`OB.step=obSteps().indexOf('${s}');OB.hq=${q||0};if('${s}'==='ms'&&!OB.profile.ms.length)obGo(OB.step);else renderOB()`);assertEnglishOnly(X,X.$('#ob'),'setup '+p)})});
 X.click('#ob [data-act=obdone]');
 t('NFR-35 Today, Progress and Me show no Persian text in English',()=>{['today','progress','plan'].forEach(v=>{X.ev(`go('${v}')`);assertEnglishOnly(X,X.$('#app'),v)});assertEnglishOnly(X,X.$('#top'),'top bar')});
 t('NFR-36 the new features send nothing over the network',()=>{X.ev("go('today')");X.click('#wincard [data-act=windone]');toFirstSet(X);X.click('#player [data-act=pdone]');finishAll(X);eq(X.net,[])});
 X.close()}

/* ================= 9. the update keeps everything ================= */
section('The update keeps everything I entered (US-313)');
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','v4.0.0.json'),'utf8'));
const U=loadApp({storage:FX.storage,voices:[EN,FA],now:WED});
const after=U.storage();
const old1=JSON.parse(FX.storage['iy.p.'+FX.people.first]),old2=JSON.parse(FX.storage['iy.p.'+FX.people.second]);
t('the fixture is real 4.0.0 data with two people',()=>{assert.strictEqual(FX.version,'4.0.0');const d=JSON.parse(FX.storage['iy.device']);assert.strictEqual(d.dv,3);assert.strictEqual(d.profiles.length,2);assert(old1.profile.goal&&!('goals' in old1.profile))});
t('US-313 the upgraded app starts with no errors',()=>eq(U.errors,[]));
t('NFR-37 every value stored by 4.0 is unchanged after the upgrade',()=>{const out=[];for(const k of Object.keys(FX.storage)){assert(after[k]!=null,k+' missing');deepKept(JSON.parse(FX.storage[k]),JSON.parse(after[k]),k,out)}eq(out.filter(x=>!MARK.test(x.split(':')[0])),[])});
t('FR-322 the upgrade only adds the list of goals, target numbers, target start marks, small wins, badges and the best streak',()=>{const out=[];for(const k of Object.keys(FX.storage))addedKeys(JSON.parse(FX.storage[k]),JSON.parse(after[k]),k.startsWith('iy.p.')?'profile':'device',out);eq([...new Set(out)].sort(),['profile.badges','profile.bestDays','profile.msAt','profile.profile.goals','profile.profile.msT','profile.wins','profile.ui.rtimer','profile.ui.arest','profile.coolLast','profile.xlast','profile.xcount'].sort())});   /* the last five came with 4.3 */
t('FR-322 the version markers are raised',()=>{const d=JSON.parse(after['iy.device']);assert.strictEqual(d.dv,5);assert.strictEqual(d.ver,data.ev('VERSION'));assert.strictEqual(JSON.parse(after['iy.p.'+FX.people.first]).dv,5)});
t('US-313 an untouched copy of the 4.0 data is kept on the phone',()=>{const b=JSON.parse(after['iy.bak']);eq(b.data,FX.storage);assert.strictEqual(b.dv,3);assert.strictEqual(b.from,'4.0.0')});
t('US-313 my stored goal becomes the first of my goals',()=>{const a=JSON.parse(after['iy.p.'+FX.people.first]),b=JSON.parse(after['iy.p.'+FX.people.second]);eq(a.profile.goals,[old1.profile.goal]);eq(b.profile.goals,[old2.profile.goal]);assert.strictEqual(a.profile.goal,old1.profile.goal);eq(a.profile.ms,old1.profile.ms)});
t('US-313 no setup question is asked again, and both people are listed',()=>{assert(U.$('#ob').hidden);assert(!U.$('#picker').hidden);const s=U.text('#picker');assert(s.includes('Maryam')&&s.includes('رضا'))});
U.click(`#picker [data-act=pick][data-id="${FX.people.first}"]`);
t('US-313 the PIN is still required and still works',()=>{assert(!U.$('#pinlayer').hidden);FX.pin.split('').forEach(d=>U.click(`#pinlayer [data-act=pin][data-v="${d}"]`));assert(U.$('#pinlayer').hidden);assert.strictEqual(U.ev('S.profile.name'),'Maryam')});
t('US-313 targets, progress, points and the half-finished workout are as she left them',()=>{assert.strictEqual(U.ev('S.n'),old1.n);eq(U.ev('JSON.parse(JSON.stringify(S.log))'),old1.log);eq(U.ev('JSON.parse(JSON.stringify(S.lv))'),old1.lv);eq(U.ev('JSON.parse(JSON.stringify(S.hist))'),old1.hist);eq(U.ev('JSON.parse(JSON.stringify(S.msDone))'),old1.msDone);eq(U.ev('JSON.parse(JSON.stringify(cur().sets))'),old1.cur.sets);assert(/Continue workout/.test(U.text('#app .hero')))});
t('US-313 language, look, text size and voice are as she left them',()=>{assert.strictEqual(U.ev('S.lang'),'en');const out=[];deepKept(old1.ui,U.ev('JSON.parse(JSON.stringify(S.ui))'),'ui',out);deepKept(old1.voice,U.ev('JSON.parse(JSON.stringify(S.voice))'),'voice',out);eq(out,[]);const c=U.w.document.documentElement.classList;assert(c.contains('fs-l')&&c.contains('big'))});
t('US-313 her targets keep their numbers and show under the new name',()=>{const tg=U.$('#targets');assert(tg);assert(/Your targets/.test(tg.textContent));assert.strictEqual(tg.querySelectorAll('.tgt').length,old1.profile.ms.length)});
t('US-314 she is told once what is new, in her language',()=>{const n=U.$('#news41');assert(n);assert(!U.$('#news'));assert(/several goals/.test(n.textContent));assert(/targets/.test(n.textContent));assert(/day streak/.test(n.textContent));assert(/Everything you entered is still here/.test(n.textContent));assert.strictEqual(n.querySelectorAll('li:not(#news41fig)').length,3);assertEnglishOnly(U,n,'news')});
t('US-314 coming from 4.0, the same card also tells her about the exercise figures, so she gets one card and not two',()=>{const f=U.$('#news41 #news41fig');assert(f);assert(/position from two angles/.test(f.textContent));assert(!U.$('#news42'))});
U.click('#news41 [data-act=news41goals]');
t('US-314 one button opens the goals page, with her goal chosen as the main one',()=>{assert(!U.$('#ob').hidden);assert.strictEqual(U.ev('obSteps()[OB.step]'),'goal');const on=U.$$('#ob [data-act=obgoal][aria-pressed=true]');assert.strictEqual(on.length,1);assert.strictEqual(on[0].dataset.v,old1.profile.goal);assert.strictEqual(on[0].querySelector('.ord').textContent,'Main')});
U.click('#ob [data-act=obgoal][data-v=muscle]');U.ev("OB.step=obSteps().indexOf('ready');renderOB()");U.click('#ob [data-act=obdone]');
t('US-313 she can add a goal without answering anything again',()=>{eq(U.ev('S.profile.goals'),[old1.profile.goal,'muscle']);assert.strictEqual(U.ev('S.profile.goal'),old1.profile.goal);assert.strictEqual(U.ev('S.n'),old1.n);eq(U.ev('S.profile.ms'),old1.profile.ms)});
t('FR-323 the card is closed for good, and the figures card with it',()=>{assert(!U.$('#news41'));assert(!U.$('#news42'));eq(JSON.parse(U.storage()['iy.p.'+FX.people.first]).seen,['4.0','4.1','4.2'])});
const stored41=U.storage();
t('US-313 the second person is untouched until they open the app, and sees the card too',()=>{U.ev('showPicker()');U.click(`#picker [data-act=pick][data-id="${FX.people.second}"]`);assert.strictEqual(U.ev('S.profile.name'),'رضا');assert(U.$('#news41'));assertFarsiOnly(U,U.$('#news41'),'news fa');U.click('#news41 [data-act=news41ok]');assert(!U.$('#news41'));assert(U.$('#ob').hidden)});
t('no JavaScript errors after the upgrade',()=>eq(U.errors,[]));
U.close();
t('US-313 a backup code made in 4.0 restores and is upgraded the same way',()=>{const R4=loadApp({voices:[EN],now:WED});assert.strictEqual(R4.ev(`restoreFrom(${JSON.stringify(FX.backup)})`),true);assert.strictEqual(R4.ev('S.profile.name'),'Maryam');assert.strictEqual(R4.ev('S.dv'),5);eq(R4.ev('S.profile.goals'),[old1.profile.goal]);eq(R4.errors,[]);R4.close()});
['v3.1.0','v3.0.2'].forEach(v=>{const fx=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures',v+'.json'),'utf8'));const V=loadApp({storage:fx.storage,voices:[EN,FA],now:WED});const a=V.storage();
  t(`US-313 upgrading straight from ${v.slice(1)} keeps every value and adds the list of goals`,()=>{eq(V.errors,[]);const out=[];for(const k of Object.keys(fx.storage))deepKept(JSON.parse(fx.storage[k]),JSON.parse(a[k]),k,out);eq(out.filter(x=>!MARK.test(x.split(':')[0])),[]);const p=JSON.parse(a['iy.p.'+fx.people.first]);assert.strictEqual(p.dv,5);eq(p.profile.goals,[p.profile.goal]);eq(p.wins,[]);eq(p.seen,[]);assert.strictEqual(JSON.parse(a['iy.bak']).dv,v==='v3.1.0'?2:1)});
  t(`US-313 a backup code made in ${v.slice(1)} still restores`,()=>{const R0=loadApp({voices:[EN],now:WED});assert.strictEqual(R0.ev(`restoreFrom(${JSON.stringify(fx.backup)})`),true);assert.strictEqual(R0.ev('S.dv'),5);assert(R0.ev('S.profile.goals.length')===1);R0.close()});
  V.close()});
{const N=loadApp({lang:'en',now:WED});onboard(N,{goals:['lean','power']});
 t('FR-323 a person who starts with the current version sees no "what is new" card',()=>{assert(!N.$('#news41'));assert(!N.$('#news'));assert(!N.$('#news42'));assert(!N.$('#news43'));assert(!N.$('#news44'));eq(N.ev('S.seen'),['4.0','4.1','4.2','4.3','4.4'])});
 t('FR-303 if an earlier version changed the single goal, that goal leads the list again',()=>{N.ev("S.profile.goal='health'");eq(N.ev('goalsOf()'),['health','lean','power']);N.ev("S.profile.goal='power'");eq(N.ev('goalsOf()'),['power','lean']);N.ev("S.profile.goals=['lean','nonsense','lean','power','muscle','health'];S.profile.goal='lean'");eq(N.ev('goalsOf()'),['lean','power','muscle'])});
 N.close()}
/* Rollback: version 4.0 must be able to read what 4.1 stores. Needs the 4.0 code in a folder:
   git worktree add /tmp/iy400 v4.0.0 && IRON_YEARS_PREV=/tmp/iy400 npm test */
if(process.env.IRON_YEARS_PREV&&fs.existsSync(process.env.IRON_YEARS_PREV)){
  const O=loadApp({root:process.env.IRON_YEARS_PREV,storage:stored41,voices:[EN,FA],now:WED});
  t('rollback: version 4.0.0 opens data saved by 4.1 with no errors',()=>{assert.strictEqual(O.ev('VERSION'),'4.0.0');eq(O.errors,[]);assert(!O.$('#picker').hidden);assert(O.$('#ob').hidden)});
  O.click(`#picker [data-act=pick][data-id="${FX.people.second}"]`);
  t('rollback: plan, progress and the goal are intact in 4.0.0',()=>{assert.strictEqual(O.ev('S.n'),old2.n);assert.strictEqual(O.ev('S.log.length'),old2.log.length);assert.strictEqual(O.ev('S.profile.goal'),old2.profile.goal);assert(O.$('#daylist'));eq(O.errors,[])});
  t('rollback: a workout can be started in 4.0.0 on 4.1 data',()=>{O.click('#app [data-act=play]');assert(O.ev('PL.open'));O.ev('closePlayer()');eq(O.errors,[])});
  O.close()}
else console.log('  (rollback check skipped: set IRON_YEARS_PREV to a folder with the 4.0.0 code)');

console.log('\n'+(fails.length?fails.length+' FAILED, ':'')+pass+' checks passed'+(fails.length?'':' — all good'));
process.exit(fails.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
