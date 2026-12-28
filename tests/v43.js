/* Iron Years 4.3: automated checks for the release built from "Iron Years: requirements and design for the next release"
   (US-01 to US-12, FR-01 to FR-22): the cooldown that follows the workout, reviewed figures, one focus per screen,
   the optional rest timer, active rest and its log, both calendars, and the update from 4.2.0.
   Check names start with the requirement they prove. The figure checks that need no browser are in figures.js.
   Run with: npm test */
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const {loadApp,voice,visibleText,ROOT}=require('./harness');

let pass=0;const fails=[];
function t(name,fn){try{fn();pass++;if(process.env.VERBOSE)console.log('  ok  '+name)}catch(e){fails.push(name);console.log('FAIL  '+name+'\n      '+String(e&&e.message||e).split('\n').slice(0,6).join('\n      '))}}
const sortKeys=o=>Array.isArray(o)?o.map(sortKeys):o&&typeof o==='object'?Object.keys(o).sort().reduce((r,k)=>(r[k]=sortKeys(o[k]),r),{}):o;
function eq(a,b,m){assert.strictEqual(JSON.stringify(sortKeys(a),null,1),JSON.stringify(sortKeys(b),null,1),m)}
const section=s=>console.log('\n'+s);
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const EN=voice('Test English Voice','en-GB'),FA=voice('Test Farsi Voice','fa-IR');
const WED='2026-12-16T10:00:00';                       /* a Wednesday: the week runs from Monday 14 to Sunday 20 December 2026 */

function onboard(a,o){o=Object.assign({lang:'en',name:'Sam',age:'40',exp:'some',coach:'calm',eq:{},cond:[],q:{},days:3,mins:45,goals:['health'],ms:[],lim:[]},o||{});
  a.w.__o=o;a.ev(`(function(o){OB.lang=o.lang;Object.assign(OB.profile,{name:o.name,age:o.age,exp:o.exp,goal:o.goals[0],goals:o.goals.slice(),days:o.days,mins:o.mins,coach:o.coach,ms:o.ms.slice(),lim:o.lim.slice()});
    OB.profile.health.q=o.q;OB.profile.health.cond=o.cond;Object.assign(OB.profile.eq,o.eq);if(o.kbs)OB.profile.kbs=o.kbs;if(o.ui)Object.assign(OB.ui,o.ui);finishOB()})(window.__o)`)}
function toFirstSet(a){if(!a.ev('PL.open'))a.click('[data-act=play]');for(let i=0;i<20&&a.ev("curStep().s.t")!=='set';i++)a.click('#player [data-act=secok]')}
function assertFarsiOnly(a,el,what){const txt=visibleText(a.w,el);const m=txt.match(/[A-Za-z]{2,}[^؀-ۿ]{0,20}/);assert(!m,what+': Latin text on a Farsi screen: "'+(m&&m[0])+'"');const d=txt.match(/[0-9]+/);assert(!d,what+': Western digit on a Farsi screen: "'+(d&&d[0])+'"')}
function assertEnglishOnly(a,el,what){const txt=visibleText(a.w,el);const m=txt.match(/[؀-ۿ]+/);assert(!m,what+': Persian text on an English screen: "'+(m&&m[0])+'"')}
function deepKept(before,after,p,out){if(before===null||typeof before!=='object'){if(before!==after)out.push(p+': '+JSON.stringify(before)+' became '+JSON.stringify(after));return}
  if(after===null||typeof after!=='object'){out.push(p+' was removed or replaced');return}
  if(Array.isArray(before)){if(!Array.isArray(after)||after.length!==before.length){out.push(p+' changed length');return}}
  for(const k of Object.keys(before))deepKept(before[k],after[k],p+'.'+k,out)}
function addedKeys(before,after,p,out){if(!after||typeof after!=='object'||Array.isArray(after))return;for(const k of Object.keys(after)){if(!before||!(k in before))out.push(p+'.'+k);else addedKeys(before[k],after[k],p+'.'+k,out)}}
const pick=(a,fx,who)=>{a.click(`#picker [data-act=pick][data-id="${fx.people[who]}"]`);if(!a.$('#pinlayer').hidden)fx.pin.split('').forEach(d=>a.click(`#pinlayer [data-act=pin][data-v="${d}"]`))};
/* the clock of the simulated phone, so that a rest can last a known number of seconds */
const clock=a=>a.ev('window.__t=Date.now();Date.now=()=>window.__t');
const later=(a,sec)=>a.ev(`window.__t+=${sec*1000}`);
/* what a person can see inside an element: its direct children that are not hidden */
const shown=(a,sel)=>a.$$(sel+'>*').filter(e=>!e.hidden&&!e.hasAttribute('hidden'));
/* works through the workout until the last set of the current exercise has just been logged (the rest screen between two exercises) */
function toBetween(a){for(let i=0;i<60;i++){if(a.ev('inRest()')){if(a.ev('!!(PL.last&&PL.last.exDone)')&&a.$('#xopts'))return true;a.click('#player [data-act=restskip]');continue}
  const k=a.ev('curStep().s.t');if(k==='set')a.click('#player [data-act=pdone]');else a.click('#player [data-act=secok]');if(a.ev('!!PL.end'))return false}return false}
/* works through the workout to the cooldown screen */
function toCooldown(a){for(let i=0;i<200;i++){if(a.ev('!!PL.end'))return false;if(a.ev('inRest()')){a.click('#player [data-act=restskip]');continue}
  const s=a.ev("curStep().s.t==='set'?'set':curStep().s.sec.id");if(s==='cool')return true;if(s==='set')a.click('#player [data-act=pdone]');else a.click('#player [data-act=secok]')}return false}
const GROUPS=['chest','shoulders','biceps','triceps','forearms','upperback','lats','lowerback','abs','obliques','glutes','hips','quads','hamstrings','calves'];

/* ================= 1. version and files ================= */
section('Version and files');
const A=loadApp({lang:'en',voices:[EN],now:WED});
t('the app is version 4.4.0 with stored-data format 5, and the offline cache carries the same number',()=>{assert.strictEqual(A.ev('VERSION'),'4.4.0');assert.strictEqual(A.ev('DATA'),5);eq(A.ev('UPGRADES.map(u=>u.to)'),[2,3,4,5]);assert(read('sw.js').includes("const CACHE='iron-years-v4.4.0'"))});
const swFiles=JSON.parse(/const FILES=(\[[^\]]*\])/.exec(read('sw.js'))[1].replace(/'/g,'"'));
t('NFR offline: the two new files are part of the app and of the offline set',()=>{const html=read('index.html');['js/dates.js','js/recover.js'].forEach(f=>{assert(html.includes(`<script src="${f}"></script>`),f+' is not loaded');assert(swFiles.includes('./'+f),f+' is not saved for offline use')});
  [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].forEach(m=>assert(swFiles.includes('./'+m[1]),m[1]+' is loaded but not saved for offline use'))});
t('NFR size: 4.3 added less than 45 KB to version 4.2.0; with the new look of 4.4 it stays under 60 KB',()=>{const size=['index.html','poster.html','sw.js'].concat(fs.readdirSync(path.join(ROOT,'js')).map(f=>'js/'+f),fs.readdirSync(path.join(ROOT,'css')).map(f=>'css/'+f)).reduce((a,f)=>a+fs.statSync(path.join(ROOT,f)).size,0);assert(size-558233<60000,'added '+(size-558233)+' bytes to 4.2.0')});
t('NFR design: the new styles use only the named design values, no colour of their own',()=>{const css=read('css/app.css');const part=css.slice(css.indexOf('/* ===== 4.3'));assert(part.length>500);assert(!/#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(part),'a colour is written in the 4.3 styles')});
t('the version history and the README describe 4.3 in both languages',()=>{const c=read('CHANGELOG.md'),r=read('README.md');assert(/^\| 4\.3\.0 \| \d{4}-\d\d-\d\d \| `v4\.3\.0` \| `feature\/rest-cooldown-dates` \| 5 \|$/m.test(c));assert(/^## 4\.3\.0 · \d{4}-\d\d-\d\d · .+$/m.test(c));assert(c.indexOf('## 4.3.0')<c.indexOf('## 4.2.0'));assert(r.includes('#### New in version 4.3'));assert(r.includes('#### تازه‌های نسخه ۴٫۳'))});
t('every user story and requirement of docs/REQUIREMENTS-4.3.md is named by at least one check',()=>{const doc=read('docs/REQUIREMENTS-4.3.md');const ids=[...new Set(doc.match(/\b(?:US|FR)-\d\d\b/g))];assert.strictEqual(ids.filter(i=>i.startsWith('US-')).length,12);assert.strictEqual(ids.filter(i=>i.startsWith('FR-')).length,22);
  const names=['tests/v43.js','tests/v43.py','tests/figures.js'].map(read).join('\n').split('\n').filter(l=>/^\s*(t\(|ok\()/.test(l.replace(/^\s*(\{|if[^:]*:)?\s*/,''))||/\bt\('|\bok\(/.test(l)).join('\n');const missing=ids.filter(i=>!new RegExp("(?:t\\(|ok\\()[^\\n]*?['`\"](?:[^'`\"\\n]*\\b)?"+i+"\\b").test(names));eq(missing,[])});
onboard(A,{eq:{kb:true,bar:true,band:true},kbs:[8,12]});
t('US-08 a new person starts with the rest timer off and the suggestions on, and sees no "what is new" card',()=>{assert.strictEqual(A.ev('S.ui.rtimer'),false);assert.strictEqual(A.ev('S.ui.arest'),true);assert(!A.$('#news43'));assert(!A.$('#news44'));eq(A.ev('S.seen'),['4.0','4.1','4.2','4.3','4.4'])});

/* ================= 2. the cooldown follows the workout ================= */
section('Cooldown matches today\'s workout (US-01, US-02)');
const lib=A.ev('({S:STRETCHES,M:Object.keys(MUSCLES),areas:AREAS.map(a=>a[0]),max:COOL_MAX})');
t('FR-01 every exercise records at least one main muscle group',()=>{const bad=A.ev("Object.keys(EXD).filter(id=>!musclesOf(id).main.length)");eq(bad,[])});
t('FR-02 every stretch records the muscle groups it targets, its hold time, its sides and what rules it out',()=>{const ids=Object.keys(lib.S);assert(ids.length>=20);ids.forEach(id=>{const s=lib.S[id];assert(s[1].length>=1&&s[1].every(g=>lib.M.includes(g)),id+' muscles');assert(s[2]>=15&&s[2]<=60,id+' hold');assert(s[3]===1||s[3]===2,id+' sides');assert(s[4].every(a=>lib.areas.includes(a)),id+' areas')})});
t('FR-02 every stretch is named in both languages, each in its own script',()=>{Object.keys(lib.S).forEach(id=>{const [en,fa]=lib.S[id][0];assert(en.length>8&&!/[؀-ۿ]/.test(en),id+' English');assert(fa.length>8&&!/[A-Za-z]/.test(fa),id+' Farsi')})});
t('FR-02 every muscle group can be stretched in at least two ways, so the cooldown can change',()=>{GROUPS.forEach(g=>{const n=Object.values(lib.S).filter(s=>s[1].includes(g)).length;assert(n>=2,g+' has '+n)})});
/* every session of the first four weeks, for several people */
/* two or three days a week train the whole body each time; four or five days alternate upper and lower body */
const PEOPLE=[{eq:{},mins:20},{eq:{kb:true,bar:true,band:true,trx:true},kbs:[8,12],mins:45,days:4},{eq:{kb:true},kbs:[8],mins:75,goals:['muscle'],days:5},{eq:{band:true},mins:30,goals:['mobility','health'],age:'70',days:2},{eq:{bar:true},mins:60,goals:['strength','lean'],days:4},{eq:{},mins:20,days:4}];
const cools=[];
PEOPLE.forEach((o,pi)=>{const a=loadApp({lang:'en',now:WED});onboard(a,o);
  for(let i=0;i<12;i++)cools.push(Object.assign({pi,i},a.ev(`(function(i){const pl=plan(i);const cs=pl.secs.find(s=>s.id==='cool');const g=trainedGroups(pl,null);return{k:pl.T.k,min:cs.min,ids:cs.ids,list:cs.list,items:cs.items,main:g.main,sup:g.sup}})(${i})`)));a.close()});
t('FR-03 the cooldown of every session starts with slow breathing and then lists its stretches',()=>cools.forEach(c=>{assert(/slow breathing/.test(c.list[0][0]));assert.strictEqual(c.items[0],null);assert.strictEqual(c.list.length,c.ids.length+1);assert(c.ids.length>=3,'only '+c.ids.length+' stretches')}));
t('US-01 FR-04 every muscle group trained as a main mover has at least one stretch (72 sessions, 6 people)',()=>cools.forEach(c=>{c.main.forEach(g=>assert(c.ids.some(id=>lib.S[id][1].includes(g)),`person ${c.pi} session ${c.i}: no stretch for ${g} in ${c.ids}`))}));
t('US-01 no stretch is for a muscle that was not trained that day',()=>cools.forEach(c=>{const tr=c.main.concat(c.sup);c.ids.forEach(id=>assert(tr.includes(lib.S[id][1][0]),`person ${c.pi} session ${c.i}: ${id} is for ${lib.S[id][1][0]}`))}));
const UPPER=['chest','triceps','biceps','shoulders','upperback','lats','forearms'];
t('US-01 after a leg session the cooldown has no chest or triceps stretch and reaches hips, hamstrings, quads and calves',()=>{const g={main:['quads','glutes','hamstrings','calves','hips'],sup:['abs','lowerback']};
  for(let seed=0;seed<12;seed++){const ids=A.ev(`chooseStretches(${JSON.stringify(g)},{n:4,seed:${seed}})`);assert(ids.length>=4&&ids.length<=5,ids+'');ids.forEach(id=>assert(!UPPER.includes(lib.S[id][1][0]),id+' after legs'));['hips','hamstrings','quads','calves','glutes'].forEach(m=>assert(ids.some(id=>lib.S[id][1].includes(m)),m+' missing in '+ids))}});
t('US-01 on a real lower-body day an upper-body stretch appears only for a muscle that was a main mover that day (a carry trains the forearms)',()=>{const legs=cools.filter(c=>c.k==='L');assert(legs.length>=12,'lower-body sessions found: '+legs.length);
  legs.forEach(c=>{c.ids.forEach(id=>{const m=lib.S[id][1][0];if(UPPER.includes(m))assert(c.main.includes(m),`session ${c.i}: ${id} for ${m}, trained ${c.main}`)});['quads','hamstrings','glutes'].filter(g=>c.main.includes(g)).forEach(g=>assert(c.ids.some(id=>lib.S[id][1].includes(g)),g+' missing in '+c.ids))})});
t('US-01 FR-04 a full-body session is covered within a fixed number of stretches, with shorter holds when more are needed',()=>{const full=cools.filter(c=>c.k==='F');assert(full.length>=5);full.forEach(c=>{const base=c.min<=3?3:c.min<=5?4:5;assert(c.ids.length<=base+3&&c.ids.length<=lib.max,c.ids.length+' stretches');if(c.ids.length>base)c.list.slice(1).forEach(l=>assert(/, (15|20) seconds/.test(l[0]),l[0]));
  /* the whole cooldown, breathing included, fits its minutes with a minute to spare at most */
  const sec=60+c.list.slice(1).reduce((a,l)=>a+(+/, (\d+) seconds/.exec(l[0])[1])*(/each side/.test(l[0])?2:1),0);assert(sec<=Math.max(c.min,4)*60+60,`session ${c.i}: ${sec} seconds for ${c.min} minutes`)})});
t('US-01 after an upper-body session the cooldown has no thigh or calf stretch',()=>{const up=cools.filter(c=>c.k==='U');assert(up.length>=12,'upper-body sessions found: '+up.length);up.forEach(c=>c.ids.forEach(id=>assert(!['quads','hamstrings','calves','glutes'].includes(lib.S[id][1][0]),c.ids+'')))});
t('US-02 FR-05 two sessions in a row that train the same muscles share no more than half of their stretches',()=>{const seen=new Set();let small=0;cools.forEach(c=>{const g={main:c.main,sup:c.sup};const key=JSON.stringify(g);if(seen.has(key))return;seen.add(key);
  const n=c.min<=3?3:c.min<=5?4:5;const a=A.ev(`chooseStretches(${JSON.stringify(g)},{n:${n},seed:1})`);const b=A.ev(`chooseStretches(${JSON.stringify(g)},{n:${n},seed:2,recent:[${JSON.stringify(a)}]})`);const c3=A.ev(`chooseStretches(${JSON.stringify(g)},{n:${n},seed:3,recent:[${JSON.stringify(b)},${JSON.stringify(a)}]})`);
  const share=(x,y)=>x.filter(id=>y.includes(id)).length;
  /* up to six main muscles the library has room for a different half; with more, reaching every muscle comes first and at least one stretch changes */
  const lim=x=>g.main.length<=6?Math.floor(x/2):x-1;assert(share(a,b)<=lim(Math.max(a.length,b.length)),`${c.main}: ${a} then ${b}`);assert(share(b,c3)<=lim(Math.max(b.length,c3.length)),`${c.main}: ${b} then ${c3}`);if(g.main.length<=6)small++;
  [a,b,c3].forEach(x=>g.main.forEach(m=>assert(x.some(id=>lib.S[id][1].includes(m)),m+' left out of '+x)))});assert(seen.size>=6);assert(small>=4,'sessions with up to six main muscles: '+small)});
t('FR-05 the same day always gives the same cooldown',()=>{const a=A.ev("plan().secs.find(s=>s.id==='cool').ids"),b=A.ev("plan().secs.find(s=>s.id==='cool').ids");eq(a,b);assert(a.length>=3)});
t('US-01 a stretch that a sore area rules out is never chosen',()=>{const a=loadApp({lang:'en',now:WED});onboard(a,{lim:['knees','shoulders','wrists','back','hips']});for(let i=0;i<9;i++){const ids=a.ev(`plan(${i}).secs.find(s=>s.id==='cool').ids`);assert(ids.length>=2,'only '+ids.length);ids.forEach(id=>eq(lib.S[id][4],[],id+' in session '+i))}a.close()});
/* on the screen */
clock(A);A.click('#app [data-act=play]');
const planned=A.ev("plan().secs.find(s=>s.id==='cool').ids");
t('US-01 before the workout the cooldown is planned from all of today\'s exercises',()=>assert(planned.length>=3));
toCooldown(A);
const coolIds=A.ev("curStep().s.sec.ids");
t('FR-06 the cooldown screen says it was chosen for what was trained today, by name',()=>{const p=A.text('#cooltoday');assert(/Chosen for what you trained today/.test(p));const g=A.ev("trainedGroups(plan(),cur()).main.slice(0,5).map(k=>MUSCLES[k][0])");assert(g.length>=2);g.forEach(n=>assert(p.includes(n),n))});
t('FR-06 each stretch shows the muscles it is for in words, and a figure with them lit',()=>{const rows=A.$$('#player .checklist [data-stretch]');eq(rows.map(r=>r.dataset.stretch),coolIds);rows.forEach(r=>{const s=lib.S[r.dataset.stretch];const txt=r.querySelector('.forwhat').textContent;assert(/^For: /.test(txt));s[1].forEach(g=>assert(txt.includes(A.ev(`MUSCLES['${g}'][0]`)),g));assert(r.querySelector('svg.fig use.hot'),'no lit muscle');assert(/\d+ seconds/.test(r.textContent))});assert.strictEqual(A.$$('#player .checklist button').length,coolIds.length+1)});
t('US-01 from the moment it is shown the cooldown stays as it is',()=>{eq(A.ev('cur().cool'),coolIds);A.ev("cur().sets={};renderPlayer()");eq(A.ev("plan().secs.find(s=>s.id==='cool').ids"),coolIds)});
t('the stretches can be ticked one by one, as before',()=>{A.click('#player .checklist button:nth-child(2)');assert.strictEqual(A.$('#player .checklist button:nth-child(2)').getAttribute('aria-pressed'),'true');eq(A.ev('cur().checks.cool'),[null,true])});
/* one set, so the workout can be finished */
A.ev("(function(){const st=plSteps();const s=st.find(z=>z.t==='set');setEntry(s.x.key).reps[0]=8})()");
A.click('#player [data-act=secok]');if(!A.ev('!!PL.end'))A.ev('finishWorkout()');
t('US-02 the cooldown that was shown is remembered when the workout is finished',()=>{assert(A.ev('!!PL.end'));eq(A.ev('S.coolLast[0]'),coolIds);assert.strictEqual(A.ev('S.coolLast.length'),1)});
A.ev('if(PL.open)closePlayer()');

/* ================= 3. one focus per screen ================= */
section('One thing per screen during a workout (US-05, US-06)');
const B=loadApp({lang:'en',voices:[EN],now:WED});onboard(B,{eq:{kb:true,bar:true},kbs:[8,12],exp:'exp',goals:['muscle']});clock(B);
toFirstSet(B);
const idxB=B.ev('PL.idx');
t('US-05 FR-10 the exercise screen shows the figure, the name, the set, the repetitions and Done; nothing else without a tap',()=>{const kids=shown(B,'#player .pmain.exscreen');const kinds=kids.map(e=>e.classList.contains('figpair')?'figure':e.classList.contains('pname')?'name':e.classList.contains('row')?'set':e.classList.contains('pips')?'pips':e.classList.contains('target')?'target':e.classList.contains('muted')?'unit':e.classList.contains('stepper')?'reps':e.dataset.act==='pdone'?'done':e.classList.contains('ptabs')?'tabs':e.classList.contains('caution')?'caution':e.dataset.act==='hold'||e.id==='holdnum'?'hold':e.className||e.tagName);
  eq(kinds.filter(k=>k!=='caution'&&k!=='hold'),['figure','name','set','pips','target','unit','reps','done','tabs']);assert(/^Set 1 of \d$/.test(B.text('#player .pmain .row .tag')))});
t('US-05 there is one main button',()=>{const pr=shown(B,'#player .pmain.exscreen').filter(e=>e.classList.contains('primary'));assert.strictEqual(pr.length,1);assert(/Done/.test(pr[0].textContent))});
t('US-05 the Next strip, the instructions, the tools and the history are not on the screen until a tab is tapped',()=>{assert(!B.$('#player .pmain #nextstrip'));['pp-how','pp-adjust','pp-hist'].forEach(id=>assert(B.$('#'+id).hidden,id));['.cues','.ptools','[data-act=coach]','[data-act=swap]'].forEach(s=>assert(B.$('#player .pmain '+s).closest('[hidden]'),s+' is visible'))});
t('US-06 FR-11 there are three tabs, each labelled with a word and an icon',()=>{const tabs=B.$$('#player .ptabs [role=tab]');eq(tabs.map(b=>b.textContent.trim()),['How','Adjust','History']);tabs.forEach(b=>{assert(b.querySelector('svg.ic'));assert.strictEqual(b.getAttribute('aria-selected'),'false')});assert.strictEqual(B.$('#player .ptabs').getAttribute('role'),'tablist')});
t('US-06 How opens the coach, the steps, the spoken tips and the video',()=>{B.click('#player [data-act=ptab][data-v=how]');assert(!B.$('#pp-how').hidden);assert(B.$('#pp-adjust').hidden&&B.$('#pp-hist').hidden);assert.strictEqual(B.$('#pt-how').getAttribute('aria-selected'),'true');const p=B.$('#pp-how');assert(p.querySelector('[data-act=coach]'));assert(p.querySelectorAll('.cues li').length>=2);assert(p.querySelector('[data-act=ptip]'));assert(p.querySelector('a[href]'))});
t('US-06 Adjust opens the weight, easier, harder, swap and more',()=>{B.click('#player [data-act=ptab][data-v=adjust]');assert(!B.$('#pp-adjust').hidden);assert(B.$('#pp-how').hidden);eq(B.$$('#pp-adjust .ptools button').map(b=>b.textContent.trim()),['Easier','Harder','Swap','More'])});
t('US-06 History says so when there is nothing yet',()=>{B.click('#player [data-act=ptab][data-v=hist]');assert(!B.$('#pp-hist').hidden);assert(/Nothing yet/.test(B.text('#pp-hist')))});
t('US-06 tapping the open tab closes it again',()=>{B.click('#player [data-act=ptab][data-v=hist]');assert(B.$('#pp-hist').hidden);assert.strictEqual(B.ev('PL.tab'),null)});
t('US-06 returning from a tab, the coach or the swap list lands on the same exercise and set',()=>{B.click('#player [data-act=ptab][data-v=how]');B.click('#pp-how [data-act=coach]');assert(!B.$('#coach').hidden);B.click('#coach [data-act=coclose]');assert.strictEqual(B.ev('PL.idx'),idxB);assert(!B.$('#pp-how').hidden,'the tab is still open');
  B.click('#player [data-act=ptab][data-v=adjust]');B.click('#pp-adjust [data-act=swap]');B.click('#sheetbg [data-act=sheetclose]');assert.strictEqual(B.ev('PL.idx'),idxB);assert(/^Set 1 of/.test(B.text('#player .pmain .row .tag')))});
t('US-05 the number of repetitions can still be changed before Done',()=>{const v=+B.text('#player .stepper output');B.click('#player [data-act=pinc]');assert.strictEqual(+B.text('#player .stepper output'),v+1);B.click('#player [data-act=pdec]')});
t('no JavaScript errors so far',()=>eq(B.errors,[]));

/* ================= 4. rest: move on when ready, the timer is a choice ================= */
section('Rest and timer (US-07, US-08)');
const reps0=+B.text('#player .stepper output');
B.click('#player [data-act=pdone]');
t('US-07 FR-12 after a set the rest screen shows a Ready button, and it is the one main button',()=>{assert(B.ev('inRest()'));const b=B.$('#player #readybtn');assert(b&&/Ready/.test(b.textContent));const pr=B.$$('#player .pmain .primary').filter(e=>!e.closest('[hidden]'));assert.strictEqual(pr.length,1);assert.strictEqual(pr[0],b)});
t('US-09 between two sets of the same exercise nothing is suggested',()=>{assert.strictEqual(B.ev('PL.last.exDone'),false);assert(!B.$('#xopts'))});
t('US-08 with the timer off there is no countdown, only how long the rest has lasted',()=>{assert.strictEqual(B.ev('PL.rest'),0);assert(!B.$('#restnum'));assert(B.$('#restfree'));assert.strictEqual(B.text('#restel'),'0:00')});
t('US-07 nothing forces a wait and nothing moves on by itself',()=>{const i=B.ev('PL.idx');later(B,95);B.ev('for(let k=0;k<95;k++)tick()');assert.strictEqual(B.ev('PL.idx'),i);assert(B.ev('inRest()'));assert.strictEqual(B.text('#restel'),'1:35');assert(B.$('#readybtn'))});
t('US-08 FR-14 the rest screen has the timer switch, labelled in words',()=>{const g=B.$('#player [data-act=rtimer]');assert(g&&/Rest timer/.test(g.textContent));assert.strictEqual(g.getAttribute('aria-pressed'),'false')});
B.click('#player [data-act=rtimer]');
t('US-08 switching the timer on during a rest that has already run past its time shows that the time is up, and still waits',()=>{assert.strictEqual(B.ev('S.ui.rtimer'),true);assert.strictEqual(B.ev('PL.rest'),0);assert(B.$('#restover'));assert(B.ev('inRest()'))});
B.click('#player [data-act=restskip]');
t('US-07 Ready starts the next set',()=>{assert(!B.ev('inRest()'));assert(B.$('#player [data-act=pdone]'));assert(B.ev('PL.idx')>idxB)});
t('US-07 FR-13 the real length of the rest was recorded with the set',()=>{const k=B.ev('PL.last.key');eq(B.ev(`cur().sets['${k}'].rest`),[95]);eq(B.ev(`cur().sets['${k}'].reps`),[reps0])});
B.click('#player [data-act=pdone]');
const restPlan=B.ev('PL.restPlan');
t('US-08 with the timer on, the countdown is shown with −15 and +15, and Ready is still there',()=>{assert(restPlan>=15);assert.strictEqual(B.ev('PL.rest'),restPlan);assert(B.$('#restnum'));assert.strictEqual(B.$$('#player [data-act=restadj]').length,2);assert(B.$('#readybtn'))});
t('US-08 the timer can be switched off again on the same screen, and back on with the time that is left',()=>{later(B,10);B.ev('for(let k=0;k<10;k++)tick()');B.click('#player [data-act=rtimer]');assert.strictEqual(B.ev('S.ui.rtimer'),false);assert(!B.$('#restnum'));assert(B.$('#restfree'));B.click('#player [data-act=rtimer]');assert.strictEqual(B.ev('PL.rest'),restPlan-10);assert(B.$('#restnum'))});
{const i=B.ev('PL.idx');B.ev('PL.rest=2;tick();tick()');
 t('US-08 FR-15 at zero the timer gives a cue and does not move to the next set',()=>{assert.strictEqual(B.ev('PL.rest'),0);assert.strictEqual(B.ev('PL.idx'),i);assert(B.ev('inRest()'));assert(/Rest time is up/.test(B.text('#restover')));assert(B.$('#readybtn'))});
 t('US-08 it keeps waiting however long the person takes',()=>{B.ev('for(let k=0;k<300;k++)tick()');assert.strictEqual(B.ev('PL.idx'),i);assert(B.ev('inRest()'))});
 B.click('#player [data-act=restskip]');
 t('US-07 and Ready moves on',()=>assert(B.ev('PL.idx')>i))}
t('US-08 FR-14 the same switch is in the settings, with the suggestions switch next to it',()=>{B.ev('closePlayer()');B.ev("go('plan')");const a=B.$('#app [data-act=ui][data-k=rtimer]'),b=B.$('#app [data-act=ui][data-k=arest]');assert(a&&b);assert.strictEqual(a.getAttribute('aria-pressed'),'true');assert.strictEqual(b.getAttribute('aria-pressed'),'true');assert(/Rest timer/.test(a.textContent));B.click(a);assert.strictEqual(B.ev('S.ui.rtimer'),false);assert.strictEqual(JSON.parse(B.storage()['iy.p.'+B.ev('S.id')]).ui.rtimer,false)});
t('the rest carries on under another view, and the Now button shows how long it has lasted',()=>{B.ev("go('today')");toFirstSet(B);if(B.ev('inRest()'))B.click('#player [data-act=restskip]');B.click('#player [data-act=pdone]');later(B,7);B.click('#player .phead [data-v=week]');B.ev('tick()');assert(B.ev('inRest()'));const b=B.$('#vsw [data-vswt]');assert(b&&!b.hidden&&b.textContent==='0:07',b&&b.textContent);B.click('#vsw [data-v=now]');assert(B.$('#readybtn'))});
t('no JavaScript errors so far (2)',()=>eq(B.errors,[]));

/* ================= 5. active rest ================= */
section('Suggestions for active rest, and logging them (US-09, US-10)');
const AR=B.ev('({A:AREST,own:AREST_OWN})');
t('FR-16 every option records what it is, its unit, a suggested amount for three levels, and whether it uses the grip',()=>{Object.keys(AR.A).forEach(id=>{const a=AR.A[id];assert(a[0]===null?!!AR.own[id]:B.ev(`!!EXD['${a[0]}']`),id);assert(['s','reps'].includes(a[1]));assert(a[2].length===3&&a[2][0]<=a[2][1]&&a[2][1]<=a[2][2]&&a[2][0]>0);assert.strictEqual(typeof a[3],'boolean');assert(B.ev(`arMuscles('${id}').main.length`)>=1,id+' muscles');assert(B.ev(`arName('${id}').length`)>3)})});
t('FR-16 a plank and a hang from the bar are among the options',()=>{assert(AR.A.plank&&AR.A.dead_hang);assert.strictEqual(AR.A.dead_hang[3],true);assert.strictEqual(B.ev("arEq('dead_hang')"),'bar')});
/* the rules, on every change of exercise of the first four weeks, for several people */
const RULES=`(function(){const out={n:0,with:0,bad:[]};for(let i=0;i<12;i++){const st=buildSteps(plan(i));let prev=null;st.forEach(s=>{if(s.t!=='set')return;if(prev&&prev.key!==s.x.key){const nx=s.x.e,pv=prev.e;const ids=restOptions(nx,pv,i);out.n++;if(ids.length)out.with++;
  if(ids.length>3)out.bad.push('more than three before '+nx.id);const nm=musclesOf(nx.id).main;const X=excluded();
  ids.forEach(id=>{const m=arMuscles(id).main;if(m.some(k=>nm.includes(k)))out.bad.push(id+' works the main muscles of '+nx.id);if(AREST[id][3]&&needsGrip(nx))out.bad.push(id+' uses the grip before '+nx.id);
    if(!has(arEq(id)))out.bad.push(id+' needs equipment this person does not have');if(AREST[id][0]&&X.has(AREST[id][0]))out.bad.push(id+' is ruled out by the health answers');if(AREST[id][0]===nx.id||AREST[id][0]===pv.id)out.bad.push(id+' repeats an exercise next to it')})}prev=s.x})}return out})()`;
const RP=[{eq:{}},{eq:{kb:true,bar:true,band:true,trx:true},kbs:[8,12]},{eq:{bar:true},exp:'vet',goals:['strength']},{eq:{kb:true},kbs:[8],cond:['bp'],lim:['knees','shoulders']},{eq:{bar:true,kb:true},kbs:[12],q:{preg:true}},{eq:{},age:'70',cond:['balance']}];
const ruleRuns=RP.map(o=>{const a=loadApp({lang:'en',now:WED});onboard(a,o);const r=a.ev(RULES);r.bar=!!o.eq.bar;r.hang=a.ev("restOptions(exOf('bw_sq'),exOf('pushup'),0)");r.errors=a.errors.slice();a.close();return r});
t('US-09 FR-17 no suggestion works the main muscles or the grip the next exercise needs, uses missing equipment or ignores the health answers',()=>{ruleRuns.forEach((r,i)=>{eq(r.bad,[],'person '+i);assert(r.n>=20,'only '+r.n+' changes of exercise');eq(r.errors,[])})});
t('US-09 most changes of exercise get a suggestion, and never more than three',()=>ruleRuns.forEach((r,i)=>assert(r.with>=r.n*0.6,`person ${i}: ${r.with} of ${r.n}`)));
t('US-09 a hang from the bar is never offered before pull-ups, and only to a person who has a bar',()=>{const a=loadApp({lang:'en',now:WED});onboard(a,{eq:{bar:true}});['pullup','chinup','scap_neg','pullup_w'].forEach(id=>assert(!a.ev(`restOptions(exOf('${id}'),exOf('pushup'),0)`).includes('dead_hang'),id));
  let got=false;for(let k=0;k<7;k++)if(a.ev(`restOptions(exOf('bw_sq'),exOf('pushup'),${k})`).includes('dead_hang'))got=true;assert(got,'a hang is offered before squats');a.ev("S.profile.eq.bar=false");for(let k=0;k<7;k++)assert(!a.ev(`restOptions(exOf('bw_sq'),exOf('pushup'),${k})`).includes('dead_hang'));a.close()});
t('US-09 a plank is not offered before an exercise that trains the abs, and is offered before squats',()=>{assert(!B.ev("restOptions(exOf('hollow'),exOf('pushup'),0)").includes('plank'));let got=false;for(let k=0;k<7;k++)if(B.ev(`restOptions(exOf('bw_sq'),exOf('pullup'),${k})`).includes('plank'))got=true;assert(got)});
t('US-09 while a doctor\'s clearance is pending only steadying holds are suggested',()=>{const a=loadApp({lang:'en',now:WED});onboard(a,{q:{chest:true},eq:{bar:true,kb:true},kbs:[8]});assert.strictEqual(a.ev('healthLevel()'),'clearance');const ids=a.ev("restOptions(exOf('chair_sq'),exOf('wall_pu'),0)");ids.forEach(id=>assert.strictEqual(AR.A[id][4],true,id));a.close()});
t('US-09 FR-18 the suggestions can be switched off',()=>{B.ev('S.ui.arest=false');eq(B.ev("restOptions(exOf('bw_sq'),exOf('pushup'),0)"),[]);B.ev('S.ui.arest=true');assert(B.ev("restOptions(exOf('bw_sq'),exOf('pushup'),0)").length>=1)});
/* on the screen */
const between=toBetween(B);
t('US-09 after the last set of an exercise, before the next one, the rest screen offers one to three options',()=>{assert(between,'no rest between two exercises was reached');const o=B.$$('#xopts .xopt');assert(o.length>=1&&o.length<=3);assert(/While you rest, if you like/.test(B.text('#xopts')))});
t('US-09 each option has a name, a suggested time or count, a figure and one button',()=>B.$$('#xopts .xopt').forEach(o=>{assert(o.querySelector('b').textContent.length>3);assert(/^\d+ (seconds|reps)$/.test(o.querySelector('.xamt').textContent.trim()),o.querySelector('.xamt').textContent);assert(o.querySelector('.figbox'));const b=o.querySelectorAll('[data-act=xlog]');assert.strictEqual(b.length,1);assert(/Did it/.test(b[0].textContent))}));
t('US-09 resting with no extra is an equal choice: Ready is the main button and the options say they are optional',()=>{const pr=B.$$('#player .pmain .primary').filter(e=>!e.closest('[hidden]'));assert.strictEqual(pr.length,1);assert.strictEqual(pr[0].id,'readybtn');assert(/Simply resting is just as good/.test(B.text('#xopts')));const kids=shown(B,'#player .pmain');assert(kids.indexOf(B.$('#readybtn'))<kids.indexOf(B.$('#xopts')),'Ready comes first')});
const xid=B.$('#xopts .xopt').dataset.x,xv=+B.$('#xopts .xopt [data-act=xlog]').dataset.v,xstep=AR.A[xid][1]==='s'?5:1;
B.click('#xopts .xopt [data-act=xlog]');
t('US-10 FR-19 one tap logs the extra with its duration or count',()=>{eq(B.ev('cur().extras.map(x=>[x.id,x.v])'),[[xid,xv]]);assert(B.$(`#xopts .xopt[data-x="${xid}"]`).classList.contains('done'));assert(/^Logged: /.test(B.text('#toast')))});
t('US-10 a second tap corrects the amount, so it never takes more than two',()=>{B.click(`#xopts .xopt[data-x="${xid}"] [data-act=xadj][data-v="1"]`);eq(B.ev('cur().extras.map(x=>[x.id,x.v])'),[[xid,xv+xstep]]);assert.strictEqual(B.text(`#xopts .xopt[data-x="${xid}"] output`),String(xv+xstep));B.click(`#xopts .xopt[data-x="${xid}"] [data-act=xadj][data-v="-1"]`);eq(B.ev('cur().extras.map(x=>[x.id,x.v])'),[[xid,xv]])});
t('US-10 an extra logged by mistake can be removed, with a button that has a name',()=>{const d=B.$(`#xopts .xopt[data-x="${xid}"] [data-act=xdrop]`);assert(d.getAttribute('aria-label')==='Remove');B.click(d);eq(B.ev('cur().extras'),[]);B.click(`#xopts .xopt[data-x="${xid}"] [data-act=xlog]`);eq(B.ev('cur().extras.map(x=>x.id)'),[xid])});
t('US-10 the logged extra is stored on the phone at once',()=>eq(JSON.parse(B.storage()['iy.p.'+B.ev('S.id')]).cur.extras.map(x=>[x.id,x.v]),[[xid,xv]]));
B.click('#player [data-act=restskip]');
const n0=B.ev('S.log.length');
B.click('#player [data-act=pdone]');B.ev('finishWorkout()');
t('US-10 FR-20 the extras appear in the session summary',()=>{assert(B.ev('!!PL.end'));const c=B.$('#finextras');assert(c);assert(/Extras while resting/.test(c.textContent));assert(c.textContent.includes(B.ev(`arName('${xid}')`)));assert(c.textContent.includes(String(xv)))});
t('US-10 the extras are part of the session record, and the option is remembered',()=>{assert.strictEqual(B.ev('S.log.length'),n0+1);eq(B.ev('S.log[S.log.length-1].x'),[{id:xid,v:xv}]);assert.strictEqual(B.ev(`S.xcount['${xid}']`),1);assert.strictEqual(B.ev(`S.xlast['${xid}']`),xv);assert.strictEqual(B.ev(`arAmount('${xid}')`),xv)});
t('US-07 FR-13 the average rest of each exercise is kept in its history',()=>{const h=B.ev("Object.values(S.hist).map(a=>a[a.length-1]).filter(e=>e.rest>0)");assert(h.length>=1);h.forEach(e=>assert(e.rest>=1&&e.rest<=3600))});
B.ev('closePlayer()');
t('US-10 FR-20 the extras appear in the history: Progress and the day\'s sheet',()=>{B.ev("go('progress')");const li=B.$('#app .facts li .logx');assert(li&&li.textContent.includes(B.ev(`arName('${xid}')`)));B.ev("go('week')");B.click('#weekdays .dayrow.today');assert(B.$('#sheetbg .logx').textContent.includes(String(xv)));B.click('#sheetbg [data-act=sheetclose]')});
t('no JavaScript errors and nothing sent over the network',()=>{eq(B.errors,[]);eq(B.net,[])});

/* ================= 6. both calendars ================= */
section('Persian and Gregorian dates (US-11)');
t('FR-21 the Persian date is right on every day from 2000 to 2060, compared with the system\'s own Persian calendar',()=>{const {toJalali}=require(path.join(ROOT,'js/dates.js'));const f=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'});let n=0;
  for(let ms=Date.UTC(2000,0,1);ms<Date.UTC(2061,0,1);ms+=864e5){const d=new Date(ms);const p=f.formatToParts(d);const v=k=>+p.find(x=>x.type===k).value;const j=toJalali(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate());if(j.y!==v('year')||j.m!==v('month')||j.day!==v('day'))assert.fail(d.toISOString().slice(0,10)+' gives '+JSON.stringify(j));n++}assert(n>22000)});
t('US-11 both dates are right across Nowruz, the Gregorian new year and leap years',()=>{const J=d=>A.ev(`(function(){const p=jParts('${d}');return[p.y,p.m,p.day]})()`);
  eq(J('2026-03-20'),[1404,12,29]);eq(J('2026-03-21'),[1405,1,1]);eq(J('2025-03-20'),[1403,12,30]);eq(J('2025-03-21'),[1404,1,1]);eq(J('2026-12-31'),[1405,10,10]);eq(J('2027-01-01'),[1405,10,11]);eq(J('2024-02-29'),[1402,12,10]);eq(J('2028-02-29'),[1406,12,10]);eq(J('2029-03-19'),[1407,12,29]);eq(J('2029-03-20'),[1408,1,1])});
t('US-11 FR-21 in English the Gregorian date comes first, then the Persian date with its month name in Latin letters',()=>{assert.strictEqual(A.ev("dualDate('2026-12-19')"),'19 Dec 2026 (28 Azar 1405)');assert.strictEqual(A.ev("dualDate('2026-03-21',{long:true})"),'21 March 2026 (1 Farvardin 1405)');assert.strictEqual(A.ev("dualDate('2027-01-01',{year:false})"),'1 Jan (11 Dey)')});
const F=loadApp({lang:'fa',voices:[FA],now:WED});onboard(F,{lang:'fa',name:'مریم',eq:{kb:true,bar:true},kbs:[8,12]});clock(F);
t('US-11 FR-21 in Farsi the Persian date comes first, with Persian digits and month names; the Gregorian date follows in Farsi',()=>{assert.strictEqual(F.ev("dualDate('2026-12-19')"),'۲۸ آذر ۱۴۰۵ (۱۹ دسامبر ۲۰۲۶)');assert.strictEqual(F.ev("dualDate('2026-03-21')"),'۱ فروردین ۱۴۰۵ (۲۱ مارس ۲۰۲۶)')});
t('the twelve months of both calendars are named in both languages, each in its own script',()=>{const m=A.ev('({J:J_MONTHS,G:G_MONTHS})');assert.strictEqual(m.J.length,12);assert.strictEqual(m.G.length,12);m.J.concat(m.G).forEach(x=>{assert(/^[A-Za-z]+$/.test(x[0]),x[0]);assert(/^[؀-ۿ]+$/.test(x[1]),x[1])})});
/* a date on a screen: every Gregorian date has the Persian one next to it, and the other way round */
const GM='(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*',JM='(?:Farvardin|Ordibehesht|Khordad|Tir|Mordad|Shahrivar|Mehr|Aban|Azar|Dey|Bahman|Esfand)';
const JF='(?:فروردین|اردیبهشت|خرداد|تیر|مرداد|شهریور|مهر|آبان|آذر|دی|بهمن|اسفند)',GF='(?:ژانویه|فوریه|مارس|آوریل|مه|ژوئن|ژوئیه|اوت|سپتامبر|اکتبر|نوامبر|دسامبر)';
function bothCalendars(a,root,what,fa){const txt=visibleText(a.w,a.$(root)).replace(/\s+/g,' ');const first=fa?new RegExp('[۰-۹]{1,2} '+JF+'(?![؀-ۿ])','g'):new RegExp('\\b\\d{1,2} '+GM+'\\b','g');const other=fa?new RegExp('[۰-۹]{1,2} '+GF):new RegExp('\\d{1,2} '+JM);
  let m,n=0;while((m=first.exec(txt))){n++;const near=txt.slice(Math.max(0,m.index-60),m.index+90);assert(other.test(near),what+': "'+m[0]+'" is shown without the other calendar: "'+near+'"')}return n}
B.ev("S.acts.push({d:'2026-12-15',type:'walk',min:30});S.prs.push({d:'2026-12-16',t:['Glute bridge: 15','پل باسن: ۱۵']});save()");
t('US-11 the week shows both calendars: its span, and every day',()=>{B.ev("go('week')");assert.strictEqual(B.text('#weekrange').split(' · ')[0],'14 Dec – 20 Dec (23 Azar – 29 Azar)');const rows=B.$$('#weekdays .dayrow .dual');assert.strictEqual(rows.length,7);assert.strictEqual(rows[2].querySelector('.d1').textContent,'16 Dec');assert.strictEqual(rows[2].querySelector('.d2').textContent,'25 Azar');assert(bothCalendars(B,'#app','week')>=7)});
t('US-11 the month is headed in both calendars, and every day cell carries both day numbers',()=>{B.ev("go('month')");assert(B.text('#monthhead h1').startsWith('December 2026'));assert.strictEqual(B.text('#month2'),'Azar – Dey 1405');const cells=B.$$('#mgrid .mcell:not(.empty)');assert.strictEqual(cells.length,31);cells.forEach((c,i)=>{assert.strictEqual(+c.querySelector('b').textContent,i+1);const j=A.ev(`jParts('${c.dataset.d}').day`);assert.strictEqual(+c.querySelector('small.d2').textContent,j);assert(new RegExp('^'+(i+1)+' December \\('+j+' (Azar|Dey)\\):').test(c.getAttribute('aria-label')),c.getAttribute('aria-label'))})});
t('US-11 a day\'s sheet is headed with both dates',()=>{B.click('#mgrid .mcell.today');const h=B.text('#sheetbg h2');assert(/^Wednesday, 16 December 2026 ?\(?25 Azar 1405/.test(h.replace(/\s+/g,' ')),h);assert.strictEqual(B.$('#sheetbg h2 .d2').textContent,'25 Azar 1405');B.click('#sheetbg [data-act=sheetclose]')});
t('US-11 the history in Progress shows both dates: sessions, activities and records',()=>{B.ev("go('progress')");const d=B.$$('#app .facts .dual');assert(d.length>=3,'dates found: '+d.length);d.forEach(x=>{assert(/^\d{1,2} [A-Z][a-z]{2} 2026$/.test(x.querySelector('.d1').textContent),x.textContent);assert(new RegExp('^\\d{1,2} '+JM+' 1405$').test(x.querySelector('.d2').textContent),x.textContent)});assert(bothCalendars(B,'#app','progress')>=3)});
t('US-11 the History tab of an exercise shows both dates',()=>{B.ev("go('today')");B.ev("S.hist[plan().secs.flatMap(s=>s.ex||[])[0].e.id]=[{d:'2026-03-20',reps:[8,8],eff:'solid'},{d:'2026-03-21',reps:[9,8],eff:'solid'}];save()");toFirstSet(B);B.click('#player [data-act=ptab][data-v=hist]');const li=B.$$('#exhist li');assert.strictEqual(li.length,2);assert.strictEqual(li[0].querySelector('.d1').textContent,'21 Mar');assert.strictEqual(li[0].querySelector('.d2').textContent,'1 Farvardin');assert.strictEqual(li[1].querySelector('.d2').textContent,'29 Esfand');assert(/Last time: 9, 8/.test(B.text('#pp-hist')));B.ev('closePlayer()')});
t('US-11 every date on Today, Week, Month, Progress and Me has the other calendar next to it',()=>{['today','week','month','progress','plan'].forEach(v=>{B.ev(`go('${v}')`);bothCalendars(B,'#app',v);assertEnglishOnly(B,B.$('#app'),v)})});
F.ev("S.log.push({d:'2026-12-14',n:['Full body A','تمام بدن الف'],i:0,sets:9,dur:30,light:false,bal:false,x:[{id:'plank',v:30}]});S.acts.push({d:'2026-12-15',type:'walk',min:30});S.n=1;save()");
t('US-11 in Farsi the week puts the Persian date first on every day',()=>{F.ev("go('week')");const rows=F.$$('#weekdays .dayrow .dual');assert.strictEqual(rows.length,7);assert.strictEqual(rows[2].querySelector('.d1').textContent,'۲۵ آذر');assert.strictEqual(rows[2].querySelector('.d2').textContent,'۱۶ دسامبر');assert.strictEqual(F.text('#weekrange').split(' · ')[0],'۲۳ آذر – ۲۹ آذر (۱۴ دسامبر – ۲۰ دسامبر)');assertFarsiOnly(F,F.$('#app'),'week');assert(bothCalendars(F,'#app','week',true)>=7)});
t('US-11 in Farsi the month is the Persian month, headed in both calendars, with the Gregorian day small in every cell',()=>{F.ev("go('month')");assert(F.text('#monthhead h1').startsWith('آذر ۱۴۰۵'));assert.strictEqual(F.text('#month2'),'نوامبر – دسامبر ۲۰۲۶');const cells=F.$$('#mgrid .mcell:not(.empty)');assert.strictEqual(cells.length,30);assert.strictEqual(cells[0].querySelector('b').textContent,'۱');assert.strictEqual(cells[0].querySelector('small.d2').textContent,'۲۲');assert.strictEqual(F.$('#mgrid .mcell.today small.d2').textContent,'۱۶');assertFarsiOnly(F,F.$('#app'),'month')});
t('US-11 in Farsi the history and the day\'s sheet show both dates, with no Latin letters or Western digits',()=>{F.ev("go('progress')");const d=F.$$('#app .facts .dual');assert(d.length>=2);assert.strictEqual(d[0].querySelector('.d1').textContent,'۲۳ آذر ۱۴۰۵');assert.strictEqual(d[0].querySelector('.d2').textContent,'۱۴ دسامبر ۲۰۲۶');assert(/پلانک ۳۰ ثانیه/.test(F.text('#app .logx')));assertFarsiOnly(F,F.$('#app'),'progress');assert(bothCalendars(F,'#app','progress',true)>=2);
  F.ev("go('week')");F.click('#weekdays .dayrow.done');assert(/۲۳ آذر ۱۴۰۵/.test(F.text('#sheetbg h2')));assert.strictEqual(F.$('#sheetbg h2 .d2').textContent,'۱۴ دسامبر ۲۰۲۶');assertFarsiOnly(F,F.$('#sheetbg'),'day sheet');F.click('#sheetbg [data-act=sheetclose]')});

/* ================= 7. Farsi: the new screens ================= */
section('The new screens in Farsi (one language at a time)');
F.ev("go('today')");toFirstSet(F);
t('the exercise screen and its three tabs are entirely in Farsi',()=>{eq(F.$$('#player .ptabs [role=tab]').map(b=>b.textContent.trim()),['روش','تنظیم','سابقه']);assertFarsiOnly(F,F.$('#player'),'exercise');['how','adjust','hist'].forEach(k=>{F.click(`#player [data-act=ptab][data-v=${k}]`);assertFarsiOnly(F,F.$('#player'),'tab '+k)})});
F.click('#player [data-act=pdone]');
t('the rest screen is entirely in Farsi, with and without the timer',()=>{assert(/آماده‌ام/.test(F.text('#readybtn')));assert.strictEqual(F.text('#restel'),'۰:۰۰');assertFarsiOnly(F,F.$('#player'),'rest');F.click('#player [data-act=rtimer]');assert(F.$('#restnum'));assertFarsiOnly(F,F.$('#player'),'rest with timer');F.ev('PL.rest=1;tick()');assert(F.$('#restover'));assertFarsiOnly(F,F.$('#player'),'rest over');F.click('#player [data-act=rtimer]')});
{const ok=toBetween(F);
 t('the suggestions and a logged extra are entirely in Farsi',()=>{assert(ok);assert(/در زمان استراحت/.test(F.text('#xopts')));assertFarsiOnly(F,F.$('#player'),'between');F.click('#xopts .xopt [data-act=xlog]');assertFarsiOnly(F,F.$('#player'),'logged');assertFarsiOnly(F,F.$('#toast'),'toast')})}
toCooldown(F);
t('the cooldown, with what each stretch is for, is entirely in Farsi',()=>{assert(F.$$('#player .checklist [data-stretch]').length>=3);assert(/^برای: /.test(F.text('#player .checklist [data-stretch] .forwhat')));assert(/برای آنچه امروز تمرین کردید/.test(F.text('#cooltoday')));assertFarsiOnly(F,F.$('#player'),'cooldown')});
F.click('#player [data-act=secok]');
t('the summary with the extras is entirely in Farsi',()=>{assert(F.ev('!!PL.end'));assert(F.$('#finextras'));assertFarsiOnly(F,F.$('#player'),'finish')});
F.ev('closePlayer()');F.ev("go('plan')");
t('the two new settings are in Farsi',()=>{assert(/زمان‌سنج استراحت/.test(F.text('#app [data-k=rtimer]')));assert(/زمان استراحت/.test(F.text('#app [data-k=arest]')));assertFarsiOnly(F,F.$('#app'),'me')});
t('no JavaScript errors in Farsi, and nothing sent over the network',()=>{eq(F.errors,[]);eq(F.net,[])});
F.close();

/* ================= 8. figures on the screens ================= */
section('Figures: only reviewed ones are shown (US-03, US-04)');
t('FR-07 every exercise in today\'s list shows its own reviewed figure',()=>{A.ev("go('today')");const rows=A.$$('#daylist .exrow .figbox');assert(rows.length>=4);rows.forEach(b=>{assert(A.ev(`IYFigure.approved('${b.dataset.fig}')`));assert(b.querySelector(`canvas.posecv[data-pose="${b.dataset.fig}"]`))})});
t('FR-08 an exercise whose figure is not reviewed gets the neutral flat figure, never another exercise\'s picture',()=>{const id=A.$('#daylist .exrow .figbox').dataset.fig;A.ev(`window.__ap=IYFIG.approved['${id}'];delete IYFIG.approved['${id}'];render()`);const b=A.$(`#daylist .figbox[data-fig="${id}"]`);assert(b);assert(!b.querySelector('canvas'),'a posed figure is still shown');assert(b.querySelector('svg.fig'));assert(b.querySelector('use.hot'),'its muscles are still lit');
  const p=A.ev(`figPair('${id}',0)`);assert(!/canvas/.test(p));assert(/Main muscles:/.test(p));A.ev(`IYFIG.approved['${id}']=window.__ap;render()`);assert(A.$(`#daylist .figbox[data-fig="${id}"] canvas.posecv`))});
t('US-04 FR-09 on the exercise screen the worked muscles are named in words under the figure, main and supporting apart',()=>{toFirstSet(A);const id=A.ev('curStep().s.x.e.id');const p=A.$('#player .pmain .figpair');assert.strictEqual(p.dataset.fig,id);const m=A.ev(`musclesOf('${id}')`);m.main.forEach(g=>assert(p.querySelector('.fignames p').textContent.includes(A.ev(`MUSCLES['${g}'][0]`))));assert(p.querySelector('.mkey.hot'));if(m.sup.length)assert(p.querySelector('.mkey.warm'));A.ev('closePlayer()')});
t('the hang from the bar has its own figure and muscles, for the rest screen',()=>{assert(A.ev("IYFigure.approved('dead_hang')"));eq(A.ev("musclesOf('dead_hang').main"),['forearms','lats']);assert(/data-pose="dead_hang"/.test(A.ev("figThumb(arFig('dead_hang'))")))});
t('no JavaScript errors in the first profile',()=>eq(A.errors,[]));
A.close();B.close();

/* ================= 9. the update from 4.2.0 ================= */
section('Nothing is lost on update (US-12)');
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','v4.2.0.json'),'utf8'));
const old1=JSON.parse(FX.storage['iy.p.'+FX.people.first]),old2=JSON.parse(FX.storage['iy.p.'+FX.people.second]);
const U=loadApp({storage:FX.storage,voices:[EN,FA],now:WED});const after=U.storage();
t('the fixture is real 4.2.0 data: two people, a PIN, progress, goals and a closed figures card',()=>{assert.strictEqual(FX.version,'4.2.0');const d=JSON.parse(FX.storage['iy.device']);assert.strictEqual(d.dv,4);assert.strictEqual(d.ver,'4.2.0');assert.strictEqual(d.profiles.length,2);assert(old1.log.length>=1);assert(old1.profile.goals.length>=1);assert(!('rtimer' in old1.ui));assert(!old1.seen.includes('4.3'))});
t('US-12 4.3 opens data saved by 4.2.0 with no errors and does not ask the setup questions again',()=>{eq(U.errors,[]);assert(U.$('#ob').hidden);assert(!U.$('#picker').hidden)});
const NEW43=['coolLast','ui.arest','ui.rtimer','xcount','xlast'];
t('US-12 FR-22 every value stored by 4.2.0 is unchanged and nothing is removed',()=>{const out=[];eq(Object.keys(after).filter(k=>k!=='iy.bak').sort(),Object.keys(FX.storage).sort());for(const k of Object.keys(FX.storage))deepKept(JSON.parse(FX.storage[k]),JSON.parse(after[k]),k,out);eq(out.filter(x=>!/^iy\.(device\.(ver|dv)|p\.[^.]+\.dv):/.test(x)),[])});
t('FR-22 the update only adds the new settings, with their defaults',()=>{[FX.people.first,FX.people.second].forEach(id=>{const added=[];addedKeys(JSON.parse(FX.storage['iy.p.'+id]),JSON.parse(after['iy.p.'+id]),'',added);eq(added.map(k=>k.slice(1)).sort(),NEW43);const p=JSON.parse(after['iy.p.'+id]);assert.strictEqual(p.ui.arest,true);eq(p.coolLast,[]);eq(p.xlast,{});eq(p.xcount,{});assert.strictEqual(p.dv,5)});const added=[];addedKeys(JSON.parse(FX.storage['iy.device']),JSON.parse(after['iy.device']),'',added);eq(added,[])});
t('US-08 people who already use the app keep the rest timer switched on',()=>{[FX.people.first,FX.people.second].forEach(id=>assert.strictEqual(JSON.parse(after['iy.p.'+id]).ui.rtimer,true))});
t('FR-22 the version markers are raised and an untouched copy of the 4.2.0 data is kept on the phone',()=>{const d=JSON.parse(after['iy.device']);assert.strictEqual(d.dv,5);assert.strictEqual(d.ver,'4.4.0');const b=JSON.parse(after['iy.bak']);assert.strictEqual(b.dv,4);assert.strictEqual(b.from,'4.2.0');for(const k of Object.keys(FX.storage))assert.strictEqual(b.data[k],FX.storage[k],k)});
pick(U,FX,'first');
t('US-12 her name, plan, goals, targets, badges and history are as she left them',()=>{assert.strictEqual(U.ev('S.profile.name'),old1.profile.name);assert.strictEqual(U.ev('S.n'),old1.n);assert.strictEqual(U.ev('S.log.length'),old1.log.length);eq(U.ev('goalsOf()'),old1.profile.goals);eq(U.ev('S.profile.ms'),old1.profile.ms);eq(U.ev('S.msDone'),old1.msDone);eq(U.ev('Object.keys(S.badges).sort()'),Object.keys(old1.badges).sort());eq(U.ev('S.hist'),old1.hist);assert(U.$('#daylist'))});
t('US-12 a person coming from 4.2 is told once what is new, in her language',()=>{const n=U.$('#news43');assert(n);assert(/Ready/.test(n.textContent));assert(/still on for you/.test(n.textContent));assert(/both calendars/.test(n.textContent));assert(/Everything you entered is still here/.test(n.textContent));assertEnglishOnly(U,n,'news43');assert(!U.$('#news42')&&!U.$('#news41')&&!U.$('#news'))});
t('US-12 past sessions still show in the history, now with both dates',()=>{U.ev("go('progress')");const d=U.$$('#app .facts .dual');assert(d.length>=old1.log.slice(-8).length);d.forEach(x=>{assert(/\d{4}$/.test(x.querySelector('.d1').textContent));assert(/1[34]\d\d$/.test(x.querySelector('.d2').textContent))});U.ev("go('today')")});
U.click('#news43 [data-act=news43ok]');
t('US-12 "Got it" closes the card for good and stores only that',()=>{assert(!U.$('#news43'));U.ev('render()');assert(!U.$('#news43'));const a=JSON.parse(U.storage()['iy.p.'+FX.people.first]);eq(a.seen,old1.seen.concat('4.3'));const out=[];deepKept(old1,Object.assign({},a,{seen:old1.seen,updated:old1.updated,dv:old1.dv}),'p',out);eq(out,[])});
t('US-08 her workout runs with the timer as before, and now waits at zero',()=>{toFirstSet(U);U.click('#player [data-act=pdone]');assert(U.ev('PL.rest')>0);assert(U.$('#restnum'));const i=U.ev('PL.idx');U.ev('PL.rest=1;tick()');assert.strictEqual(U.ev('PL.idx'),i);assert(U.$('#restover'));U.click('#player [data-act=restskip]');assert(U.ev('PL.idx')>i);U.ev('closePlayer()')});
const stored43=U.storage();U.close();
const U2=loadApp({storage:stored43,voices:[EN,FA],now:WED});pick(U2,FX,'second');
t('US-12 the second person gets the card in his language, with no Latin letters',()=>{assert.strictEqual(U2.ev('S.lang'),'fa');const n=U2.$('#news43');assert(n);assertFarsiOnly(U2,n,'news43');assert(/آماده‌ام/.test(n.textContent));eq(U2.ev('goalsOf()'),old2.profile.goals);assert.strictEqual(U2.ev('S.n'),old2.n)});
U2.click('#news43 [data-act=news43ok]');const stored43b=U2.storage();U2.close();
{const U3=loadApp({storage:stored43b,voices:[EN,FA],now:WED});pick(U3,FX,'first');
 t('a second start shows no card to either person and changes nothing',()=>{assert(!U3.$('#news43')&&!U3.$('#news42')&&!U3.$('#news41')&&!U3.$('#news'));const s=U3.storage();for(const k of Object.keys(stored43b))if(k!=='iy.device')assert.strictEqual(s[k],stored43b[k],k);eq(U3.errors,[])});U3.close()}
{const R=loadApp({voices:[EN,FA],now:WED});
 t('US-12 a backup code made in 4.2.0 restores in 4.3 and is upgraded the same way',()=>{assert.strictEqual(R.ev(`restoreFrom(${JSON.stringify(FX.backup)})`),true);assert.strictEqual(R.ev('S.profile.name'),old1.profile.name);assert.strictEqual(R.ev('S.dv'),5);assert.strictEqual(R.ev('S.ui.rtimer'),true);assert(R.$('#news43'));eq(R.errors,[])});
 t('backup codes keep the same prefix, so a 4.3 backup can be read by 4.2',()=>assert(R.ev('backupCode()').startsWith('IY3.')));R.close()}
/* every earlier version can still be upgraded in one step */
['v4.1.0','v4.0.0','v3.1.0','v3.0.2'].forEach(v=>{const fx=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures',v+'.json'),'utf8'));const V=loadApp({storage:fx.storage,voices:[EN,FA],now:WED});const a=V.storage();
  t(`US-12 upgrading straight from ${v.slice(1)} keeps every value, keeps the timer on and opens a workout`,()=>{eq(V.errors,[]);const out=[];for(const k of Object.keys(fx.storage))deepKept(JSON.parse(fx.storage[k]),JSON.parse(a[k]),k,out);eq(out.filter(x=>!/^iy\.(device\.(ver|dv)|p\.[^.]+\.(dv|v)):/.test(x)),[]);
    const p=JSON.parse(a['iy.p.'+fx.people.first]);assert.strictEqual(p.dv,5);assert.strictEqual(p.ui.rtimer,true);assert.strictEqual(p.ui.arest,true);eq(p.coolLast,[]);pick(V,fx,'first');assert(!V.$('#news43'),'the older card comes first');V.click('#app [data-act=play]');assert(V.ev('PL.open'));assert(V.ev("plan().secs.find(s=>s.id==='cool').ids.length")>=3);V.ev('closePlayer()');eq(V.errors,[])});
  V.close()});
/* Rollback: version 4.2.0 must be able to read what 4.3 stores. Needs the 4.2.0 code in a folder:
   git worktree add /tmp/iy420 v4.2.0 && IRON_YEARS_PREV42=/tmp/iy420 npm test */
if(process.env.IRON_YEARS_PREV42&&fs.existsSync(process.env.IRON_YEARS_PREV42)){
  /* data that 4.3 has really worked with: a finished session with an extra, a remembered cooldown and recorded rests */
  const W=loadApp({storage:stored43b,voices:[EN,FA],now:WED});pick(W,FX,'first');clock(W);const nW=W.ev('S.n');toFirstSet(W);W.click('#player [data-act=pdone]');later(W,40);W.click('#player [data-act=restskip]');
  if(toBetween(W))W.click('#xopts .xopt [data-act=xlog]');toCooldown(W);W.click('#player [data-act=secok]');const used=W.ev('JSON.stringify({n:S.n,log:S.log.length,x:S.log[S.log.length-1].x||[],cool:S.coolLast.length})');W.ev('closePlayer()');const stored=W.storage();W.close();
  t('the 4.3 session used for the rollback check has an extra, a remembered cooldown and one more session',()=>{const u=JSON.parse(used);assert.strictEqual(u.n,nW+1);assert(u.x.length>=1);assert.strictEqual(u.cool,1)});
  const O=loadApp({root:process.env.IRON_YEARS_PREV42,storage:stored,voices:[EN,FA],now:WED});
  t('rollback: version 4.2.0 opens data saved by 4.3 with no errors, plan and progress intact, and a workout can start',()=>{assert.strictEqual(O.ev('VERSION'),'4.2.0');eq(O.errors,[]);assert(O.$('#ob').hidden);O.click(`#picker [data-act=pick][data-id="${FX.people.first}"]`);if(!O.$('#pinlayer').hidden)FX.pin.split('').forEach(d=>O.click(`#pinlayer [data-act=pin][data-v="${d}"]`));
    assert.strictEqual(O.ev('S.n'),nW+1);assert.strictEqual(O.ev('S.log.length'),old1.log.length+1);eq(O.ev('goalsOf()'),old1.profile.goals);assert(O.$('#daylist'));O.ev("go('progress')");O.ev("go('week')");O.ev("go('today')");O.click('#app [data-act=play]');assert(O.ev('PL.open'));O.ev('closePlayer()');eq(O.errors,[])});
  O.close()}
else console.log('  (rollback check skipped: set IRON_YEARS_PREV42 to a folder with the 4.2.0 code)');

console.log('\n'+(fails.length?fails.length+' FAILED, ':'')+pass+' checks passed'+(fails.length?'':' — all good'));
process.exit(fails.length?1:0);
