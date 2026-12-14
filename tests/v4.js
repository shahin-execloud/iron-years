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
t('FR-204 the rest screen shows the Next strip',()=>{const s=A.text('#player #nextstrip');assert(/^Next/.test(s));assert(s.includes(nxRest.name))});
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

console.log('\n'+(fails.length?fails.length+' FAILED, ':'')+pass+' checks passed'+(fails.length?'':' — all good'));
process.exit(fails.length?1:0);
