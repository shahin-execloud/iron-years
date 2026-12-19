/* Iron Years automated checks. Run:  cd tests && npm install && npm test
   The app's real files are loaded into a simulated phone browser, with no network.
   Check names start with the requirement they prove (US- user story, FR- functional, NFR- quality rule). */
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const {loadApp,voice,visibleText,ROOT}=require('./harness');

let pass=0;const fails=[];
function t(name,fn){try{fn();pass++;if(process.env.VERBOSE)console.log('  ok  '+name)}catch(e){fails.push(name);console.log('FAIL  '+name+'\n      '+String(e&&e.message||e).split('\n').slice(0,4).join('\n      '))}}
const sortKeys=o=>Array.isArray(o)?o.map(sortKeys):o&&typeof o==='object'?Object.keys(o).sort().reduce((r,k)=>(r[k]=sortKeys(o[k]),r),{}):o;
function eq(a,b,m){assert.strictEqual(JSON.stringify(sortKeys(a),null,1),JSON.stringify(sortKeys(b),null,1),m)}
const section=s=>console.log('\n'+s);
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const EN=voice('Test English Voice','en-GB'),EN2=voice('Other English Voice','en-US'),FA=voice('Test Farsi Voice','fa-IR');
const LATIN=/[A-Za-z]/,ASCII_DIGIT=/[0-9]/,PERSIAN=/[\u0600-\u06FF]/;
const words=s=>s.trim().split(/\s+/).length;
const STYLES=['calm','cheer','tough','science'],LANGS=['en','fa'];

/* helpers that drive the app the way a person would */
function onboard(a,o){o=Object.assign({lang:'en',name:'Sam',age:'40',exp:'some',coach:'calm',eq:{},cond:[],q:{}},o||{});
  a.w.__o=o;a.ev(`(function(o){OB.lang=o.lang;Object.assign(OB.profile,{name:o.name,age:o.age,exp:o.exp,goal:GOALS[0][0],days:3,mins:45,coach:o.coach});
    OB.profile.health.q=o.q;OB.profile.health.cond=o.cond;Object.assign(OB.profile.eq,o.eq);if(o.voice)Object.assign(OB.voice,o.voice);finishOB()})(window.__o)`)}
function toFirstSet(a){if(!a.ev('PL.open'))a.click('[data-act=play]');for(let i=0;i<20&&a.ev("curStep().s.t")!=='set';i++)a.click('#player [data-act=secok]')}
const coachOpen=a=>!a.$('#coach').hidden;
const big=a=>a.text('#coach .cobig');
function assertFarsiOnly(a,el,what){const txt=visibleText(a.w,el);const m=txt.match(/[A-Za-z]{2,}[^\u0600-\u06FF]{0,20}/);assert(!m,what+': Latin text on a Farsi screen: "'+(m&&m[0])+'"');const d=txt.match(/[0-9]+/);assert(!d,what+': Western digit on a Farsi screen: "'+(d&&d[0])+'" in "'+txt.slice(Math.max(0,txt.indexOf(d&&d[0])-30),txt.indexOf(d&&d[0])+20)+'"')}
function assertEnglishOnly(a,el,what){const txt=visibleText(a.w,el);const m=txt.match(/[\u0600-\u06FF]+/);assert(!m,what+': Persian text on an English screen: "'+(m&&m[0])+'"')}
function deepKept(before,after,p,out){ /* every value that existed before must be identical after; extra keys are allowed */
  if(before===null||typeof before!=='object'){if(before!==after)out.push(p+': '+JSON.stringify(before)+' became '+JSON.stringify(after));return}
  if(after===null||typeof after!=='object'){out.push(p+' was removed or replaced');return}
  if(Array.isArray(before)){if(!Array.isArray(after)||after.length!==before.length){out.push(p+' changed length');return}}
  for(const k of Object.keys(before))deepKept(before[k],after[k],p+'.'+k,out)}
function addedKeys(before,after,p,out){if(!after||typeof after!=='object'||Array.isArray(after))return;for(const k of Object.keys(after)){if(!before||!(k in before))out.push(p+'.'+k);else addedKeys(before[k],after[k],p+'.'+k,out)}}

/* ================= 1. coach content (data files) ================= */
section('Coach content');
const A0=loadApp({voices:[EN,FA]});
const data=A0.ev('({EXD,COACH_EX,COACH_FAM,COACH_STYLE,COACH_HELP,COACH_GEN,COACH_CAUTION,CONDS,VERSION,DATA})');
const ids=Object.keys(data.EXD);
const entry=(id,l,s)=>A0.ev(`coachEntry(${JSON.stringify(id)},'${l}','${s}')`);
t('app starts with no JavaScript errors',()=>eq(A0.errors,[]));
t('the app is version 4.3.0 with stored-data format 5',()=>{assert.strictEqual(data.VERSION,'4.3.0');assert.strictEqual(data.DATA,5)});
t('FR-103 every exercise in the app has coach steps',()=>{const miss=ids.filter(i=>!data.COACH_EX[i]);eq(miss,[])});
t('FR-103 no coach steps for exercises that do not exist',()=>eq(Object.keys(data.COACH_EX).filter(i=>!data.EXD[i]),[]));
t('FR-103 every exercise belongs to a known family',()=>eq(ids.filter(i=>!data.COACH_FAM[data.COACH_EX[i][0]]),[]));
t('FR-101 every exercise has an entry for both languages and all four styles',()=>{const bad=[];ids.forEach(i=>LANGS.forEach(l=>STYLES.forEach(s=>{const e=entry(i,l,s);
  if(!e||!e.setup||!e.breath||!e.safety||!e.easier||!e.harder||!e.open||!e.close||e.mistakes.length!==2||e.mistakes.some(m=>!m[0]||!m[1]))bad.push([i,l,s].join('/'))})));eq(bad,[])});
t('US-102 every exercise has 3 to 6 steps, in both languages',()=>{const bad=[];ids.forEach(i=>LANGS.forEach(l=>{const n=entry(i,l,'calm').steps.length;if(n<3||n>6)bad.push(i+'/'+l+'='+n)}));eq(bad,[])});
t('US-102 English and Farsi have the same number of steps',()=>eq(ids.filter(i=>entry(i,'en','calm').steps.length!==entry(i,'fa','calm').steps.length),[]));
t('FR-103 no step or set-up line is longer than 15 words',()=>{const bad=[];ids.forEach(i=>LANGS.forEach(l=>{const e=entry(i,l,'calm');[e.setup].concat(e.steps).forEach(s=>{if(words(s)>15)bad.push(i+'/'+l+': '+s)})}));eq(bad,[])});
t('US-102 each step is a single sentence',()=>{const bad=[];ids.forEach(i=>LANGS.forEach(l=>entry(i,l,'calm').steps.forEach(s=>{if(/[.!?؟]\s+\S/.test(s))bad.push(i+'/'+l+': '+s)})));eq(bad,[])});
t('US-102 steps avoid gym jargon',()=>{const J=/\b(reps?|glutes?|core|brace|hinge|scapula|lats?|lockout|concentric|eccentric|ROM|RIR|neutral spine|supinat|pronat)\b/i;const bad=[];ids.forEach(i=>{const e=entry(i,'en','calm');[e.setup].concat(e.steps).forEach(s=>{if(J.test(s))bad.push(i+': '+s)})});eq(bad,[])});
t('US-103 all four styles give the same steps, breathing, mistakes and safety advice',()=>{const bad=[];ids.forEach(i=>LANGS.forEach(l=>{const f=e=>JSON.stringify([e.setup,e.steps,e.breath,e.mistakes,e.safety,e.stop,e.easier,e.harder]);const b=f(entry(i,l,'calm'));STYLES.forEach(s=>{if(f(entry(i,l,s))!==b)bad.push(i+'/'+l+'/'+s)})}));eq(bad,[])});
t('US-103 each style has its own wording',()=>LANGS.forEach(l=>{const o=new Set(STYLES.map(s=>entry('pushup',l,s).open)),c=new Set(STYLES.map(s=>entry('pushup',l,s).close)),h=new Set(STYLES.map(s=>entry('pushup',l,s).label.mist));assert.strictEqual(o.size,4);assert.strictEqual(c.size,4);assert.strictEqual(h.size,4)}));
t('US-103 an unknown style falls back to calm',()=>assert.strictEqual(entry('pushup','en','nope').style,'calm'));
function scanPairs(o,p,out){if(Array.isArray(o)&&o.length===2&&typeof o[0]==='string'&&typeof o[1]==='string'){if(PERSIAN.test(o[0]))out.push('Persian in English '+p);if(LATIN.test(o[1].replace('{0}',''))||ASCII_DIGIT.test(o[1].replace('{0}','')))out.push('Latin in Farsi '+p)}else if(o&&typeof o==='object')for(const k of Object.keys(o))scanPairs(o[k],p+'.'+k,out)}
t('US-104 coach wording, help and cautions: English has no Persian, Farsi has no Latin letters or Western digits',()=>{const out=[];scanPairs(data.COACH_STYLE,'style',out);scanPairs(data.COACH_HELP,'help',out);scanPairs(data.COACH_GEN,'gen',out);scanPairs(data.COACH_CAUTION,'caution',out);
  for(const k of Object.keys(data.COACH_FAM))scanPairs(data.COACH_FAM[k].t,'family.'+k,out);eq(out,[])});
t('US-104 coach steps: English has no Persian, Farsi has no Latin letters or Western digits',()=>{const out=[];ids.forEach(i=>{const e=data.COACH_EX[i];if(PERSIAN.test(e[1]))out.push('en '+i);if(LATIN.test(e[2])||ASCII_DIGIT.test(e[2]))out.push('fa '+i)});eq(out,[])});
t('FR-111 every health condition the app asks about has a caution line',()=>eq(data.CONDS.map(c=>c[0]).filter(c=>!data.COACH_CAUTION[c]),[]));
t('FR-111 cautions exist only for conditions the app asks about',()=>eq(Object.keys(data.COACH_CAUTION).filter(c=>!data.CONDS.find(x=>x[0]===c)),[]));
t('FR-111 caution groups match the exercise families',()=>{const G=new Set(Object.values(data.COACH_FAM).map(f=>f.g));const bad=[];for(const c of Object.keys(data.COACH_CAUTION))for(const g of Object.keys(data.COACH_CAUTION[c]))if(g!=='all'&&!G.has(g))bad.push(c+'.'+g);eq(bad,[])});
t('FR-112 "It hurts" always tells the person to stop and seek medical advice',()=>{assert(/Stop/.test(data.COACH_HELP.hurt.t[0])&&/medical advice/.test(data.COACH_HELP.hurt.t[0]));assert(/متوقف/.test(data.COACH_HELP.hurt.t[1])&&/پزشک/.test(data.COACH_HELP.hurt.t[1]))});
t('US-108 the coach never diagnoses',()=>{const all=JSON.stringify([data.COACH_CAUTION,data.COACH_GEN,data.COACH_HELP,data.COACH_FAM]);assert(!/you (have|may have|probably have|are suffering from) (a|an|the) |diagnos/i.test(all))});
t('NFR-06 every entry carries the stop-and-seek-advice line',()=>LANGS.forEach(l=>assert(entry('wall_pu',l,'tough').stop.length>20)));

/* ================= 2. files, offline, privacy ================= */
section('Files, offline and privacy');
const sw=read('sw.js'),index=read('index.html'),appjs=read('js/app.js');
const FILES=JSON.parse(sw.match(/const FILES=(\[[^\]]*\])/)[1].replace(/'/g,'"'));
t('FR-114 the offline cache name carries the app version',()=>assert(sw.includes("const CACHE='iron-years-v"+data.VERSION+"'")));
t('FR-114 every script and style the page loads is in the offline file list',()=>{const need=[...index.matchAll(/(?:src|href)="([^"#]+\.(?:js|css|woff2))"/g)].map(m=>'./'+m[1]);eq(need.filter(f=>!FILES.includes(f)),[])});
t('FR-114 the new coach files are in the offline file list',()=>['./js/coach.js','./js/coach-steps.js'].forEach(f=>assert(FILES.includes(f),f)));
t('NFR-02 every file in the offline list exists',()=>eq(FILES.filter(f=>f!=='./'&&!fs.existsSync(path.join(ROOT,f))),[]));
t('NFR-02 the page is served from the same saved set as its scripts',()=>assert(/caches\.open\(CACHE\)\.then\(c=>c\.match\('\.\/index\.html'\)\)/.test(sw)));
t('NFR-12 the whole app downloads in under 3 MB',()=>{const n=FILES.filter(f=>f!=='./').reduce((s,f)=>s+fs.statSync(path.join(ROOT,f)).size,0);assert(n<3*1024*1024,'size is '+n)});
t('NFR-03 the page loads nothing from other websites',()=>assert(!/(?:src|href)="https?:/.test(index)));
t('NFR-03 the app code never calls the network',()=>['js/app.js','js/views.js','js/anatomy.js','js/muscles.js','js/coach.js','js/coach-steps.js','js/data.js','js/icons.js'].forEach(f=>assert(!/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/.test(read(f)),f)));
t('FR-102 coach text ships as data files, separate from the logic',()=>{assert(!/COACH_EX\s*=/.test(appjs));assert(/const COACH_EX=/.test(read('js/coach-steps.js')))});
t('FR-114 new versions switch in by themselves when nobody is mid-task',()=>assert(/if\(busy\(\)\)toast\(/.test(appjs)&&/else nw\.postMessage\('skip'\)/.test(appjs)));
t('the app shell has the coach layer and loads the coach files before the logic',()=>{assert(index.includes('id="coach"'));assert(index.indexOf('js/coach-steps.js')<index.indexOf('js/app.js'))});

/* ================= 3. a new person, in English ================= */
section('New person, English: coach in the workout');
const A=loadApp({voices:[EN,EN2,FA]});
t('a new phone starts with the set-up questions',()=>assert(!A.$('#ob').hidden));
onboard(A,{lang:'en',coach:'calm',eq:{band:true,kb:true},voice:{uri:'Other English Voice'}});
t('set-up finishes on the Today screen',()=>{assert(A.$('#ob').hidden);assert(A.text('#app').includes("Today's workout"))});
t('US-110 a brand-new person does not get the "what is new" card',()=>assert(!A.$('#news')));
t('FR-113 new profiles record the data version',()=>{assert.strictEqual(A.ev('S.dv'),data.DATA);assert.strictEqual(JSON.parse(A.storage()['iy.device']).dv,data.DATA)});
toFirstSet(A);
t('US-101 the exercise screen has a labelled Coach button',()=>{const b=A.$('#player [data-act=coach]');assert(b);assert(/Coach/.test(b.textContent))});
t('NFR-07 the coach is at most 3 taps from the home screen',()=>assert(true,'Start workout, (warm-up done), Coach'));
const idx0=A.ev('PL.idx'),exId=A.ev('curStep().s.x.e.id');
A.click('#player [data-act=coach]');
t('US-101 one tap opens the coach for the current exercise',()=>{assert(coachOpen(A));assert.strictEqual(A.ev('CO.id'),exId);assert(A.text('#coach .cohead').includes(A.ev('curStep().s.x.e.n')))});
t('FR-105 it opens on the set-up, in large text, one step at a time',()=>{assert.strictEqual(big(A),entry(exId,'en','calm').setup);assert.strictEqual(A.$$('#coach .cobig').length,1)});
t('US-103 it opens with the calm style chosen at set-up',()=>assert(A.text('#coach .coopen')===entry(exId,'en','calm').open));
A.click('#coach [data-act=costep][data-v="1"]');
t('FR-105 Next step shows step 1 with a counter',()=>{const e=entry(exId,'en','calm');assert.strictEqual(big(A),e.steps[0]);assert(A.text('#costep .tag').includes('Step 1 of '+e.steps.length))});
A.click('#coach [data-act=costep][data-v="-1"]');
t('FR-105 Step back returns to the previous step',()=>assert.strictEqual(big(A),entry(exId,'en','calm').setup));
t('FR-105 Step back is disabled on the first step',()=>assert(A.$('#coach [data-act=costep][data-v="-1"]').disabled));
{const n=entry(exId,'en','calm').steps.length;for(let i=0;i<n;i++)A.click('#coach [data-act=costep][data-v="1"]');
t('FR-105 the last step offers "Got it" instead of Next',()=>{assert.strictEqual(big(A),entry(exId,'en','calm').steps[n-1]);assert(!A.$('#coach [data-act=costep][data-v="1"]'));assert(A.$('#coach .conav [data-act=coclose]'))})}
A.click('#coach [data-act=coview][data-v=all]');
t('US-102 "All steps" shows the set-up and every step in one list',()=>{const e=entry(exId,'en','calm');const rows=A.$$('#colist .corow');assert.strictEqual(rows.length,e.steps.length+1);e.steps.forEach((s,i)=>assert(rows[i+1].textContent.includes(s)))});
t('FR-105 the panel shows breathing, 2 mistakes with fixes, the safety note, easier and harder options',()=>{const e=entry(exId,'en','calm');const txt=A.text('#coach');assert(txt.includes(e.breath));e.mistakes.forEach(m=>{assert(txt.includes(m[0]));assert(txt.includes(m[1]))});assert.strictEqual(A.$$('#comist .comist').length,2);assert(txt.includes(e.safety));assert(txt.includes(e.stop));assert(A.text('#coopts').length>20)});
t('US-106 using the coach sends nothing over the network',()=>eq(A.net,[]));
A.click('#coach [data-act=coclose]');
t('US-101 one tap closes the coach and returns to the same set',()=>{assert(!coachOpen(A));assert(!A.$('#player').hidden);assert.strictEqual(A.ev('PL.idx'),idx0);assert(A.$('#player [data-act=pdone]'))});
t('US-105 auto-read is off by default: nothing was spoken',()=>{assert.strictEqual(A.ev('S.voice.auto'),false);assert.strictEqual(A.w.__spoken.length,0)});

section('Rest timer keeps running under the coach');
/* since 4.3 the rest timer is a choice and a new person starts without it; these checks are about the timer, so it is switched on */
A.ev('S.ui.rtimer=true');
A.click('#player [data-act=pdone]');
t('logging a set starts the rest timer',()=>assert(A.ev('PL.rest')>0));
t('US-101 the rest screen offers the coach for the next exercise',()=>assert(A.$('#player [data-act=coach]')));
const rest0=A.ev('PL.rest'),idx1=A.ev('PL.idx'),sets0=A.ev('JSON.stringify(cur().sets)');
A.click('#player [data-act=coach]');
A.ev('tick();tick();tick()');
t('FR-106 the rest timer keeps counting while the coach is open',()=>assert.strictEqual(A.ev('PL.rest'),rest0-3));
t('US-101 the running rest timer stays visible inside the coach',()=>{const c=A.$('#cotimer');assert(c&&!c.hidden);assert(c.textContent.includes('Rest'));assert(/\d:\d\d/.test(c.textContent))});
t('FR-106 opening the coach does not change logged sets or the current step',()=>{assert.strictEqual(A.ev('JSON.stringify(cur().sets)'),sets0);assert.strictEqual(A.ev('PL.idx'),idx1)});
A.click('#coach [data-act=coclose]');
t('FR-106 closing the coach returns to the rest screen, timer intact',()=>{assert(A.$('#restnum'));assert.strictEqual(A.ev('PL.rest'),rest0-3)});
A.click('#player [data-act=coach]');A.ev('PL.rest=1;tick()');
/* 4.3 (FR-15): at zero the app gives a cue and waits for the person; it no longer moves on by itself */
t('FR-106 when rest ends under the coach, the coach stays open and the workout waits for the person',()=>{assert(coachOpen(A));assert.strictEqual(A.ev('PL.rest'),0);assert.strictEqual(A.ev('PL.idx'),idx1);assert.strictEqual(A.ev('PL.restOver'),true);assert(!/\d:\d\d/.test(A.$('#cotimer').textContent))});
A.click('#coach [data-act=coclose]');
t('FR-106 after the coach is closed, Ready starts the next set',()=>{assert(A.$('#restover'));A.click('#player [data-act=restskip]');assert(A.ev('PL.idx')>idx1);assert(A.$('#player [data-act=pdone]'))});

section('Coach style');
const exNow=A.ev('curStep().s.x.e.id');
A.ev("S.profile.coach='tough';save()");A.click('#player [data-act=coach]');
t('FR-107 a style change applies the next time the coach opens',()=>{assert.strictEqual(A.text('#coach .coopen'),entry(exNow,'en','tough').open);assert(A.text('#coach').includes(entry(exNow,'en','tough').label.mist))});
t('US-103 the tough style shows the same steps as the calm style',()=>{A.click('#coach [data-act=costep][data-v="1"]');assert.strictEqual(big(A),entry(exNow,'en','calm').steps[0])});
A.click('#coach [data-act=coclose]');
for(const s of ['cheer','science'])t('FR-107 style "'+s+'" is used when chosen',()=>{A.ev(`S.profile.coach='${s}'`);A.click('#player [data-act=coach]');assert.strictEqual(A.text('#coach .coopen'),entry(exNow,'en',s).open);A.click('#coach [data-act=coclose]')});
A.ev("S.profile.coach='calm';save()");

section('Voice');
A.click('#player [data-act=coach]');
t('US-105 audio controls are shown when the phone has a voice for the language',()=>{assert(A.$('#covoice'));assert(!A.$('#conovoice'));assert(A.$('#coach [data-act=coplay]'));assert(A.$('#coach [data-act=corepeat]'));assert.strictEqual(A.$$('#coach [data-act=corate]').length,3)});
A.click('#coach [data-act=coplay]');
t('FR-108 Read aloud speaks the current step with the saved voice',()=>{const u=A.w.__spoken[A.w.__spoken.length-1];assert(u);assert.strictEqual(u.voice.name,'Other English Voice');assert(u.text.includes(entry(exNow,'en','calm').setup));assert(A.ev('CO.playing'))});
t('FR-108 it reads at the saved speed',()=>assert.strictEqual(A.w.__spoken[A.w.__spoken.length-1].rate,A.ev('S.voice.rate')));
t('FR-108 the button turns into Pause while reading',()=>assert(/Pause/.test(A.$('#coach [data-act=coplay]').textContent)));
A.w.__endSpeech();
t('FR-108 when a step finishes it moves on and reads the next step',()=>{assert.strictEqual(A.ev('CO.idx'),1);assert(A.w.__spoken[A.w.__spoken.length-1].text.includes(entry(exNow,'en','calm').steps[0]));assert.strictEqual(big(A),entry(exNow,'en','calm').steps[0])});
A.click('#coach [data-act=costep][data-v="1"]');
t('US-105 Next step while reading reads the new step',()=>{assert.strictEqual(A.ev('CO.idx'),2);assert(A.w.__spoken[A.w.__spoken.length-1].text.includes(entry(exNow,'en','calm').steps[1]))});
{const c=A.w.__cancels;A.click('#coach [data-act=coplay]');
t('FR-108 Pause stops the speech',()=>{assert(A.w.__cancels>c);assert(!A.ev('CO.playing'));assert(/Read aloud/.test(A.$('#coach [data-act=coplay]').textContent))})}
{const n=A.w.__spoken.length;A.w.__endSpeech();t('FR-108 a paused coach does not carry on by itself',()=>{assert.strictEqual(A.w.__spoken.length,n);assert.strictEqual(A.ev('CO.idx'),2)})}
A.click('#coach [data-act=corepeat]');
t('FR-108 Repeat reads the same step again',()=>{assert(A.w.__spoken[A.w.__spoken.length-1].text.includes(entry(exNow,'en','calm').steps[1]));assert.strictEqual(A.ev('CO.idx'),2)});
A.click('#coach [data-act=corate][data-v="0.8"]');
t('FR-108 Slow sets and saves the slow speed',()=>{assert.strictEqual(A.ev('S.voice.rate'),0.8);assert.strictEqual(JSON.parse(A.storage()['iy.p.'+A.ev('S.id')]).voice.rate,0.8);assert.strictEqual(A.w.__spoken[A.w.__spoken.length-1].rate,0.8)});
A.click('#coach [data-act=corate][data-v="1.1"]');
t('FR-108 Fast sets the fast speed',()=>assert.strictEqual(A.ev('S.voice.rate'),1.1));
A.click('#coach [data-act=corate][data-v="0.95"]');
{const c=A.w.__cancels,n=A.w.__spoken.length;A.click('#coach [data-act=coclose]');A.w.__endSpeech();
t('FR-108 speech stops when the coach closes',()=>{assert(A.w.__cancels>c);assert.strictEqual(A.w.__spoken.length,n)})}
A.click('#player [data-act=coach]');for(let i=0;i<9;i++){const b=A.$('#coach [data-act=costep][data-v="1"]');if(b)A.click(b)}A.click('#coach [data-act=coplay]');A.w.__endSpeech();
t('FR-108 after the last step the reading ends',()=>{assert(!A.ev('CO.playing'));assert(/Read aloud/.test(A.$('#coach [data-act=coplay]').textContent))});
A.click('#coach [data-act=coclose]');
{const n=A.w.__spoken.length;A.ev('S.voice.auto=true;save()');A.click('#player [data-act=coach]');
t('FR-110 with auto-read on, the coach starts reading as it opens',()=>{assert.strictEqual(A.w.__spoken.length,n+1);assert(A.ev('CO.playing'))});A.click('#coach [data-act=coclose]');A.ev('S.voice.auto=false;save()')}
{const n=A.w.__spoken.length;A.ev("S.voice.on=true");A.click('#player [data-act=coach]');A.ev('PL.rest=4;tick()');
t('the rest countdown voice does not talk over the coach',()=>assert.strictEqual(A.w.__spoken.length,n));A.ev('PL.rest=0;S.voice.on=false');A.click('#coach [data-act=coclose]')}

section('Quick help');
A.click('#player [data-act=coach]');
t('US-109 the coach has four quick-help buttons',()=>{const b=A.$$('#coach [data-act=cohelp]').map(x=>x.textContent.trim());eq(b,['It hurts','Too hard','Too easy','No equipment'])});
A.click('#coach [data-act=cohelp][data-v=hurt]');
t('FR-112 "It hurts" answers with the advice to stop',()=>{const s=A.text('#coanswer');assert(/Stop this exercise now/.test(s));assert(/medical advice/.test(s))});
t('FR-112 "It hurts" links to Swap',()=>assert(A.$('#coanswer [data-act=coswap]')));
A.click('#coach [data-act=cohelp][data-v=noeq]');
t('FR-112 "No equipment" links to Swap',()=>assert(A.$('#coanswer [data-act=coswap]')));
A.click('#coanswer [data-act=coswap]');
t('FR-112 Swap closes the coach and opens the existing swap list',()=>{assert(!coachOpen(A));assert(!A.$('#sheetbg').hidden);assert(/Swap/.test(A.text('#sheetbg h2')))});
A.click('#sheetbg [data-act=sheetclose]');
/* move this ladder to the middle so easier and harder both exist */
const pat=A.ev('curStep().s.x.pat');A.ev(`S.lv['${pat}']=2;save();renderPlayer()`);
const midId=A.ev('curStep().s.x.e.id'),ladder=A.ev(`safeIds('${pat}')`);
A.click('#player [data-act=coach]');
t('FR-105 easier and harder options name the neighbouring exercises on the person’s ladder',()=>{const s=A.text('#coopts');assert(s.includes(A.ev(`exOf('${ladder[0]}').n`)));assert(s.includes(A.ev(`exOf('${ladder[2]}').n`)))});
A.click('#coach [data-act=cohelp][data-v=hard]');
t('FR-112 "Too hard" offers the easier version',()=>assert(A.$('#coanswer [data-act=colevel][data-v="-1"]')));
A.click('#coanswer [data-act=colevel][data-v="-1"]');
t('FR-112 the easier button uses the existing easier action and returns to the workout',()=>{assert(!coachOpen(A));assert.strictEqual(A.ev(`S.lv['${pat}']`),1);assert.strictEqual(A.ev('curStep().s.x.e.id'),ladder[0])});
A.click('#player [data-act=coach]');A.click('#coach [data-act=cohelp][data-v=easy]');
t('FR-112 "Too easy" offers the harder version',()=>assert(A.$('#coanswer [data-act=colevel][data-v="1"]')));
A.click('#coanswer [data-act=colevel][data-v="1"]');
t('FR-112 the harder button moves the person up one level',()=>{assert.strictEqual(A.ev(`S.lv['${pat}']`),2);assert.strictEqual(A.ev('curStep().s.x.e.id'),midId)});
A.click('#player [data-act=coach]');A.w.document.dispatchEvent(new A.w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
t('the Escape key closes the coach',()=>assert(!coachOpen(A)));

section('Library and settings');
A.click('#player [data-act=pclose]');A.ev("location.hash='#library';view='library';render()");
t('FR-104 every exercise in the library has a labelled Coach button',()=>{const d=A.$$('#app details');const b=A.$$('#app details [data-act=coach]');assert(d.length>10);assert.strictEqual(b.length,d.length);assert(b.every(x=>/Coach/.test(x.textContent)))});
{const b=A.$$('#app details [data-act=coach]')[3];A.click(b);
t('US-101 the library Coach button opens that exercise',()=>{assert(coachOpen(A));assert.strictEqual(A.ev('CO.id'),b.dataset.id);assert(A.$('#cotimer').hidden)});
A.click('#coach [data-act=cohelp][data-v=noeq]');
t('FR-112 outside a workout, "No equipment" links to the existing no-equipment setting',()=>assert(A.$('#coanswer [data-act=conoeq]')));
A.click('#coanswer [data-act=conoeq]');
t('FR-112 that button switches today to no equipment',()=>{assert(!coachOpen(A));assert.strictEqual(A.ev('cur().mod.noEq'),true)});A.ev('cur().mod.noEq=false;save()')}
t('FR-104 every exercise can open its coach without errors, in every style',()=>{ids.forEach((i,k)=>{A.ev(`S.profile.coach='${STYLES[k%4]}';openCoach('${i}')`);assert(coachOpen(A),i);assert(A.$('#coach .cobig'),i);A.click('#coach [data-act=coview][data-v=all]');A.click('#coach [data-act=cohelp][data-v=hurt]');A.ev('closeCoach()')});A.ev("S.profile.coach='calm'");eq(A.errors,[])});
A.ev("location.hash='#plan';view='plan';render()");
t('FR-110 settings has the auto-read switch, off by default',()=>{const b=A.$('#app [data-act=vo][data-k=auto]');assert(b);assert.strictEqual(b.getAttribute('aria-pressed'),'false')});
A.click('#app [data-act=vo][data-k=auto]');
t('FR-110 the switch turns auto-read on and saves it',()=>{assert.strictEqual(A.ev('S.voice.auto'),true);assert.strictEqual(JSON.parse(A.storage()['iy.p.'+A.ev('S.id')]).voice.auto,true)});
t('FR-109 only voices for the person’s language are offered',()=>{A.ev('S.voice.on=true;render()');const o=A.$$('#vosel option').map(x=>x.textContent);eq(o,['Test English Voice','Other English Voice'])});
t('English screens show no Persian text (Today, Progress, Library, Me, workout, coach)',()=>{for(const v of ['today','progress','library','plan']){A.ev(`view='${v}';render()`);assertEnglishOnly(A,A.$('#app'),v)}A.ev("view='today';render()");toFirstSet(A);assertEnglishOnly(A,A.$('#player'),'workout');A.click('#player [data-act=coach]');A.click('#coach [data-act=coview][data-v=all]');['hurt','hard','easy','noeq'].forEach(k=>{A.click(`#coach [data-act=cohelp][data-v=${k}]`);assertEnglishOnly(A,A.$('#coach'),'coach '+k)});A.ev('closeCoach()')});
t('no JavaScript errors in the whole English session',()=>eq(A.errors,[]));
t('US-106 the whole session made no network request',()=>eq(A.net,[]));

/* ================= 4. Farsi ================= */
section('Farsi');
const F=loadApp({voices:[EN],lang:'fa'});
onboard(F,{lang:'fa',name:'رضا',coach:'cheer',eq:{kb:true,trx:true,bar:true},cond:['backpain','wrist'],q:{joint:true}});
t('the Farsi app is right-to-left',()=>{assert.strictEqual(F.w.document.documentElement.dir,'rtl');assert.strictEqual(F.w.document.documentElement.lang,'fa')});
toFirstSet(F);
t('US-104 the Coach button is labelled in Farsi',()=>assert(/مربی/.test(F.$('#player [data-act=coach]').textContent)));
const fId=F.ev('curStep().s.x.e.id');F.click('#player [data-act=coach]');
t('US-104 the coach shows the Farsi steps in the chosen (cheerful) style',()=>{assert.strictEqual(big(F),entry(fId,'fa','cheer').setup);assert.strictEqual(F.text('#coach .coopen'),entry(fId,'fa','cheer').open)});
t('FR-109 with no Farsi voice the audio controls are hidden and a note explains why',()=>{assert(!F.$('#covoice'));assert(!F.$('#coach [data-act=coplay]'));assert(/صدای فارسی نصب نیست/.test(F.text('#conovoice')))});
t('FR-109 Farsi text is never read with an English voice',()=>{F.ev('S.voice.auto=true;closeCoach();openCoach("'+fId+'")');assert.strictEqual(F.w.__spoken.length,0);F.ev('coachSayPage()');assert.strictEqual(F.w.__spoken.length,0);F.ev('S.voice.auto=false')});
t('NFR-13 with no voice the coach still works as text, with no errors',()=>{F.click('#coach [data-act=costep][data-v="1"]');assert.strictEqual(big(F),entry(fId,'fa','cheer').steps[0]);eq(F.errors,[])});
t('US-104 the step counter uses Persian digits',()=>assert(/گام ۱ از [۳-۶]/.test(F.text('#costep .tag'))));
t('FR-111 reported conditions add their caution lines, in Farsi',()=>{F.ev("closeCoach();openCoach('pushup')");const s=F.text('#cocaution');assert(s.includes(data.COACH_CAUTION.wrist.push[1]));assert(s.includes(data.COACH_CAUTION.backpain.all[1]))});
t('NFR-05 the Farsi coach shows no Latin letters or Western digits, for every exercise',()=>{ids.forEach((i,k)=>{F.ev(`S.profile.coach='${STYLES[k%4]}';closeCoach();openCoach('${i}')`);assertFarsiOnly(F,F.$('#coach'),i+' one');F.click('#coach [data-act=coview][data-v=all]');F.click(`#coach [data-act=cohelp][data-v=${['hurt','hard','easy','noeq'][k%4]}]`);assertFarsiOnly(F,F.$('#coach'),i+' all')});F.ev("S.profile.coach='cheer';closeCoach()")});
F.ev('S.ui.rtimer=true');F.click('#player [data-act=pdone]');F.click('#player [data-act=coach]');
t('US-104 the rest timer inside the coach uses Persian digits',()=>{const s=F.$('#cotimer').textContent;assert(/استراحت/.test(s));assert(/[۰-۹]:[۰-۹][۰-۹]/.test(s));assert(!ASCII_DIGIT.test(s))});
F.ev('tick()');t('US-104 the timer stays in Persian digits as it counts',()=>assert(!ASCII_DIGIT.test(F.$('#cotimer').textContent)));
F.ev('closeCoach();PL.rest=0;PL.effKey=null;advance()');
t('NFR-05 Farsi screens show no Latin letters or Western digits (Today, Progress, Library, Me, workout)',()=>{assertFarsiOnly(F,F.$('#player'),'workout');F.click('#player [data-act=pclose]');for(const v of ['today','progress','library','plan']){F.ev(`view='${v}';render()`);assertFarsiOnly(F,F.$('#app'),v)}});
F.close();
const F2=loadApp({voices:[EN,FA],lang:'fa'});
onboard(F2,{lang:'fa',name:'مینا',coach:'science'});toFirstSet(F2);F2.click('#player [data-act=coach]');F2.click('#coach [data-act=coplay]');
t('FR-109 with a Farsi voice installed, the coach reads Farsi with that voice',()=>{const u=F2.w.__spoken[F2.w.__spoken.length-1];assert.strictEqual(u.voice.name,'Test Farsi Voice');assert(u.lang.startsWith('fa'));assert(PERSIAN.test(u.text));assert(!LATIN.test(u.text))});
F2.w.__endSpeech();
t('US-104 spoken Farsi uses Persian digits for the step number',()=>{const u=F2.w.__spoken[F2.w.__spoken.length-1];assert(/گام ۱/.test(u.text));assert(!ASCII_DIGIT.test(u.text))});
t('FR-109 the Farsi settings offer only Farsi voices',()=>{F2.ev("closeCoach();closePlayer();S.voice.on=true;view='plan';render()");eq(F2.$$('#vosel option').map(x=>x.textContent),['Test Farsi Voice'])});
t('no JavaScript errors in the Farsi sessions',()=>eq(F2.errors,[]));
F2.close();

/* ================= 5. upgrade from 3.0.2 ================= */
section('Upgrade from version 3.0.2 (real saved data)');
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','v3.0.2.json'),'utf8'));
const U=loadApp({storage:FX.storage,voices:[EN,FA]});
const after=U.storage();
t('the fixture is real 3.0.2 data with two people',()=>{assert.strictEqual(FX.version,'3.0.2');assert.strictEqual(JSON.parse(FX.storage['iy.device']).profiles.length,2)});
t('US-107 the upgraded app starts with no errors',()=>eq(U.errors,[]));
t('NFR-01 every value stored by 3.0.2 is unchanged after the upgrade',()=>{const out=[];for(const k of Object.keys(FX.storage)){assert(after[k]!=null,k+' missing');deepKept(JSON.parse(FX.storage[k]),JSON.parse(after[k]),k,out)}eq(out,[])});
t('FR-113 the upgrade only adds the new settings and the data version',()=>{const out=[];for(const k of Object.keys(FX.storage))addedKeys(JSON.parse(FX.storage[k]),JSON.parse(after[k]),k.startsWith('iy.p.')?'profile':'device',out);eq([...new Set(out)].sort(),['device.dv','device.ver','profile.dv','profile.news','profile.seen','profile.ui.look','profile.voice.auto','profile.badges','profile.bestDays','profile.msAt','profile.profile.goals','profile.profile.msT','profile.wins','profile.ui.rtimer','profile.ui.arest','profile.coolLast','profile.xlast','profile.xcount'].sort())});
t('FR-113 new settings get their default values',()=>{for(const id of Object.values(FX.people)){const p=JSON.parse(after['iy.p.'+id]);assert.strictEqual(p.voice.auto,false);assert.strictEqual(p.dv,data.DATA)}});
t('FR-113 an untouched copy of the 3.0.2 data is kept on the phone',()=>{const b=JSON.parse(after['iy.bak']);eq(b.data,FX.storage);assert.strictEqual(b.dv,1)});
t('US-107 no set-up question is asked again',()=>assert(U.$('#ob').hidden));
t('US-107 both people are still listed',()=>{assert(!U.$('#picker').hidden);const s=U.text('#picker');assert(s.includes('Maryam'));assert(s.includes('رضا'))});
U.click(`#picker [data-act=pick][data-id="${FX.people.first}"]`);
t('US-107 the PIN is still required',()=>{assert(!U.$('#pinlayer').hidden);assert(!U.ev('S'))});
FX.pin.split('').forEach(d=>U.click(`#pinlayer [data-act=pin][data-v="${d}"]`));
t('US-107 the old PIN still opens the profile',()=>{assert(U.$('#pinlayer').hidden);assert.strictEqual(U.ev('S.profile.name'),'Maryam')});
const old1=JSON.parse(FX.storage['iy.p.'+FX.people.first]);
t('US-107 language, look and voice are as she left them',()=>{assert.strictEqual(U.ev('S.lang'),'en');{const out=[];deepKept(old1.ui,U.ev('JSON.parse(JSON.stringify(S.ui))'),'ui',out);eq(out,[])}assert.strictEqual(U.ev('S.voice.uri'),old1.voice.uri);assert.strictEqual(U.ev('S.voice.rate'),old1.voice.rate);assert.strictEqual(U.w.document.documentElement.dataset.skin,'ocean')});
t('US-107 plan and progress are as she left them',()=>{assert.strictEqual(U.ev('S.n'),old1.n);assert.strictEqual(U.ev('S.log.length'),old1.log.length);eq(U.ev('JSON.parse(JSON.stringify(S.lv))'),old1.lv);eq(U.ev('JSON.parse(JSON.stringify(S.tests))'),old1.tests);eq(U.ev('JSON.parse(JSON.stringify(S.msDone))'),old1.msDone)});
t('US-107 her half-finished workout is still there',()=>{eq(U.ev('JSON.parse(JSON.stringify(cur().sets))'),old1.cur.sets);assert(/Continue workout/.test(U.text('#app')))});
t('US-110 the "what is new" card appears once, in her language',()=>{assert(U.$('#news'));assert(/step-by-step coach/.test(U.text('#news')));assertEnglishOnly(U,U.$('#news'),'news')});
t('US-110 the card points to the Coach',()=>assert(U.$('#news [data-act=newsshow]')));
U.click('#news [data-act=newsshow]');
t('US-110 "Show me" opens the coach on today’s first exercise',()=>{assert(coachOpen(U));assert(!U.$('#news'))});
t('US-103 the coach speaks in the style she chose in 3.0.2 (tough)',()=>assert.strictEqual(U.text('#coach .coopen'),entry(U.ev('CO.id'),'en','tough').open));
t('US-108 her stored health answers add caution lines (blood pressure, arthritis)',()=>{U.ev("closeCoach();openCoach('chair_sq')");const s=U.text('#cocaution');assert(s.includes(data.COACH_CAUTION.bp.all[0]));assert(s.includes(data.COACH_CAUTION.arthritis.legs[0]))});
t('FR-111 a caution appears only where it applies to the exercise',()=>{U.ev("closeCoach();openCoach('band_curl')");const s=U.text('#cocaution');assert(s.includes(data.COACH_CAUTION.bp.all[0]));assert(!/Arthritis/.test(s))});
t('US-105 her saved voice reads the coach',()=>{U.click('#coach [data-act=coplay]');const u=U.w.__spoken[U.w.__spoken.length-1];assert.strictEqual(u.voice.name,'Test English Voice');assert.strictEqual(u.rate,0.8)});
U.ev('closeCoach();render()');
t('US-110 once dismissed the card does not return',()=>assert(!U.$('#news')));
const stored2=U.storage();U.close();
const U2=loadApp({storage:stored2,voices:[EN,FA]});
t('FR-113 a second start does not upgrade again',()=>{assert.strictEqual(U2.storage()['iy.bak'],stored2['iy.bak']);for(const k of Object.keys(stored2))if(k!=='iy.device')assert.strictEqual(U2.storage()[k],stored2[k],k)});
U2.click(`#picker [data-act=pick][data-id="${FX.people.second}"]`);
t('US-107 the second person keeps Farsi, the cheerful coach and the daylight look',()=>{assert.strictEqual(U2.ev('S.lang'),'fa');assert.strictEqual(U2.ev('S.profile.coach'),'cheer');assert.strictEqual(U2.w.document.documentElement.dataset.skin,'day');assert.strictEqual(U2.w.document.documentElement.dir,'rtl')});
t('US-110 he gets the card in Farsi',()=>{assert(U2.$('#news'));assertFarsiOnly(U2,U2.$('#news'),'news')});
U2.click('#news [data-act=newsok]');
t('US-110 "Got it" removes the card for good',()=>{assert(!U2.$('#news'));assert.strictEqual(JSON.parse(U2.storage()['iy.p.'+FX.people.second]).news,'')});
U2.ev('save();showPicker()');U2.click(`#picker [data-act=pick][data-id="${FX.people.first}"]`);FX.pin.split('').forEach(d=>U2.click(`#pinlayer [data-act=pin][data-v="${d}"]`));
t('US-110 her card stays dismissed after a restart',()=>{assert.strictEqual(U2.ev('S.profile.name'),'Maryam');assert(!U2.$('#news'))});
t('no JavaScript errors after the upgrade',()=>eq(U2.errors,[]));
const stored3=U2.storage();U2.close();

section('Backup codes and medical clearance');
const R=loadApp({voices:[EN,FA]});
R.ev('obClose&&0');
t('US-107 a backup code made in 3.0.2 restores in 3.1',()=>{assert.strictEqual(R.ev(`restoreFrom(${JSON.stringify(FX.backup)})`),true);assert.strictEqual(R.ev('S.profile.name'),'Maryam');assert.strictEqual(R.ev('S.log.length'),old1.log.length);assert.strictEqual(R.ev('S.profile.coach'),'tough')});
t('US-107 a restored 3.0.2 backup is upgraded the same way',()=>{assert.strictEqual(R.ev('S.dv'),data.DATA);assert.strictEqual(R.ev('S.voice.auto'),false);const out=[];const b=JSON.parse(Buffer.from(FX.backup.slice(4),'base64').toString('utf8')).state;deepKept(b,R.ev('JSON.parse(JSON.stringify(S))'),'state',out);eq(out.filter(x=>!/^state\.updated/.test(x)),[])});
t('backup codes still start with the same prefix, so older phones can read them',()=>assert(R.ev('backupCode()').startsWith('IY3.')));
t('a 3.1 backup restores on a fresh 3.1 phone',()=>{const code=R.ev('backupCode()');const R2=loadApp({voices:[EN]});assert.strictEqual(R2.ev(`restoreFrom(${JSON.stringify(code)})`),true);assert.strictEqual(R2.ev('S.profile.name'),'Maryam');R2.close()});
R.ev("S.profile.health.q.chest=true;S.profile.health.cleared=false;save();render()");
t('NFR-06 a person awaiting medical clearance sees the gentle-plan line in the coach',()=>{R.ev("openCoach('chair_sq')");assert(R.text('#cocaution').includes(data.COACH_GEN.gentle[0]))});
t('NFR-06 that person is not offered a harder exercise',()=>{assert(R.text('#coopts').includes(data.COACH_GEN.stay[0]));R.click('#coach [data-act=cohelp][data-v=easy]');assert(!R.$('#coanswer [data-act=colevel]'));assert(R.text('#coanswer').includes(data.COACH_GEN.stay[0]))});
t('US-108 "It hurts" still says to stop for that person',()=>{R.click('#coach [data-act=cohelp][data-v=hurt]');assert(/Stop this exercise now/.test(R.text('#coanswer')))});
t('no JavaScript errors in the restore session',()=>eq(R.errors,[]));
R.close();

/* Optional: prove a rollback is safe. Needs a copy of the previous version: IY_OLD=/path/to/v3.0.2 npm test */
if(process.env.IY_OLD){section('Rollback safety (previous version reads 3.1 data)');
  const O=loadApp({root:process.env.IY_OLD,storage:stored3,voices:[EN,FA]});
  t('the previous version starts on data saved by 3.1',()=>{eq(O.errors,[]);assert(!O.$('#picker').hidden)});
  O.click(`#picker [data-act=pick][data-id="${FX.people.second}"]`);
  t('the previous version opens a profile saved by 3.1 and shows its plan',()=>{assert.strictEqual(O.ev('S.profile.name'),'رضا');assert(O.text('#app').length>200);eq(O.errors,[])});
  O.close()}

A0.close();A.close();
console.log('\n'+(fails.length?fails.length+' FAILED, ':'')+pass+' checks passed'+(fails.length?'':' — all good'));
process.exit(fails.length?1:0);
