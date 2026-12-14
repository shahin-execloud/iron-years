/* Iron Years 4.0: automated checks for the programme views and the new look.
   Each check is named after the requirement it proves (US-2xx, FR-2xx, NFR-xx). Run with: npm test */
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const {loadApp,voice,visibleText,ROOT}=require('./harness');

let pass=0;const fails=[];
function t(name,fn){try{fn();pass++;if(process.env.VERBOSE)console.log('  ok  '+name)}catch(e){fails.push(name);console.log('FAIL  '+name+'\n      '+String(e&&e.message||e).split('\n').slice(0,4).join('\n      '))}}
const sortKeys=o=>Array.isArray(o)?o.map(sortKeys):o&&typeof o==='object'?Object.keys(o).sort().reduce((r,k)=>(r[k]=sortKeys(o[k]),r),{}):o;
function eq(a,b,m){assert.strictEqual(JSON.stringify(sortKeys(a),null,1),JSON.stringify(sortKeys(b),null,1),m)}
const section=s=>console.log('\n'+s);
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const EN=voice('Test English Voice','en-GB'),FA=voice('Test Farsi Voice','fa-IR');
const WED='2026-12-16T10:00:00';                       /* a Wednesday: Monday 14 to Sunday 20 December 2026; 25 Azar 1405 */

function onboard(a,o){o=Object.assign({lang:'en',name:'Sam',age:'40',exp:'some',coach:'calm',eq:{},cond:[],q:{},days:3,mins:45},o||{});
  a.w.__o=o;a.ev(`(function(o){OB.lang=o.lang;Object.assign(OB.profile,{name:o.name,age:o.age,exp:o.exp,goal:GOALS[0][0],days:o.days,mins:o.mins,coach:o.coach});
    OB.profile.health.q=o.q;OB.profile.health.cond=o.cond;Object.assign(OB.profile.eq,o.eq);if(o.voice)Object.assign(OB.voice,o.voice);if(o.ui)Object.assign(OB.ui,o.ui);finishOB()})(window.__o)`)}
function toFirstSet(a){if(!a.ev('PL.open'))a.click('[data-act=play]');for(let i=0;i<20&&a.ev("curStep().s.t")!=='set';i++)a.click('#player [data-act=secok]')}
function assertFarsiOnly(a,el,what){const txt=visibleText(a.w,el);const m=txt.match(/[A-Za-z]{2,}[^؀-ۿ]{0,20}/);assert(!m,what+': Latin text on a Farsi screen: "'+(m&&m[0])+'"');const d=txt.match(/[0-9]+/);assert(!d,what+': Western digit on a Farsi screen: "'+(d&&d[0])+'" in "'+txt.slice(Math.max(0,txt.indexOf(d&&d[0])-30),txt.indexOf(d&&d[0])+20)+'"')}
function assertEnglishOnly(a,el,what){const txt=visibleText(a.w,el);const m=txt.match(/[؀-ۿ]+/);assert(!m,what+': Persian text on an English screen: "'+(m&&m[0])+'"')}
function swipe(a,sel,dx){const el=a.$(sel);const mk=(type,x)=>{const e=new a.w.Event(type,{bubbles:true});Object.defineProperty(e,'changedTouches',{value:[{clientX:x,clientY:300}]});Object.defineProperty(e,'touches',{value:[]});return e};el.dispatchEvent(mk('touchstart',200));el.dispatchEvent(mk('touchend',200+dx))}
const labels=(a,sel)=>a.$$(sel+' button').map(b=>b.querySelector('span').textContent);
const pressed=(a,sel)=>(a.$(sel+' button[aria-pressed=true]')||{dataset:{}}).dataset.v;
const tick=(a,n)=>{for(let i=0;i<n;i++)a.ev('tick()')};

/* ================= 1. the switcher and the four views ================= */
section('View switcher (US-205)');
const A=loadApp({voices:[EN,FA],now:WED});
onboard(A,{eq:{kb:true,band:true}});
t('the fixed test day is Wednesday 16 December 2026',()=>assert.strictEqual(A.ev('today()'),'2026-12-16'));
t('FR-201 the Today tab shows one switcher with four labelled options',()=>{assert(!A.$('#vsw').hidden);eq(labels(A,'#vsw'),['Now','Today','Week','Month'])});
t('FR-201 Today is selected to start with',()=>assert.strictEqual(pressed(A,'#vsw'),'today'));
t('FR-214 every option has an icon and a word',()=>A.$$('#vsw button').forEach(b=>{assert(b.querySelector('svg'));assert(b.querySelector('span').textContent.trim().length>1)}));
A.click('#vsw [data-v=week]');
t('US-205 one tap moves to Week',()=>{assert(A.$('#weekdays'));assert.strictEqual(pressed(A,'#vsw'),'week');assert.strictEqual(A.w.location.hash,'#week')});
A.click('#vsw [data-v=month]');
t('US-205 one tap moves to Month',()=>{assert(A.$('#mgrid'));assert.strictEqual(pressed(A,'#vsw'),'month');assert.strictEqual(A.w.location.hash,'#month')});
A.click('#vsw [data-v=today]');
t('US-205 one tap moves back to Today',()=>{assert(A.$('#daylist'));assert.strictEqual(A.w.location.hash,'#today')});
t('FR-201 the switcher is not shown on the other tabs',()=>{A.ev("go('progress')");assert(A.$('#vsw').hidden);A.ev("go('today')");assert(!A.$('#vsw').hidden)});
t('FR-201 the selected view is remembered while the app is open',()=>{A.click('#vsw [data-v=week]');A.ev("go('library')");const href=A.$('.tabs a[data-tab=today]').getAttribute('href');assert.strictEqual(href,'#week');A.ev("go('week')");assert(A.$('#weekdays'));assert.strictEqual(A.$('.tabs a[data-tab=today]').getAttribute('href'),'#today');A.ev("go('today')")});
t('FR-214 the four bottom tabs keep their labels',()=>eq(A.$$('.tabs a span').map(s=>s.textContent),['Today','Progress','Learn','Me']));

section('Swipe and back (FR-202)');
t('FR-202 a swipe to the left moves to the next view',()=>{swipe(A,'#scroller',-120);assert.strictEqual(A.ev('pview'),'week');swipe(A,'#scroller',-120);assert.strictEqual(A.ev('pview'),'month')});
t('FR-202 a swipe to the right moves back',()=>{swipe(A,'#scroller',120);assert.strictEqual(A.ev('pview'),'week');swipe(A,'#scroller',120);assert.strictEqual(A.ev('pview'),'today')});
t('FR-202 a short or mostly vertical movement is not a swipe',()=>{swipe(A,'#scroller',-40);assert.strictEqual(A.ev('pview'),'today')});
t('FR-202 swiping past Month does nothing',()=>{A.ev("go('month')");swipe(A,'#scroller',-120);assert.strictEqual(A.ev('pview'),'month');A.ev("go('today')")});
t('FR-202 every view has its own address, so the back action returns to the previous view',()=>{A.ev("go('week')");A.ev("go('month')");A.w.location.hash='#week';A.ev('applyRoute()');assert(A.$('#weekdays'));A.ev("go('today')")});

section('Now view keeps its state (US-205, FR-203)');
A.click('#vsw [data-v=now]');
t('US-205 Now opens the current exercise page',()=>{assert(!A.$('#player').hidden);assert(A.ev('PL.open'));assert.strictEqual(A.w.location.hash,'#now')});
t('FR-201 the same switcher is on the Now view, with Now selected',()=>{eq(labels(A,'#player .vsw'),['Now','Today','Week','Month']);assert.strictEqual(pressed(A,'#player .vsw'),'now')});
toFirstSet(A);
t('FR-203 the exercise page keeps its controls, in the same order',()=>{const acts=A.$$('#player .pmain [data-act]').map(e=>e.dataset.act);const want=['pdec','pinc','pdone','coach','easier','harder','swap','ptip','pmore'];let i=-1;want.forEach(w=>{const k=acts.indexOf(w,i+1);assert(k>i,'missing or out of order: '+w+' in '+acts.join(','));i=k});assert(A.$('#player [data-act=pclose]'));assert(A.$('#player [data-act=pfinish]'))});
A.click('#player [data-act=pinc]');A.click('#player [data-act=pinc]');
const pend=A.text('#player .stepper output');
A.click('#player .phead [data-v=week]');
t('US-205 leaving Now for Week keeps the workout open underneath',()=>{assert(A.$('#player').hidden);assert(A.ev('PL.open'));assert(A.$('#weekdays'));assert.strictEqual(pressed(A,'#vsw'),'week')});
t('US-205 the Now option shows that a workout is under way',()=>assert(A.$('#vsw [data-v=now]').classList.contains('live')));
A.click('#vsw [data-v=now]');
t('US-205 returning to Now shows the exercise exactly as it was left',()=>{assert(!A.$('#player').hidden);assert.strictEqual(A.text('#player .stepper output'),pend)});
A.click('#player [data-act=pdone]');
const rest0=A.ev('PL.rest'),idx0=A.ev('PL.idx'),sets0=A.ev('JSON.stringify(cur().sets)');
t('a rest timer is running',()=>assert(rest0>20));
A.click('#player .phead [data-v=month]');tick(A,5);
t('FR-203 the rest timer keeps running while another view is shown',()=>{assert.strictEqual(A.ev('PL.rest'),rest0-5);assert(A.$('#mgrid'))});
t('US-205 the Now option shows the running timer',()=>{const b=A.$('#vsw [data-vswt]');assert(!b.hidden);assert.strictEqual(b.textContent,A.ev('fmt(PL.rest)'))});
swipe(A,'#scroller',120);swipe(A,'#scroller',120);swipe(A,'#scroller',120);
t('FR-202 swiping back from Month reaches Now again',()=>{assert(!A.$('#player').hidden);assert.strictEqual(A.ev('PL.idx'),idx0);assert.strictEqual(A.ev('JSON.stringify(cur().sets)'),sets0);assert.strictEqual(A.ev('PL.rest'),rest0-5)});
t('US-205 the hero button returns to the workout instead of restarting it',()=>{A.click('#player .phead [data-v=today]');assert(/Back to my workout/.test(A.text('#app .hero')));A.click('#app [data-act=play]');assert(!A.$('#player').hidden);assert.strictEqual(A.ev('PL.rest'),rest0-5)});
t('FR-202 the back action from Now returns to the view before it',()=>{A.w.location.hash='#today';A.ev('applyRoute()');assert(A.$('#player').hidden);assert(A.ev('PL.open'));A.w.location.hash='#now';A.ev('applyRoute()');assert(!A.$('#player').hidden);assert.strictEqual(A.ev('PL.idx'),idx0)});

/* ================= 2. the Next strip and the preview ================= */
section('Next strip and preview (US-201)');
const nxRest=A.ev("(()=>{const st=plSteps();const n=nextInfo(st,PL.idx,cur(),true);return n.s?{id:n.s.x.e.id,name:n.s.x.e.n,key:n.s.x.key,s:n.s.x.p.s,eq:tr(EQL[n.s.x.e.eq])}:null})()");
t('FR-204 the rest screen shows the Next strip',()=>{const s=A.text('#player #nextstrip');assert(/^Next:/.test(s));assert(s.includes(nxRest.name))});
t('FR-204 the strip gives sets and reps, and the equipment',()=>{const s=A.text('#player #nextstrip');assert(new RegExp(nxRest.s+' × \\d+–\\d+').test(s),s);assert(s.includes(nxRest.eq),s)});
t('FR-204 the strip has a picture of the exercise',()=>assert(A.$('#player #nextstrip svg')));
A.click('#player #nextstrip');
t('US-201 tapping the strip opens a preview of that exercise',()=>{assert(!A.$('#preview').hidden);assert.strictEqual(A.text('#preview h1'),nxRest.name)});
tick(A,3);
t('US-201 the preview does not end or change the current set',()=>{assert.strictEqual(A.ev('PL.idx'),idx0);assert.strictEqual(A.ev('JSON.stringify(cur().sets)'),sets0)});
t('US-201 the rest timer carries on under the preview and is shown on it',()=>{assert.strictEqual(A.ev('PL.rest'),rest0-8);const c=A.$('#pvtimer');assert(!c.hidden);assert(c.textContent.includes(A.ev('fmt(PL.rest)')))});
t('FR-204 the preview is read-only during a workout',()=>{assert(!A.$('#preview [data-act=pvstart]'));assert(!A.$('#preview [data-act=pdone]'));assert(/only a preview/.test(A.text('#preview')))});
t('FR-205 the preview has the Coach button and the sets, reps and equipment',()=>{assert(A.$('#preview [data-act=coach]'));const f=A.text('#pvfacts');assert(f.includes(nxRest.s+' ×'));assert(f.includes(nxRest.eq))});
A.click('#preview [data-act=coach]');
t('FR-205 the coach opens above the preview',()=>{assert(!A.$('#coach').hidden);assert.strictEqual(A.ev('CO.id'),nxRest.id)});
A.click('#coach [data-act=coclose]');
t('closing the coach returns to the preview',()=>{assert(A.$('#coach').hidden);assert(!A.$('#preview').hidden)});
A.click('#preview [data-act=pvclose]');
t('closing the preview returns to the workout',()=>{assert(A.$('#preview').hidden);assert(!A.$('#player').hidden)});
A.click('#player [data-act=restskip]');
const nxSet=A.ev("(()=>{const st=plSteps();const n=nextInfo(st,PL.idx,cur());return{cur:st[PL.idx].x.key,next:n.s?n.s.x.key:null,name:n.s?n.s.x.e.n:''}})()");
t('FR-204 the exercise screen shows the Next strip with a different exercise',()=>{assert(A.$('#player .pmain #nextstrip'));assert(nxSet.next&&nxSet.next!==nxSet.cur);assert(A.text('#player #nextstrip').includes(nxSet.name))});
t('FR-204 the strip sits below the exercise controls',()=>{const all=A.$$('#player .pmain>*');const i=all.findIndex(e=>e.classList.contains('ptools')),j=all.findIndex(e=>e.id==='nextstrip');assert(i>=0&&j>i)});
t('US-201 on the last exercise the strip says the workout is nearly finished',()=>{A.ev(`(()=>{const st=plSteps();const c=cur();let last=-1;st.forEach((s,i)=>{if(s.t==='set')last=i});st.forEach((s,i)=>{if(s.t==='set'&&i!==last&&s.x.key!==st[last].x.key){const e=setEntry(s.x.key);e.reps[s.i]=5}});PL.idx=last;PL.rest=0;renderPlayer()})()`);const el=A.$('#player #nextstrip');assert(el.classList.contains('end'));assert(/nearly finished/.test(el.textContent));assert(!el.dataset.act)});
A.ev('closePlayer()');
t('closing the workout returns to Today',()=>{assert(A.$('#player').hidden);assert(!A.ev('PL.open'));assert.strictEqual(A.w.location.hash,'#today');assert(A.$('#daylist'))});
A.close();

/* ================= 3. Today ================= */
section("Today's full programme (US-202)");
const B=loadApp({voices:[EN,FA],now:WED});
onboard(B,{eq:{kb:true,band:true},mins:60});
const secIds=B.ev('plan().secs.map(s=>s.id)');
t('FR-205 Today lists every part of the workout in order, from warm-up to cool-down',()=>{const names=B.ev('plan().secs.map(s=>tr(s.name))');eq(B.$$('#daylist .sec h3').map(h=>h.textContent),names);assert.strictEqual(secIds[0],'warm');assert.strictEqual(secIds[secIds.length-1],'cool')});
const exs=B.ev("plan().secs.flatMap(s=>(s.ex||[]).map(x=>({key:x.key,id:x.e.id,n:x.e.n,s:x.p.s,eq:tr(EQL[x.e.eq])})))");
t('FR-205 every exercise shows sets and reps, and its equipment',()=>{const rows=B.$$('#daylist .exrow');assert.strictEqual(rows.length,exs.length);rows.forEach((r,i)=>{const s=r.textContent;assert(s.includes(exs[i].n));assert(new RegExp(exs[i].s+' × \\d+–\\d+').test(s),s);assert(s.includes(exs[i].eq),s)})});
t('FR-205 before starting, the first part is marked and the rest are upcoming',()=>{assert(B.$('#daylist .sec.st-cur'));assert(/First/.test(B.text('#daylist .sec.st-cur')));assert.strictEqual(B.$$('#daylist .exrow.st-up').length,exs.length)});
t('NFR-09 every status is written in words, not shown by colour alone',()=>B.$$('#daylist .exrow').forEach(r=>assert(/Upcoming|Done|Now|First/.test(r.textContent))));
toFirstSet(B);const k1=B.ev('curStep().s.x.key');B.click('#player .phead [data-v=today]');
t('FR-205 the exercise being done is marked as current',()=>{const r=B.$('#daylist .exrow.st-cur');assert(r);assert.strictEqual(r.querySelector('[data-act=preview]').dataset.k,k1);assert(/Now/.test(r.textContent))});
t('FR-205 the finished warm-up is marked as done',()=>assert(/Done/.test(B.text('#daylist .sec.st-done'))));
B.ev(`(()=>{const x=findX('${k1}');const e=setEntry('${k1}');for(let i=0;i<x.p.s;i++)e.reps[i]=8;save();PL.idx=firstOpen(plSteps());render()})()`);
t('FR-205 an exercise with every set done is marked as done',()=>{const r=B.$$('#daylist .exrow').find(r=>r.querySelector('[data-act=preview]').dataset.k===k1);assert(r.classList.contains('st-done'));assert(/Done/.test(r.textContent))});
B.click('#daylist .exrow.st-up [data-act=preview]');
t('US-202 tapping an exercise opens its preview with the Coach button',()=>{assert(!B.$('#preview').hidden);assert(B.$('#preview [data-act=coach]'));assert(B.text('#preview .cues').length>20)});
B.click('#preview [data-act=pvclose]');
t('US-202 an exercise can still be swapped from the list, with a labelled button',()=>{const b=B.$('#daylist [data-act=swap]');assert(b);assert(/Swap/.test(b.textContent))});
B.ev('closePlayer()');
t('US-202 from the preview a person can go straight to that exercise',()=>{const row=B.$('#daylist .exrow.st-up [data-act=preview]');const k=row.dataset.k;B.click(row);B.click('#preview [data-act=pvstart]');assert(B.$('#preview').hidden);assert(!B.$('#player').hidden);assert.strictEqual(B.ev('curStep().s.x.key'),k);B.ev('closePlayer()')});
t('NFR-05 Today is entirely in English',()=>assertEnglishOnly(B,B.$('#app'),'today'));

/* ================= 4. Week ================= */
section('This week at a glance (US-203)');
B.click('#vsw [data-v=week]');
const rows=()=>B.$$('#weekdays .dayrow');
t('FR-206 Week shows seven days, Monday to Sunday',()=>{eq(rows().map(r=>r.dataset.d),['2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18','2026-12-19','2026-12-20']);assert(/Monday/.test(rows()[0].textContent));assert(/Sunday/.test(rows()[6].textContent))});
t('FR-206 today is marked',()=>{const r=rows()[2];assert(r.classList.contains('today'));assert(/Today/.test(r.textContent));assert.strictEqual(B.$$('#weekdays .dayrow.today').length,1)});
t('FR-206 training days show the session focus and its length in minutes',()=>{const p=B.$$('#weekdays .dayrow.plan');eq(p.map(r=>r.dataset.d),['2026-12-16','2026-12-18']);assert(p[0].textContent.includes(B.ev('tr(prog(S.n).tpl.n)')));assert(p[1].textContent.includes(B.ev('tr(prog(S.n+1).tpl.n)')));p.forEach(r=>{assert(/About \d+ minutes/.test(r.textContent));assert(/Planned/.test(r.textContent))})});
t('FR-206 the other days are rest days',()=>B.$$('#weekdays .dayrow.rest').forEach(r=>assert(/Rest day/.test(r.textContent))));
t('FR-206 the minutes match the real plan for that session',()=>assert(B.$$('#weekdays .dayrow.plan')[1].textContent.includes('About '+B.ev('planMin(S.n+1)')+' minutes')));
B.click('#weekdays .dayrow[data-d="2026-12-18"]');
t('US-203 tapping a day opens that day’s programme',()=>{assert(!B.$('#sheetbg').hidden);const s=B.text('#sheetbg');assert(/Friday/.test(s));assert(/Planned/.test(s));const ids=B.ev('plan(S.n+1).secs.flatMap(s=>(s.ex||[]).map(x=>x.e.id))');eq(B.$$('#dayplan [data-act=preview]').map(b=>b.dataset.id),ids)});
t('US-204 a future day says the plan can still change',()=>assert(/adapts to your progress/.test(B.text('#sheetbg'))));
B.click('#dayplan [data-act=preview]');
t('US-203 an exercise of a future day opens in the preview, with that day’s sets and reps',()=>{assert(!B.$('#preview').hidden);assert(B.$('#sheetbg').hidden);const x=B.ev('(()=>{const x=plan(S.n+1).secs.flatMap(s=>s.ex||[])[0];const r=range(x.e,x.p);return x.p.s+" × "+r[0]+"–"+r[1]})()');assert(B.text('#pvfacts').includes(x))});
B.click('#preview [data-act=pvclose]');
B.click('#weekdays .dayrow.today');
t('US-203 tapping today goes to today’s programme',()=>{assert.strictEqual(B.ev('pview'),'today');assert(B.$('#daylist'))});
B.ev(`S.log.push({d:'2026-12-14',n:TPL[3][0].n,i:0,sets:14,dur:41,light:false,bal:false});S.n=1;S.acts.push({d:'2026-12-15',type:'walk',min:30});save();go('week')`);
t('FR-206 a completed session is ticked, with its name, minutes and sets',()=>{const r=rows()[0];assert(r.classList.contains('done'));assert(/Completed/.test(r.textContent));assert(r.querySelector('svg'));assert(/41 min · 14 sets/.test(r.textContent))});
t('FR-206 the sessions still to do this week move to the days that are left',()=>eq(B.$$('#weekdays .dayrow.plan').map(r=>r.dataset.d),['2026-12-16','2026-12-18']));
t('FR-206 a logged walk shows on its day',()=>assert(/30 minutes of activity/.test(rows()[1].textContent)));
t('FR-206 the weekly rings count the completed session',()=>assert(/1\/3/.test(B.text('#weekhead'))));
B.click(rows()[0]);
t('US-203 a completed day opens with what was done',()=>{const s=B.text('#sheetbg');assert(/Monday/.test(s));assert(/Completed/.test(s));assert(/41 min · 14 sets/.test(s))});
B.click('#sheetbg [data-act=sheetclose]');
t('FR-206 days are spread evenly for 2, 3, 4 and 5 sessions a week',()=>{eq(B.ev('WDAYS'),{2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,4,5]})});
t('FR-206 after two weeks of history the view follows the days the person really trains',()=>{const d=B.ev(`(()=>{const keep=S.log.slice();S.log=[];['2026-11-17','2026-11-19','2026-11-21','2026-11-24','2026-11-26','2026-11-28','2026-12-01','2026-12-03'].forEach((d,i)=>S.log.push({d,n:'x',i,sets:10,dur:30}));const r=trainDays();S.log=keep;return r})()`);eq(d,[1,3,5])});
t('NFR-05 Week is entirely in English',()=>assertEnglishOnly(B,B.$('#app'),'week'));

/* ================= 5. Month ================= */
section('The month ahead (US-204)');
B.click('#vsw [data-v=month]');
const cells=()=>B.$$('#mgrid .mcell:not(.empty)');
t('FR-207 Month is a calendar of the current month',()=>{assert(/December 2026/.test(B.text('#monthhead h1')));assert.strictEqual(cells().length,31);eq(B.$$('#mgrid .mhead').map(h=>h.textContent),['Mon','Tue','Wed','Thu','Fri','Sat','Sun'])});
t('FR-207 the first day sits under the right weekday',()=>assert.strictEqual(B.$$('#mgrid .mcell.empty').length,1));   /* 1 December 2026 is a Tuesday */
t('FR-207 completed, planned and rest days are told apart by an icon and a spoken label',()=>{const c=B.$('#mgrid .mcell[data-d="2026-12-14"]');assert(c.classList.contains('done'));assert(c.querySelector('svg'));assert(/Completed/.test(c.getAttribute('aria-label')));const p=B.$('#mgrid .mcell[data-d="2026-12-18"]');assert(p.classList.contains('plan'));assert(p.querySelector('svg'));assert(/Planned/.test(p.getAttribute('aria-label')));const r=B.$('#mgrid .mcell[data-d="2026-12-17"]');assert(r.classList.contains('rest'));assert(/Rest day/.test(r.getAttribute('aria-label')))});
t('FR-207 today is marked',()=>{const c=B.$$('#mgrid .mcell.today');assert.strictEqual(c.length,1);assert.strictEqual(c[0].dataset.d,'2026-12-16');assert(/today/.test(c[0].getAttribute('aria-label')))});
t('FR-207 future sessions come from the plan engine, three a week on the usual days',()=>eq(B.$$('#mgrid .mcell.plan').map(c=>c.dataset.d),['2026-12-16','2026-12-18','2026-12-21','2026-12-23','2026-12-25','2026-12-28','2026-12-30']));
t('FR-207 past days without a workout are not shown as planned',()=>B.$$('#mgrid .mcell').filter(c=>c.dataset.d&&c.dataset.d<'2026-12-14').forEach(c=>assert(c.classList.contains('rest'))));
t('US-204 the legend explains the marks in words',()=>{const s=B.text('#app .legend');['Completed','Planned','Rest day','Today'].forEach(w=>assert(s.includes(w),w))});
t('US-204 future sessions are labelled as planned, because the plan adapts',()=>assert(/planned, not fixed/.test(B.text('#app'))));
t('US-204 the current training phase is shown',()=>{const s=B.text('#phase');assert(s.includes(B.ev('tr(PHASES[prog().phase].n)')));assert(/week 1\/4/.test(s))});
B.click('#mgrid .mcell[data-d="2026-12-23"]');
t('US-204 tapping a day opens that day’s programme',()=>{const s=B.text('#sheetbg');assert(/Wednesday/.test(s));assert(s.includes(B.ev('tr(prog(S.n+3).tpl.n)')));assert(B.$$('#dayplan [data-act=preview]').length>3)});
B.click('#sheetbg [data-act=sheetclose]');
B.click('#monthhead [data-act=mnav][data-v="1"]');
t('US-204 the next month can be opened and is planned too',()=>{assert(/January 2027/.test(B.text('#monthhead h1')));assert.strictEqual(cells().length,31);assert(B.$$('#mgrid .mcell.plan').length>=12)});
t('FR-207 the fourth week of a phase is shown as a lighter week on its day',()=>{B.click('#mgrid .mcell[data-d="2027-01-04"]');assert(/lighter week/.test(B.text('#sheetbg')));B.click('#sheetbg [data-act=sheetclose]')});
B.click('#monthhead [data-act=mnav][data-v="0"]');
t('US-204 one tap returns to this month',()=>{assert(/December 2026/.test(B.text('#monthhead h1')));assert(!B.$('#monthhead [data-act=mnav][data-v="0"]'))});
B.click('#monthhead [data-act=mnav][data-v="-1"]');
t('US-204 an earlier month shows what was really done',()=>{assert(/November 2026/.test(B.text('#monthhead h1')));assert.strictEqual(B.$$('#mgrid .mcell.plan').length,0)});
B.click('#monthhead [data-act=mnav][data-v="1"]');
t('NFR-05 Month is entirely in English',()=>assertEnglishOnly(B,B.$('#app'),'month'));
t('no JavaScript errors in the English views',()=>eq(B.errors,[]));
t('NFR-04 the views make no network calls',()=>eq(B.net,[]));
B.close();

/* ================= 6. Farsi ================= */
section('Farsi views (NFR-05, FR-202)');
const F=loadApp({voices:[EN,FA],lang:'fa',now:WED});
onboard(F,{lang:'fa',name:'مریم',eq:{band:true}});
t('FR-201 the switcher is in Farsi',()=>eq(labels(F,'#vsw'),['الان','امروز','هفته','ماه']));
t('NFR-05 Today is entirely in Farsi, with Persian digits',()=>assertFarsiOnly(F,F.$('#app'),'today'));
t('FR-202 in Farsi the swipe is mirrored: a swipe to the right moves to the next view',()=>{swipe(F,'#scroller',120);assert.strictEqual(F.ev('pview'),'week');swipe(F,'#scroller',-120);assert.strictEqual(F.ev('pview'),'today')});
F.click('#vsw [data-v=week]');
t('NFR-05 Week is entirely in Farsi',()=>{assertFarsiOnly(F,F.$('#app'),'week');assert(/دوشنبه/.test(F.$$('#weekdays .dayrow')[0].textContent))});
F.click('#weekdays .dayrow[data-d="2026-12-18"]');
t('NFR-05 a day’s programme is entirely in Farsi',()=>assertFarsiOnly(F,F.$('#sheetbg'),'day sheet'));
F.click('#dayplan [data-act=preview]');
t('NFR-05 the preview is entirely in Farsi',()=>assertFarsiOnly(F,F.$('#preview'),'preview'));
F.click('#preview [data-act=pvclose]');
F.click('#vsw [data-v=month]');
t('FR-207 in Farsi the month is the Persian calendar month, starting on Saturday',()=>{assert(/آذر/.test(F.text('#monthhead h1')));assert.strictEqual(F.$$('#mgrid .mcell:not(.empty)').length,30);assert.strictEqual(F.$$('#mgrid .mhead')[0].textContent,'ش');assert.strictEqual(F.$('#mgrid .mcell.today b').textContent,'۲۵')});
t('FR-207 the Persian month starts under the right weekday',()=>assert.strictEqual(F.$$('#mgrid .mcell.empty').length,1));   /* 1 Azar 1405 is Sunday 22 November 2026 */
t('NFR-05 Month is entirely in Farsi',()=>assertFarsiOnly(F,F.$('#app'),'month'));
F.click('#vsw [data-v=now]');toFirstSet(F);
t('NFR-05 the Now view with the switcher and the Next strip is entirely in Farsi',()=>{assert(F.$('#player #nextstrip'));assertFarsiOnly(F,F.$('#player'),'now')});
t('no JavaScript errors in the Farsi views',()=>eq(F.errors,[]));
F.close();

/* ================= 7. design values ================= */
section('Design values (FR-208, FR-209, NFR-09)');
const tokens=read('css/tokens.css'),appcss=read('css/app.css');
const LOOKNAMES=['navy','light','contrast'];
function block(look){const m=tokens.match(new RegExp('\\[data-look='+look+'\\]\\{([^}]*)\\}'));assert(m,'no block for '+look);const o={};m[1].split(';').forEach(d=>{const i=d.indexOf(':');if(i>0&&d.trim().startsWith('--'))o[d.slice(0,i).trim()]=d.slice(i+1).trim()});return o}
const TK={};LOOKNAMES.forEach(l=>TK[l]=block(l));
const rootVars=[...tokens.matchAll(/(--[a-z0-9-]+)\s*:/g)].map(m=>m[1]);
const hex=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const lum=c=>{const [r,g,b]=hex(c).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function hsl(c){const [r,g,b]=hex(c).map(v=>v/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}const l=(mx+mn)/2;return{h,s:d?d/(1-Math.abs(2*l-1)):0,l}}
t('FR-208 the three looks define exactly the same named values',()=>{const k=l=>Object.keys(TK[l]).sort();eq(k('light'),k('navy'));eq(k('contrast'),k('navy'));assert(k('navy').length>=30)});
t('FR-208 type sizes, spacing, corners, shading and glow are named values too',()=>['--fs-xs','--fs-s','--fs-m','--fs-h1','--g1','--g9','--r-xs','--r-s','--r-m','--r-l','--r-pill','--shade','--edge','--glow','--glow-hot','--fast','--tap'].forEach(v=>assert(rootVars.includes(v),v)));
t('FR-208 the screens use no colour of their own: every colour comes from the named values',()=>eq(appcss.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/g)||[],[]));
t('FR-208 every corner on every screen uses a named value',()=>{const bad=[...appcss.matchAll(/border-radius:([^;}]+)/g)].map(m=>m[1]).filter(v=>!v.split(/\s+/).every(x=>/^var\(--r-[a-z]+\)$/.test(x)||x==='50%'||x==='0'||x==='3px'));eq(bad,[])});
t('FR-208 every named value a screen or the app code uses is defined',()=>{const used=new Set();[appcss,read('js/app.js'),read('js/views.js'),read('js/anatomy.js'),read('js/icons.js')].forEach(src=>[...src.matchAll(/var\((--[a-z0-9-]+)/g)].forEach(m=>used.add(m[1])));eq([...used].filter(v=>!rootVars.includes(v)).sort(),[])});
t('NFR-16 design values live in their own file and the page loads it before the screens',()=>{const ix=read('index.html');assert(ix.indexOf('css/tokens.css')>0&&ix.indexOf('css/tokens.css')<ix.indexOf('css/app.css'))});
t('FR-208 the default look is deep navy with white contour lines',()=>{const n=TK.navy;const b=hsl(n['--bg']);assert(b.h>205&&b.h<235&&b.l<.12,JSON.stringify(b));assert(hsl(n['--panel']).h>205&&hsl(n['--panel']).h<235);assert(lum(n['--fig-line'])>.85)});
const REDOK=['--hot','--hot-hi','--warm','--warm-hi','--glow-hot'];
t('FR-209 red is used only for highlighted muscles',()=>{const out=[];LOOKNAMES.forEach(l=>Object.keys(TK[l]).forEach(k=>{if(REDOK.includes(k))return;(TK[l][k].match(/#[0-9a-fA-F]{6}\b/g)||[]).forEach(c=>{const x=hsl(c);if((x.h>=345||x.h<=18)&&x.s>.4&&x.l>.15&&x.l<.9)out.push(l+' '+k+' '+c)})}));eq(out,[])});
t('FR-209 the muscle highlight really is red, in every look',()=>LOOKNAMES.forEach(l=>{const x=hsl(TK[l]['--hot']);assert((x.h>=345||x.h<=10)&&x.s>.7,l+JSON.stringify(x))}));
t('FR-213 supporting muscles are a lighter red than main muscles',()=>LOOKNAMES.forEach(l=>assert(hsl(TK[l]['--warm']).l>hsl(TK[l]['--hot']).l+.08,l)));
t('FR-209 warnings use amber, not red',()=>LOOKNAMES.forEach(l=>{const x=hsl(TK[l]['--bad']);assert(x.h>22&&x.h<50,l+' '+x.h)}));
const PAIRS=[['--text','--bg'],['--text','--panel'],['--text','--panel2'],['--muted','--bg'],['--muted','--panel'],['--muted','--panel2'],['--on','--accent'],['--on','--good'],['--accent','--bg'],['--accent','--panel'],['--accent','--panel2'],['--accent2','--panel'],['--accent2','--panel2'],['--good','--panel'],['--good','--panel2'],['--gold','--panel'],['--gold','--panel2'],['--bad','--bg'],['--bad','--panel'],['--hero-on','--hero-accent']];
t('NFR-09 text contrast is at least 4.5 to 1 in the navy and light looks',()=>{const out=[];['navy','light'].forEach(l=>PAIRS.forEach(([a,b])=>{const r=ratio(TK[l][a],TK[l][b]);if(r<4.5)out.push(l+' '+a+' on '+b+' = '+r.toFixed(2))}));eq(out,[])});
t('NFR-09 text contrast is at least 7 to 1 in the high-contrast look',()=>{const out=[];PAIRS.forEach(([a,b])=>{const r=ratio(TK.contrast[a],TK.contrast[b]);if(r<7)out.push(a+' on '+b+' = '+r.toFixed(2))});eq(out,[])});
t('NFR-09 text on the hero card has enough contrast in every look',()=>LOOKNAMES.forEach(l=>(TK[l]['--hero'].match(/#[0-9a-fA-F]{6}/g)||[]).forEach(c=>{const r=ratio(TK[l]['--onhero'],c);assert(r>=(l==='contrast'?7:4.5),l+' '+c+' '+r.toFixed(2));assert(ratio(TK[l]['--hero-accent'],c)>=4.5,l+' eyebrow on '+c)})));
t('FR-215 glow and line animations last under 0.3 seconds',()=>{const m=tokens.match(/--fast:\.?(\d*\.?\d+)s/);assert(m&&parseFloat('0.'+m[1].replace('.',''))<=.3||parseFloat(m[1])<=.3);const figAnim=[...appcss.matchAll(/animation:(fig[a-z]*)\s+([^;}]+)/g)];assert(figAnim.length>=1);figAnim.forEach(a=>assert(a[2].includes('var(--fast)'),a[0]))});
t('FR-215 animations are switched off when the phone asks for reduced motion, or when the person turns them off',()=>{assert(/@media \(prefers-reduced-motion:reduce\)\{\*,\*::before,\*::after\{animation:none!important;transition:none!important\}\}/.test(appcss));assert(/:root\.nomotion \*\{animation:none!important;transition:none!important\}/.test(appcss))});

/* ================= 8. anatomy figure and muscle map ================= */
section('Anatomy figure and muscle map (US-207)');
const G=loadApp({voices:[EN,FA],now:WED});
onboard(G,{eq:{kb:true,band:true,trx:true,bar:true}});
const gd=G.ev('({ids:Object.keys(EXD),map:MUSCLE_MAP,names:MUSCLES,F:FIG_F,B:FIG_B})');
const NEED=['chest','shoulders','biceps','triceps','forearms','upperback','lats','lowerback','abs','obliques','glutes','hips','quads','hamstrings','calves'];
t('FR-211 the figure covers the 15 muscle groups',()=>{eq(Object.keys(gd.names).sort(),NEED.slice().sort());NEED.forEach(k=>assert(gd.F.includes(k)||gd.B.includes(k),k+' is on neither view'))});
t('FR-210 the figure is drawn from the front and from the back',()=>{assert(gd.F.length>=8&&gd.B.length>=9);['chest','abs','quads','biceps'].forEach(k=>assert(gd.F.includes(k)&&!gd.B.includes(k)));['lats','glutes','hamstrings','triceps','upperback','lowerback'].forEach(k=>assert(gd.B.includes(k)&&!gd.F.includes(k)))});
t('FR-210 each muscle group is a separate region that can be highlighted',()=>{gd.F.forEach(k=>assert(G.$('#figdefs #mf-'+k+' path'),'front '+k));gd.B.forEach(k=>assert(G.$('#figdefs #mb-'+k+' path'),'back '+k));assert.strictEqual(G.$$('#figdefs').length,1)});
t('FR-210 the figure is vector artwork drawn in the app, symmetrical, with no outside file',()=>{const js=read('js/anatomy.js');assert(!/https?:|<image|\.png|\.jpg|\.svg/.test(js));assert(G.$$('#figdefs #mf-chest path').length===2);assert(/translate\(100 0\) scale\(-1 1\)/.test(G.$$('#figdefs #mf-chest path')[1].getAttribute('transform')))});
t('FR-210 the body and muscles are shaded and outlined with the named figure colours',()=>{const d=G.$('#figdefs').innerHTML;['--fig-hi','--fig-lo','--mus-hi','--mus-lo','--fig-line','--hot','--hot-hi','--warm','--warm-hi'].forEach(v=>assert(d.includes('var('+v+')'),v));assert(G.$$('#figdefs radialGradient').length>=4)});
t('FR-212 every exercise lists its main muscle groups',()=>{const out=[];gd.ids.forEach(id=>{const v=gd.map[id];if(!v){out.push(id+' missing');return}const [m,s]=v.split('|');const M=m?m.split(','):[],S=s?s.split(','):[];if(!M.length)out.push(id+' has no main muscle');M.concat(S).forEach(k=>{if(!gd.names[k])out.push(id+' unknown muscle '+k)});M.forEach(k=>{if(S.includes(k))out.push(id+' lists '+k+' twice')})});eq(out,[])});
t('FR-212 the muscle map has no entry for an exercise that does not exist',()=>eq(Object.keys(gd.map).filter(id=>!gd.ids.includes(id)),[]));
t('FR-212 the muscle map is a data file, separate from the logic',()=>{assert(/const MUSCLE_MAP=/.test(read('js/muscles.js')));assert(!/MUSCLE_MAP\s*=/.test(read('js/app.js')));assert(!/MUSCLE_MAP\s*=/.test(read('js/anatomy.js')))});
t('FR-212 the map is sensible for well-known exercises',()=>{const m=id=>G.ev(`musclesOf('${id}')`);assert(m('pushup').main.includes('chest'));assert(m('pullup').main.includes('lats'));assert(m('goblet').main.includes('quads'));assert(m('kb_dl').main.includes('hamstrings'));assert(m('plank').main.includes('abs'));assert(m('calf1').main.includes('calves'));assert(m('hammer').main.includes('biceps'));assert(m('diamond').main.includes('triceps'))});
/* 4.1: an exercise is shown in its position from two angles (js/figure.js). The flat front-and-back figure stays for the body maps. */
const flat=(v,main,sup)=>{G.w.document.body.insertAdjacentHTML('beforeend','<div id="tmpfig">'+G.ev(`figSvg('${v}',${JSON.stringify(main)},${JSON.stringify(sup)},{glow:true})`)+'</div>');const el=G.$('#tmpfig');const q=c=>[...el.querySelectorAll('use.'+c)];const r={hot:q('hot').map(u=>u.getAttribute('href')),warm:q('warm').map(u=>u.getAttribute('href')),hotFill:q('hot').map(u=>u.getAttribute('fill')),warmFill:q('warm').map(u=>u.getAttribute('fill')),glow:q('glow').length};el.remove();return r};
const figHtml=id=>{G.w.document.body.insertAdjacentHTML('beforeend','<div id="tmpfig">'+G.ev(`figPair('${id}',0,true)`)+'</div>');const el=G.$('#tmpfig');const r={pose:[...el.querySelectorAll('canvas.posecv')].map(c=>[c.dataset.pose,c.dataset.view]),svg:el.querySelectorAll('svg').length,text:el.textContent};el.remove();return r};
t('FR-213 on the body maps, main muscles are filled with the red highlight and a soft glow',()=>{const f=flat('f',['chest'],['abs']);assert(f.hot.includes('#mf-chest'));assert(f.hotFill.every(x=>x==='url(#gHot)'));assert(f.glow>=1)});
t('FR-213 on the body maps, supporting muscles are filled with the lighter red',()=>{const f=flat('f',['chest'],['abs']),b=flat('b',['chest'],['triceps']);assert(b.warm.includes('#mb-triceps'));assert(f.warm.includes('#mf-abs'));assert(f.warmFill.every(x=>x==='url(#gWarm)'));assert(!f.warm.includes('#mf-chest'))});
t('US-207 every exercise has a figure in its position, and the figure takes its muscles from the muscle map',()=>{const miss=gd.ids.filter(id=>!G.ev(`IYFigure.has('${id}')`));eq(miss,[]);const f=G.ev("IYFigure.resolve('pushup')");eq(f.m,['chest']);eq(f.s,['triceps','shoulders','abs']);gd.ids.forEach(id=>{const r=G.ev(`IYFigure.resolve('${id}')`),m=G.ev(`musclesOf('${id}')`);eq(r.m,m.main,id);eq(r.s,m.sup,id)})});
t('US-207 the exercise figure shows the position from two angles in one picture',()=>{['pushup','pullup','kb_dl','goblet'].forEach(id=>{const f=figHtml(id);eq(f.pose,[[id,undefined]]);assert.strictEqual(f.svg,0)});assert.strictEqual(G.ev("IYFIG.cams.std.length"),2)});
t('FR-213 the angle that shows more of the main muscles comes first',()=>{['pushup','pullup','kb_dl','goblet','plank','hip_bridge'].forEach(id=>{const o=G.ev(`IYFigure.viewOrder('${id}')`),n=G.ev(`IYFigure.mainSeen('${id}')`);assert(n[o[0]]>0,id+' shows no main muscle first');assert(n[o[0]]*1.15>=n[o[1]],id+': '+JSON.stringify(n)+' drawn in order '+o)})});
t('US-207 the muscle names are written in words under the figure',()=>{const s=figHtml('pushup').text;assert(/Main muscles: Chest/.test(s));assert(/Also working: Triceps, Shoulders, Abs/.test(s))});
t('US-207 an exercise with no pose yet still gets the flat figure, front and back',()=>{G.w.document.body.insertAdjacentHTML('beforeend','<div id="tmpfig">'+G.ev("figPair('not_drawn_yet',0,true)+figThumb('not_drawn_yet')")+'</div>');const el=G.$('#tmpfig');const n=el.querySelectorAll('svg.fig').length,c=el.querySelectorAll('canvas').length,tx=el.textContent;el.remove();assert.strictEqual(n,3);assert.strictEqual(c,0);assert(/Front/.test(tx)&&/Back/.test(tx))});
t('US-207 on the body maps, a muscle seen from both sides is lit on both views',()=>{assert(flat('f',['shoulders'],[]).hot.includes('#mf-shoulders')&&flat('b',['shoulders'],[]).hot.includes('#mb-shoulders'))});
t('US-207 the Today hero shows the figure with today’s muscles and their names',()=>{assert(G.$$('#herofig svg.fig').length===2);assert(G.$$('#herofig use.hot').length>=2);const want=G.ev("muscleNames(dayMuscles(plan().secs.flatMap(s=>s.ex||[])).main,0)");assert(want.length>=3);want.forEach(n=>assert(G.text('#heromuscles').includes(n),n))});
t('US-207 every exercise in today’s list shows its figure',()=>{const rows=G.$$('#daylist .exrow');assert(rows.length>=4);rows.forEach(r=>{const b=r.querySelector('.figbox'),id=r.querySelector('[data-act=preview]').dataset.id;assert.strictEqual(b.dataset.fig,id);const c=b.querySelector('canvas.posecv');assert(c&&c.dataset.pose===id&&c.dataset.view==='0')})});
toFirstSet(G);
t('US-207 the exercise screen shows the figure and the muscle names for that exercise',()=>{const id=G.ev('curStep().s.x.e.id');const p=G.$('#player .pmain .figpair');assert(p&&p.dataset.fig===id);const m=G.ev(`muscleNames(musclesOf('${id}').main,0)`);m.forEach(n=>assert(p.textContent.includes(n),n))});
t('US-207 the Next strip shows the figure of the next exercise',()=>{const n=G.$('#player #nextstrip');assert.strictEqual(n.querySelector('.figbox').dataset.fig,n.dataset.id)});
G.click('#player #nextstrip');
t('US-207 the preview shows the large figure, both angles, with names',()=>{const p=G.$('#preview .figpair.big');assert(p);const c=p.querySelectorAll('.figviews canvas.posecv');assert.strictEqual(c.length,1);assert.strictEqual(c[0].dataset.pose,p.dataset.fig);assert.strictEqual(c[0].dataset.view,undefined);assert(/Main muscles:/.test(p.textContent))});
G.click('#preview [data-act=pvclose]');G.click('#player [data-act=swap]');
t('US-207 the swap list shows a figure for each option',()=>{const o=G.$$('#sheetbg [data-act=doswap][data-id]').filter(b=>b.dataset.id);assert(o.length>=1);o.forEach(b=>assert.strictEqual(b.querySelector('.figbox').dataset.fig,b.dataset.id))});
G.click('#sheetbg [data-act=sheetclose]');G.ev('closePlayer()');
t('US-207 the figure replaces the stick-figure pictures everywhere',()=>{assert.strictEqual(G.ev('typeof PICTO'),'undefined');assert.strictEqual(G.ev('typeof picto'),'undefined');['today','week','month','progress','library','plan'].forEach(v=>{G.ev(`go('${v}')`);assert.strictEqual(G.$$('#app svg.pic').length,0,v)});assert(!/\.pic[ {.]/.test(appcss))});
t('US-207 the library shows the figure and the main muscles for every exercise',()=>{G.ev("go('library')");const d=G.$$('#app details');assert(d.length>20);d.forEach(x=>{assert(x.querySelector('.figbox canvas.posecv[data-pose]'));assert(/Main muscles:/.test(x.textContent))})});
t('US-202 an exercise in the library opens in the preview too',()=>{G.click('#app details [data-act=preview]');assert(!G.$('#preview').hidden);assert(!G.$('#pvfacts').textContent.includes('×'));G.click('#preview [data-act=pvclose]')});
t('US-207 the progress tab shows figures for the ladders and the fitness checks',()=>{G.ev("go('progress')");assert(G.$$('#app .figbox').length>=8)});
t('NFR-15 the artwork is original and its licence is recorded in the project',()=>{const a=read('docs/ARTWORK.md');assert(/anatomy figure/i.test(a)&&/icons/i.test(a)&&/original/i.test(a)&&/MIT/.test(a))});
t('NFR-12 the whole app, with coach text and artwork, downloads in under 5 MB',()=>{const sw=read('sw.js');const FILES=JSON.parse(sw.match(/const FILES=(\[[^\]]*\])/)[1].replace(/'/g,'"'));['./css/tokens.css','./js/muscles.js','./js/anatomy.js','./js/views.js'].forEach(f=>assert(FILES.includes(f),f+' not saved for offline use'));const n=FILES.filter(f=>f!=='./').reduce((a,f)=>a+fs.statSync(path.join(ROOT,f)).size,0);assert(n<5*1024*1024,'size is '+n)});

section('A map of what I trained (US-211)');
G.ev("go('week')");
t('US-211 the Week view has the body map, front and back',()=>{assert(G.$('#weekmap'));assert.strictEqual(G.$$('#weekmap svg.fig').length,2)});
t('US-211 before any workout the map is plain and says so',()=>{assert.strictEqual(G.$$('#weekmap use.mw').length,0);assert(/Nothing yet this week/.test(G.text('#weekmap')))});
G.ev(`S.hist.pushup=[{d:'2026-12-14',reps:[10,10,10,10],eff:'solid'}];S.hist.hammer=[{d:'2026-12-15',reps:[10],eff:'solid'}];S.hist.goblet=[{d:'2026-12-01',reps:[8,8,8],eff:'solid'}];save();render()`);
t('US-211 every muscle trained this week is highlighted',()=>{const lit=G.$$('#weekmap use.mw').map(u=>u.getAttribute('href'));['#mf-chest','#mb-triceps','#mf-shoulders','#mf-biceps','#mf-forearms'].forEach(k=>assert(lit.includes(k),k))});
t('US-211 work from earlier weeks is not counted',()=>assert(!G.$$('#weekmap use.mw').map(u=>u.getAttribute('href')).includes('#mf-quads')));
t('US-211 more work shows as a stronger red',()=>{const lvl=h=>G.$$('#weekmap use.mw').find(u=>u.getAttribute('href')===h);assert(lvl('#mf-chest').classList.contains('l3'));assert(lvl('#mf-biceps').classList.contains('l1'));assert(+lvl('#mf-chest').getAttribute('fill-opacity')>+lvl('#mf-biceps').getAttribute('fill-opacity'))});
t('NFR-09 the map is also given in words',()=>{const s=G.text('#weekmuscles');assert(/Chest\s*most work/.test(s));assert(/Biceps\s*a little/.test(s))});
t('US-211 sets done in today’s unfinished workout count as well',()=>{G.ev("go('today')");toFirstSet(G);const id=G.ev('curStep().s.x.e.id');G.click('#player [data-act=pdone]');const m=G.ev(`musclesOf('${id}').main[0]`);assert(G.ev('weekWork()')[m]>0);G.ev('closePlayer()')});

/* ================= 9. icons with words ================= */
section('Icons I understand straight away (US-208)');
t('FR-214 every icon is drawn in the new style: a line with a soft shape, or a solid sign',()=>{const I=G.ev('ICONS');const out=[];Object.keys(I).forEach(k=>{const d=I[k];if(!Array.isArray(d)||d.length!==2||typeof d[0]!=='string'||!d[0])out.push(k);else if(!d[1]&&!/fill="currentColor"/.test(d[0])&&!['swap','back','fwd','download','upload','list'].includes(k))out.push(k+' has no shape')});eq(out,[])});
t('FR-214 icons are larger than before',()=>{const m=appcss.match(/\.ic\{width:([\d.]+)em/);assert(parseFloat(m[1])>1.25);assert(/\.tabs a \.ic\{width:1\.8em/.test(appcss))});
function iconOnly(a,root,where,out){a.$$(root+' [data-act], '+root+' a[href]').forEach(el=>{if(el.closest('[hidden]'))return;if(!el.querySelector('svg.ic'))return;const c=el.cloneNode(true);c.querySelectorAll('svg').forEach(s=>s.remove());if(c.textContent.trim().length<2)out.push(where+': '+el.dataset.act+' '+(el.getAttribute('aria-label')||''))})}
t('US-208 no action depends on an icon alone: every button with an icon also has a word',()=>{const out=[];
  ['today','week','month','progress','library','plan'].forEach(v=>{G.ev(`go('${v}')`);iconOnly(G,'#app',v,out);iconOnly(G,'#top',v+' top bar',out);iconOnly(G,'.tabs','tabs',out);iconOnly(G,'#vsw','switcher',out)});
  G.ev("go('today')");G.click('#app [data-act=play]');iconOnly(G,'#player','warm-up',out);toFirstSet(G);iconOnly(G,'#player','exercise',out);
  G.click('#player [data-act=coach]');iconOnly(G,'#coach','coach',out);G.click('#coach [data-act=cohelp][data-v=hurt]');iconOnly(G,'#coach','coach help',out);G.click('#coach [data-act=coclose]');
  G.click('#player [data-act=pmore]');iconOnly(G,'#sheetbg','more sheet',out);G.click('#sheetbg [data-act=sheetclose]');
  G.click('#player [data-act=swap]');iconOnly(G,'#sheetbg','swap sheet',out);G.click('#sheetbg [data-act=sheetclose]');
  G.click('#player #nextstrip');iconOnly(G,'#preview','preview',out);G.click('#preview [data-act=pvclose]');
  G.click('#player [data-act=pdone]');iconOnly(G,'#player','rest',out);G.ev('closePlayer()');
  G.ev("go('week')");G.click('#weekdays .dayrow.plan:not(.today)');iconOnly(G,'#sheetbg','day sheet',out);G.click('#sheetbg [data-act=sheetclose]');
  G.click('#app [data-act=activity]');iconOnly(G,'#sheetbg','activity sheet',out);G.click('#sheetbg [data-act=sheetclose]');
  G.ev("go('plan')");G.click('#app [data-act=backup]');iconOnly(G,'#sheetbg','backup sheet',out);G.click('#sheetbg [data-act=sheetclose]');
  G.click('#app [data-act=pinset]');iconOnly(G,'#pinlayer','PIN pad',out);G.click('#pinlayer [data-act=pincancel]');
  G.click('#app [data-act=switch]');iconOnly(G,'#picker','who is training',out);
  eq(out,[])});
G.click('#picker [data-act=pick]');
t('US-208 the workout tools each have an icon and a word',()=>{G.ev("go('today')");toFirstSet(G);eq(G.$$('#player .ptools button').map(b=>b.textContent.trim()),['Easier','Harder','Swap','Hear tips','More']);G.$$('#player .ptools button').forEach(b=>assert(b.querySelector('svg.ic')));G.ev('closePlayer()')});
t('FR-209 a warning has an icon and words, in the warning colour',()=>{G.ev("S.profile.health.q.chest=true;S.profile.health.cleared=false;save();go('today')");const w=G.$('#app .warn');assert(w&&w.querySelector('svg.ic'));assert(/check with your doctor/.test(w.textContent));assert(/\.warn\{border:2px solid var\(--bad\)/.test(appcss));G.ev("S.profile.health.cleared=true;save();render()")});

/* ================= 10. looks and comfort for older users ================= */
section('Still comfortable for older users (US-209)');
G.ev("go('plan')");
t('FR-215 three looks can be chosen: deep blue, light and high contrast',()=>eq(G.$$('#app [data-act=ui][data-k=look]').map(b=>b.dataset.v+':'+b.textContent.trim()),['navy:Deep blue','light:Light','contrast:High contrast']));
t('FR-215 a new person starts with the deep blue look',()=>{assert.strictEqual(G.w.document.documentElement.dataset.look,'navy');assert.strictEqual(G.$('#app [data-act=ui][data-k=look][aria-pressed=true]').dataset.v,'navy')});
G.click('#app [data-act=ui][data-k=look][data-v=light]');
t('FR-215 choosing the light look applies it at once and saves it',()=>{assert.strictEqual(G.w.document.documentElement.dataset.look,'light');const st=JSON.parse(G.storage()['iy.p.'+G.ev('S.id')]);assert.strictEqual(st.ui.look,'light');assert.strictEqual(JSON.parse(G.storage()['iy.device']).look,'light')});
G.click('#app [data-act=ui][data-k=look][data-v=contrast]');
t('US-209 the high-contrast look is still available',()=>assert.strictEqual(G.w.document.documentElement.dataset.look,'contrast'));
t('US-209 large text and large buttons still apply with the new look',()=>{G.click('#app [data-act=ui][data-k=size][data-v=xl]');G.click('#app [data-act=ui][data-k=tap][data-v=big]');const c=G.w.document.documentElement.classList;assert(c.contains('fs-xl')&&c.contains('big'));assert(/:root\.big\{--tap:62px\}/.test(tokens));assert(/:root\.fs-xl\{font-size:23px\}/.test(tokens))});
t('US-209 the giant gym timer stays',()=>{G.click('#app [data-act=ui][data-k=gym]');assert(G.ev('S.ui.gym'));G.ev("go('today')");toFirstSet(G);G.click('#player [data-act=pdone]');const g=G.$('#player #restnum');assert(g&&g.classList.contains('giant'));assert(G.$('#player #restbar'));assert(/:root\.gym \.giant\.d2\{font-size:min\(68vw,50vh\)\}/.test(appcss));G.ev('closePlayer()')});
t('US-209 the person can turn glow and animations off',()=>{G.ev("go('plan')");G.click('#app [data-act=ui][data-k=motion]');assert(G.w.document.documentElement.classList.contains('nomotion'))});
t('FR-215 the page picks the saved look before it first paints',()=>assert(/if\(d\.look\)document\.documentElement\.setAttribute\('data-look',d\.look\)/.test(read('index.html'))));
t('no JavaScript errors with the figure, icons and looks',()=>eq(G.errors,[]));
G.close();

/* ================= 11. the upgrade keeps everything ================= */
section('The update keeps everything I entered (US-210)');
function deepKept(before,after,p,out){if(before===null||typeof before!=='object'){if(before!==after)out.push(p+': '+JSON.stringify(before)+' became '+JSON.stringify(after));return}
  if(after===null||typeof after!=='object'){out.push(p+' was removed or replaced');return}
  if(Array.isArray(before)){if(!Array.isArray(after)||after.length!==before.length){out.push(p+' changed length');return}}
  for(const k of Object.keys(before))deepKept(before[k],after[k],p+'.'+k,out)}
function addedKeys(before,after,p,out){if(!after||typeof after!=='object'||Array.isArray(after))return;for(const k of Object.keys(after)){if(!before||!(k in before))out.push(p+'.'+k);else addedKeys(before[k],after[k],p+'.'+k,out)}}
const MARK=/\.(dv|ver)$/;                                 /* the two version markers are the only values an upgrade may change */
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','v3.1.0.json'),'utf8'));
const U=loadApp({storage:FX.storage,voices:[EN,FA],now:WED});
const after=U.storage();
const old1=JSON.parse(FX.storage['iy.p.'+FX.people.first]),old2=JSON.parse(FX.storage['iy.p.'+FX.people.second]);
t('the fixture is real 3.1.0 data with two people',()=>{assert.strictEqual(FX.version,'3.1.0');assert.strictEqual(JSON.parse(FX.storage['iy.device']).dv,2);assert.strictEqual(old1.ui.skin,'ocean');assert.strictEqual(old2.ui.skin,'day')});
t('US-210 the upgraded app starts with no errors',()=>eq(U.errors,[]));
t('NFR-01 every value stored by 3.1 is unchanged after the upgrade',()=>{const out=[];for(const k of Object.keys(FX.storage)){assert(after[k]!=null,k+' missing');deepKept(JSON.parse(FX.storage[k]),JSON.parse(after[k]),k,out)}eq(out.filter(x=>!MARK.test(x.split(':')[0])),[])});
t('FR-216 the upgrade only adds the new look and the list of seen notices',()=>{const out=[];for(const k of Object.keys(FX.storage))addedKeys(JSON.parse(FX.storage[k]),JSON.parse(after[k]),k.startsWith('iy.p.')?'profile':'device',out);eq([...new Set(out)].sort(),['profile.seen','profile.ui.look'])});
t('FR-216 the version markers are raised',()=>{const d=JSON.parse(after['iy.device']);assert.strictEqual(d.dv,3);assert.strictEqual(d.ver,'4.1.0');assert.strictEqual(JSON.parse(after['iy.p.'+FX.people.first]).dv,3)});
t('FR-216 an untouched copy of the 3.1 data is kept on the phone',()=>{const b=JSON.parse(after['iy.bak']);eq(b.data,FX.storage);assert.strictEqual(b.dv,2);assert.strictEqual(b.from,'3.1.0')});
t('US-210 the earlier colour theme is kept in storage and mapped to the closest new look',()=>{const a=JSON.parse(after['iy.p.'+FX.people.first]),b=JSON.parse(after['iy.p.'+FX.people.second]);assert.strictEqual(a.ui.skin,'ocean');assert.strictEqual(a.ui.look,'navy');assert.strictEqual(b.ui.skin,'day');assert.strictEqual(b.ui.look,'light')});
t('US-210 every earlier theme has a new look',()=>eq(U.ev('LOOKMAP'),{night:'navy',ocean:'navy',forest:'navy',rose:'navy',day:'light',contrast:'contrast'}));
t('US-210 no set-up question is asked again, and both people are listed',()=>{assert(U.$('#ob').hidden);assert(!U.$('#picker').hidden);const s=U.text('#picker');assert(s.includes('Maryam')&&s.includes('رضا'))});
U.click(`#picker [data-act=pick][data-id="${FX.people.first}"]`);
t('US-210 the PIN is still required and still works',()=>{assert(!U.$('#pinlayer').hidden);FX.pin.split('').forEach(d=>U.click(`#pinlayer [data-act=pin][data-v="${d}"]`));assert(U.$('#pinlayer').hidden);assert.strictEqual(U.ev('S.profile.name'),'Maryam')});
t('US-210 language, text size, voice and coach are as she left them',()=>{assert.strictEqual(U.ev('S.lang'),'en');const out=[];deepKept(old1.ui,U.ev('JSON.parse(JSON.stringify(S.ui))'),'ui',out);deepKept(old1.voice,U.ev('JSON.parse(JSON.stringify(S.voice))'),'voice',out);deepKept(old1.profile,U.ev('JSON.parse(JSON.stringify(S.profile))'),'profile',out);eq(out,[]);const c=U.w.document.documentElement.classList;assert(c.contains('fs-l')&&c.contains('big')&&c.contains('gym'))});
t('US-210 plan, progress and the half-finished workout are as she left them',()=>{assert.strictEqual(U.ev('S.n'),old1.n);eq(U.ev('JSON.parse(JSON.stringify(S.log))'),old1.log);eq(U.ev('JSON.parse(JSON.stringify(S.lv))'),old1.lv);eq(U.ev('JSON.parse(JSON.stringify(S.hist))'),old1.hist);eq(U.ev('JSON.parse(JSON.stringify(S.tests))'),old1.tests);eq(U.ev('JSON.parse(JSON.stringify(cur().sets))'),old1.cur.sets);assert(/Continue workout/.test(U.text('#app .hero')))});
t('US-210 her ocean theme now shows as the deep blue look',()=>assert.strictEqual(U.w.document.documentElement.dataset.look,'navy'));
t('US-210 she is told once that the look has changed, in her language',()=>{const n=U.$('#news');assert(n);assert(/new look/.test(n.textContent));assert(/Deep blue/.test(n.textContent));assert(/Everything you entered is still here/.test(n.textContent));assertEnglishOnly(U,n,'news')});
t('FR-216 the card explains the new views',()=>assert(/Now, Today, Week and Month/.test(U.text('#news'))));
t('US-210 the card does not repeat the 3.1 coach notice she already closed or never needed',()=>assert(!U.$('#news [data-act=newsshow]')));
U.click('#news [data-act=newsweek]');
t('FR-216 "Show my week" opens the Week view and closes the card for good',()=>{assert(U.$('#weekdays'));U.ev("go('today')");assert(!U.$('#news'));eq(JSON.parse(U.storage()['iy.p.'+FX.people.first]).seen,['4.0','4.1'])});
const stored2=U.storage();U.close();
const U2=loadApp({storage:stored2,voices:[EN,FA],now:WED});
t('FR-216 a second start does not upgrade again',()=>{assert.strictEqual(U2.storage()['iy.bak'],stored2['iy.bak']);for(const k of Object.keys(stored2))if(k!=='iy.device')assert.strictEqual(U2.storage()[k],stored2[k],k)});
U2.click(`#picker [data-act=pick][data-id="${FX.people.second}"]`);
t('US-210 the second person keeps Farsi and gets the light look for his daylight theme',()=>{assert.strictEqual(U2.ev('S.lang'),'fa');assert.strictEqual(U2.w.document.documentElement.dir,'rtl');assert.strictEqual(U2.w.document.documentElement.dataset.look,'light')});
t('US-210 he gets the card in Farsi, naming his new look',()=>{const n=U2.$('#news');assert(n);assert(n.textContent.includes('روشن'));assertFarsiOnly(U2,n,'news')});
U2.click('#news [data-act=newsok]');
t('US-210 "Got it" removes the card for good',()=>{assert(!U2.$('#news'));U2.ev('render()');assert(!U2.$('#news'))});
t('NFR-05 the upgraded Farsi screens are entirely in Farsi',()=>{['today','week','month'].forEach(v=>{U2.ev(`go('${v}')`);assertFarsiOnly(U2,U2.$('#app'),v)});U2.ev("go('today')")});
t('no JavaScript errors after the upgrade',()=>eq(U2.errors,[]));
const stored4=U2.storage();U2.close();

const FX0=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','v3.0.2.json'),'utf8'));
const V=loadApp({storage:FX0.storage,voices:[EN,FA],now:WED});
t('US-210 upgrading straight from 3.0.2 works the same way',()=>{eq(V.errors,[]);const out=[];const a=V.storage();for(const k of Object.keys(FX0.storage))deepKept(JSON.parse(FX0.storage[k]),JSON.parse(a[k]),k,out);eq(out,[]);const p=JSON.parse(a['iy.p.'+FX0.people.first]);assert.strictEqual(p.dv,3);assert.strictEqual(p.ui.look,'navy');eq(p.seen,[]);assert.strictEqual(p.voice.auto,false);assert.strictEqual(JSON.parse(a['iy.bak']).dv,1)});
V.click(`#picker [data-act=pick][data-id="${FX0.people.second}"]`);
t('US-210 a person coming from 3.0.2 gets one card for both the new look and the coach',()=>{assert.strictEqual(V.$$('#news').length,1);assert(V.$('#news [data-act=newsshow]'));assert(V.$('#news [data-act=newsweek]'));assertFarsiOnly(V,V.$('#news'),'news')});
V.close();

const R=loadApp({voices:[EN,FA],now:WED});
t('US-210 a backup code made in 3.1 restores in 4.0 and is upgraded the same way',()=>{assert.strictEqual(R.ev(`restoreFrom(${JSON.stringify(FX.backup)})`),true);assert.strictEqual(R.ev('S.profile.name'),'Maryam');assert.strictEqual(R.ev('S.dv'),3);assert.strictEqual(R.ev('S.ui.look'),'navy');assert.strictEqual(R.ev('S.ui.skin'),'ocean');const out=[];const b=JSON.parse(Buffer.from(FX.backup.slice(4),'base64').toString('utf8')).state;deepKept(b,R.ev('JSON.parse(JSON.stringify(S))'),'state',out);eq(out.filter(x=>!/^state\.(updated|dv)/.test(x)),[]);assert(R.$('#news'))});
t('US-210 a backup code made in 3.0.2 still restores',()=>{const R0=loadApp({voices:[EN],now:WED});assert.strictEqual(R0.ev(`restoreFrom(${JSON.stringify(FX0.backup)})`),true);assert.strictEqual(R0.ev('S.profile.name'),'Maryam');assert.strictEqual(R0.ev('S.dv'),3);R0.close()});
t('backup codes keep the same prefix, so a 4.0 backup can be read by earlier versions',()=>assert(R.ev('backupCode()').startsWith('IY3.')));
/* 4.1 changes nothing in what is stored: data saved by 4.0.0 must open as it is */
const FX4=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','v4.0.0.json'),'utf8'));
const U4=loadApp({storage:FX4.storage,voices:[EN,FA],now:WED});const after4=U4.storage();
t('the 4.0.0 fixture is real 4.0.0 data',()=>{assert.strictEqual(FX4.version,'4.0.0');assert.strictEqual(JSON.parse(FX4.storage['iy.device']).dv,3)});
t('US-210 4.1 opens data saved by 4.0.0 with no errors and asks nothing again',()=>{eq(U4.errors,[]);assert(U4.$('#ob').hidden)});
t('NFR-01 every value stored by 4.0.0 is unchanged in 4.1, and nothing is added',()=>{const out=[],added=[];for(const k of Object.keys(FX4.storage)){assert(after4[k]!=null,k+' missing');deepKept(JSON.parse(FX4.storage[k]),JSON.parse(after4[k]),k,out);addedKeys(JSON.parse(FX4.storage[k]),JSON.parse(after4[k]),k,added)}eq(out.filter(x=>!MARK.test(x.split(':')[0])),[]);eq(added,[]);assert.strictEqual(JSON.parse(after4['iy.device']).dv,3)});
U4.click(`#picker [data-act=pick][data-id="${FX4.people.first}"]`);if(!U4.$('#pinlayer').hidden)FX4.pin.split('').forEach(d=>U4.click(`#pinlayer [data-act=pin][data-v="${d}"]`));
t('US-210 a person coming from 4.0 is told once about the exercise figures, in her language',()=>{const n=U4.$('#news');assert(n);assert(/position from two angles/.test(n.textContent));assert(!n.querySelector('[data-act=newsweek]'));assertEnglishOnly(U4,n,'news')});
t('US-207 her exercise list shows the new figures',()=>{const c=U4.$$('#daylist .figbox canvas.posecv');assert(c.length>=3)});
U4.click('#news [data-act=newsok]');
t('US-210 "Got it" closes the 4.1 card for good and stores only that',()=>{assert(!U4.$('#news'));U4.ev('render()');assert(!U4.$('#news'));const b=JSON.parse(FX4.storage['iy.p.'+FX4.people.first]),a=JSON.parse(U4.storage()['iy.p.'+FX4.people.first]);eq(a.seen,['4.0','4.1']);const out=[];deepKept(b,Object.assign({},a,{seen:b.seen,updated:b.updated}),'p',out);eq(out,[])});
const stored41=U4.storage();U4.close();
const U5=loadApp({storage:stored41,voices:[EN,FA],now:WED});U5.click(`#picker [data-act=pick][data-id="${FX4.people.second}"]`);
t('US-210 the second person from 4.0 gets the 4.1 card in Farsi',()=>{assert.strictEqual(U5.ev('S.lang'),'fa');const n=U5.$('#news');assert(n);assertFarsiOnly(U5,n,'news')});
t('no JavaScript errors after the 4.0 to 4.1 update',()=>eq(U5.errors,[]));
U5.close();
R.close();
const N=loadApp({voices:[EN],now:WED});onboard(N,{});
t('a person who starts with 4.1 sees no "what is new" card',()=>{assert(!N.$('#news'));eq(N.ev('S.seen'),['4.0','4.1']);assert.strictEqual(N.ev('S.dv'),3)});
t('FR-216 the app and the offline cache carry the same new version number',()=>{assert.strictEqual(N.ev('VERSION'),'4.1.0');assert(read('sw.js').includes("const CACHE='iron-years-v4.1.0'"))});
N.close();
/* Rollback: the previous version must be able to read what this version stores. Needs the old code in a folder:
   git worktree add /tmp/iy310 v3.1.0 && IRON_YEARS_OLD=/tmp/iy310 npm test */
if(process.env.IRON_YEARS_OLD&&fs.existsSync(process.env.IRON_YEARS_OLD)){
  const O=loadApp({root:process.env.IRON_YEARS_OLD,storage:stored4,voices:[EN,FA]});
  t('rollback: version 3.1.0 opens data saved by 4.0 with no errors',()=>{eq(O.errors,[]);assert(!O.$('#picker').hidden);assert(O.$('#ob').hidden)});
  O.click(`#picker [data-act=pick][data-id="${FX.people.second}"]`);
  t('rollback: plan, progress and the earlier theme are intact in 3.1.0',()=>{assert.strictEqual(O.ev('S.n'),old2.n);assert.strictEqual(O.ev('S.log.length'),old2.log.length);assert.strictEqual(O.w.document.documentElement.dataset.skin,'day');eq(O.errors,[])});
  O.close()}

console.log('\n'+(fails.length?fails.length+' FAILED, ':'')+pass+' checks passed'+(fails.length?'':' — all good'));
process.exit(fails.length?1:0);
