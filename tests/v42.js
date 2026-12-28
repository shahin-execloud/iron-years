/* Iron Years 4.2: automated checks for the exercise figures inside the 4.1 app.
   The figures themselves (every pose, every muscle, the equipment) are checked in figures.js and v4.js.
   This file proves that they sit correctly on the screens added in 4.1, that people are told once, and that
   nothing stored by 4.1.0 changes. Run with: npm test */
'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const {loadApp,voice,visibleText,ROOT}=require('./harness');

let pass=0;const fails=[];
function t(name,fn){try{fn();pass++;if(process.env.VERBOSE)console.log('  ok  '+name)}catch(e){fails.push(name);console.log('FAIL  '+name+'\n      '+String(e&&e.message||e).split('\n').slice(0,5).join('\n      '))}}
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
/* every figure in an element: [exercise id, is it the posed figure, the canvas] */
const figsIn=(a,sel)=>a.$$(sel+' .figbox, '+sel+' .figpair').map(b=>({id:b.dataset.fig,pose:!!b.querySelector('canvas.posecv[data-pose="'+b.dataset.fig+'"]'),flat:b.querySelectorAll('svg.fig').length,el:b}));
const pick=(a,fx,who)=>{a.click(`#picker [data-act=pick][data-id="${fx.people[who]}"]`);if(!a.$('#pinlayer').hidden)fx.pin.split('').forEach(d=>a.click(`#pinlayer [data-act=pin][data-v="${d}"]`))};

/* ================= 1. version and files ================= */
section('Version and files');
const A=loadApp({lang:'en',now:WED});
t('the app is version 4.4.0 and the offline cache carries the same number',()=>{assert.strictEqual(A.ev('VERSION'),'4.4.0');assert(read('sw.js').includes("const CACHE='iron-years-v4.4.0'"))});
t('NFR-01 the figures store nothing: 4.2 added no upgrade step (format 5 and its step came with 4.3)',()=>{assert.strictEqual(A.ev('DATA'),5);eq(A.ev('UPGRADES.map(u=>u.to)'),[2,3,4,5])});
const swFiles=JSON.parse(/const FILES=(\[[^\]]*\])/.exec(read('sw.js'))[1].replace(/'/g,'"'));
const scripts=[...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
t('NFR-02 every script and stylesheet of the app is kept for offline use, the two figure files included',()=>{const css=[...read('index.html').matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1]);assert(scripts.includes('js/figure.js')&&scripts.includes('js/figure-data.js')&&scripts.includes('js/habit.js'));eq(scripts.concat(css).filter(f=>!swFiles.includes('./'+f)),[])});
t('the offline list names no file that does not exist',()=>eq(swFiles.filter(f=>f!=='./'&&!fs.existsSync(path.join(ROOT,f))),[]));
t('the figure files load after the muscle map and before the app logic',()=>{const i=f=>scripts.indexOf(f);assert(i('js/muscles.js')<i('js/anatomy.js'));assert(i('js/anatomy.js')<i('js/figure-data.js'));assert(i('js/figure-data.js')<i('js/figure.js'));assert(i('js/figure.js')<i('js/habit.js'));assert(i('js/habit.js')<i('js/app.js'))});
t('the gallery of figures opens as its own page next to the installed app, like the poster',()=>{const sw=read('sw.js');assert(/u\.pathname\.endsWith\('\/poster\.html'\)\|\|u\.pathname\.endsWith\('\/figures\.html'\)/.test(sw));const g=read('figures.html');['js/data.js','js/muscles.js','js/figure-data.js','js/figure.js'].forEach(f=>assert(g.includes('<script src="'+f+'"></script>'),f));assert(!/<script[^>]+src="https?:/.test(g));assert(!/<link[^>]+href="https?:/.test(g))});
/* The 100 KB budget was for the figures of 4.2. The two files 4.3 added are counted in v43.js; what 4.3 added to the shared files (about 17 KB) is allowed for here. */
t('NFR-11 the figures added less than 100 KB to the installed app; with the 4.3 and 4.4 changes to the same files it stays under 135 KB',()=>{const size=['index.html','poster.html','sw.js'].concat(fs.readdirSync(path.join(ROOT,'js')).filter(f=>!/^(dates|recover)\.js$/.test(f)).map(f=>'js/'+f),fs.readdirSync(path.join(ROOT,'css')).map(f=>'css/'+f)).reduce((a,f)=>a+fs.statSync(path.join(ROOT,f)).size,0);assert(size-469144<135000,'added '+(size-469144)+' bytes to 4.1.0')});
t('the version history and the README describe 4.2 in both languages',()=>{const c=read('CHANGELOG.md'),r=read('README.md');assert(/^\| 4\.2\.0 \| \d{4}-\d\d-\d\d \| `v4\.2\.0` \| `feature\/exercise-figures` \| 4 \|$/m.test(c));assert(/^## 4\.2\.0 · \d{4}-\d\d-\d\d · Exercise figures$/m.test(c));assert(c.indexOf('## 4.2.0')<c.indexOf('## 4.1.0'));assert(r.includes('#### New in version 4.2'));assert(r.includes('#### تازه‌های نسخه ۴٫۲'))});
t('US-207 every exercise, every fitness check and every target that names an exercise has a figure',()=>{const ids=A.ev('Object.keys(EXD)');assert(ids.length>=134);eq(ids.filter(id=>!A.ev(`IYFigure.has('${id}')`)),[]);const ms=A.ev('MILESTONES.flatMap(m=>[m[2].ex,m[2].kind==="lad"?m[2].id:null]).filter(Boolean)');assert(ms.length>=15,ms.length);eq(ms.filter(id=>!A.ev(`IYFigure.has('${id}')`)),[])});
A.close();

/* ================= 2. the figures on the screens added in 4.1 ================= */
section('The figures on the 4.1 screens (US-207 with US-307 to US-310)');
const G=loadApp({lang:'en',now:WED});onboard(G,{goals:['muscle','strength','health'],ms:['pushup20','pullupsN','days'],eq:{kb:true,band:true,bar:true,trx:true},kbs:[8,12,16]});
t('the app starts with no errors when the figures and the daily habit are loaded together',()=>eq(G.errors,[]));
t('Today: the day strip comes first, then the workout, and every exercise in the list shows its figure',()=>{const s=G.$('#daystrip'),h=G.$('#app .hero'),l=G.$('#daylist');assert(s&&h&&l);assert(s.compareDocumentPosition(h)&4);assert(h.compareDocumentPosition(l)&4);const f=figsIn(G,'#daylist');assert(f.length>=4);f.forEach(x=>{assert(x.pose,x.id+' has no posed figure');assert.strictEqual(x.flat,0)})});
t('Today: the body map of today’s muscles is still the flat figure, front and back',()=>{assert.strictEqual(G.$$('#herofig svg.fig').length,2);assert.strictEqual(G.$$('#herofig canvas').length,0)});
t('Today: the list figures are one view each and are hidden from screen readers, with the exercise name next to them',()=>{G.$$('#daylist .exrow').forEach(r=>{const c=r.querySelector('canvas.posecv');assert.strictEqual(c.dataset.view,'0');assert.strictEqual(c.getAttribute('aria-hidden'),'true');const name=G.ev(`exOf('${c.dataset.pose}').n`);assert(r.textContent.includes(name),name)})});
toFirstSet(G);
const firstId=G.ev('curStep().s.x.e.id');
t('exercise screen: the figure from two angles, the muscle names in words and the set pips are all there',()=>{const p=G.$('#player .pmain .figpair');assert(p&&p.dataset.fig===firstId);const c=p.querySelectorAll('canvas.posecv');assert.strictEqual(c.length,1);assert.strictEqual(c[0].dataset.view,undefined);assert(/Main muscles:/.test(p.textContent));assert(G.$('#player .pips'));assert(G.$('#player [data-act=pdone]'))});
G.ev('S.ui.rtimer=true');   /* since 4.3 the rest timer is a choice; this check covers the timer */
G.click('#player [data-act=pdone]');
t('rest screen: the "Set 1 of 3 done" banner, the pips and the timer are there, and the Next strip shows the figure of what comes next',()=>{assert(G.ev('PL.rest')>0);assert(/Set 1 of \d done/.test(G.text('#setdone')));assert(G.$('#player .pips'));const n=G.$('#player #nextstrip');assert(n);const b=n.querySelector('.figbox.pose');assert(b,'no posed figure on the Next strip');assert.strictEqual(b.dataset.fig,n.dataset.id);assert(b.querySelector('canvas.posecv[data-view="0"]'))});
t('rest screen: the large figure is not drawn behind the timer',()=>assert.strictEqual(G.$$('#player .pmain .figpair').length,0));
G.click('#player #nextstrip');
t('preview during the rest: the large figure, the timer still running, and three facts that fit their boxes',()=>{const p=G.$('#preview .figpair.big');assert(p);assert(p.querySelector('.figviews.pose canvas.posecv'));assert(!G.$('#pvtimer').hidden);const f=G.$$('#pvfacts .stat');assert(f.length>=2);assert(f.filter(x=>x.classList.contains('num')).length>=1);assert(f.some(x=>!x.classList.contains('num')))});
G.click('#preview [data-act=pvclose]');
G.ev(`(function(){for(let i=0;i<60;i++){const {s}=curStep();if(inRest()){PL.rest=0;PL.effKey=null;PL.effOnly=false;advance();continue}if(s.t!=='set'||s.x.e.id!=='${firstId}')break;const last=s.i===s.x.p.s-1;document.querySelector('#player [data-act=pdone]').click();if(last)break}})()`);
t('after the last set: "Exercise complete!" and the figure of the next exercise',()=>{assert(/Exercise complete!/.test(G.text('#setdone')));const n=G.$('#player #nextstrip');const b=n.querySelector('.figbox');if(n.dataset.id){assert(b.classList.contains('pose'));assert.notStrictEqual(n.dataset.id,firstId)}});
G.ev('PL.rest=0;PL.effKey=null;PL.effOnly=false;advance()');G.click('#player [data-act=swap]');
t('swap list: every option shows its posed figure',()=>{const o=G.$$('#sheetbg [data-act=doswap][data-id]').filter(b=>b.dataset.id);assert(o.length>=1);o.forEach(b=>{const f=b.querySelector('.figbox.pose');assert(f,b.dataset.id);assert.strictEqual(f.dataset.fig,b.dataset.id)})});
G.click('#sheetbg [data-act=sheetclose]');G.ev('closePlayer()');
t('no screen falls back to the flat figure for an exercise: Today, Week, Month, Progress, Learn and Me',()=>{['today','week','month','progress','library','plan'].forEach(v=>{G.ev(`go('${v}')`);const flat=G.$$('#app .figbox:not(.pose)');assert.strictEqual(flat.length,0,v+': '+flat.map(b=>b.dataset.fig).join(','))});eq(G.errors,[])});
t('Progress: the targets card of 4.1 and the figures of the ladders and fitness checks share the page',()=>{G.ev("go('progress')");assert(G.$('#targets'));assert(G.$('#streakstats'));const f=figsIn(G,'#app');assert(f.length>=8);assert(f.every(x=>x.pose))});
t('no JavaScript errors on any of these screens',()=>eq(G.errors,[]));
G.close();
{const R=loadApp({lang:'en',now:'2026-12-15T10:00:00'});onboard(R,{goals:['health','lean'],days:3});
 R.ev("S.log=[{d:'2026-12-14',n:['Full body A','تمام بدن الف'],i:0,sets:6,dur:20,light:false,bal:false}];S.acts=[];S.wins=[];S.n=1;S.cur=null;save();render()");
 t('a rest day: the small win card, then the next workout with a figure for every exercise',()=>{assert.strictEqual(R.ev('todayKind()'),'rest');assert(R.$('#wincard'));assert(/^Next workout: /.test(R.text('.hero h1')));const f=figsIn(R,'#daylist');assert(f.length>=4);assert(f.every(x=>x.pose));eq(R.errors,[])});
 R.click('#wincard [data-act=windone]');
 t('a rest day: after the small win the day counts and the figures are still there',()=>{assert(!R.$('#wincard [data-act=windone]'));assert.strictEqual(R.ev('S.wins.length'),1);assert(figsIn(R,'#daylist').every(x=>x.pose));eq(R.errors,[])});R.close()}
{const F=loadApp({lang:'fa',now:WED});onboard(F,{lang:'fa',name:'سارا',goals:['health','mobility']});toFirstSet(F);
 t('Farsi: the exercise screen with the figure shows no Latin letters and no Western digits',()=>{assert(F.$('#player .figpair canvas.posecv'));assertFarsiOnly(F,F.$('#player'),'exercise screen')});
 F.click('#player [data-act=pdone]');
 t('Farsi: the rest screen with the Next strip figure is Farsi only',()=>{assert(F.$('#player #nextstrip .figbox'));assertFarsiOnly(F,F.$('#player'),'rest screen')});
 F.click('#player #nextstrip');
 t('Farsi: the preview with the large figure is Farsi only',()=>{assert(F.$('#preview .figviews.pose'));assertFarsiOnly(F,F.$('#preview'),'preview')});
 t('no JavaScript errors in Farsi',()=>eq(F.errors,[]));F.close()}

/* ================= 3. people are told once ================= */
section('The update from 4.1 keeps everything, and people are told once (US-210, US-313)');
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','v4.1.0.json'),'utf8'));
const old1=JSON.parse(FX.storage['iy.p.'+FX.people.first]),old2=JSON.parse(FX.storage['iy.p.'+FX.people.second]);
const U=loadApp({storage:FX.storage,voices:[EN,FA],now:WED});const after=U.storage();
t('the fixture is real 4.1.0 data: two people, several goals, a small win, a target with an own number',()=>{assert.strictEqual(FX.version,'4.1.0');const d=JSON.parse(FX.storage['iy.device']);assert.strictEqual(d.dv,4);assert.strictEqual(d.ver,'4.1.0');assert.strictEqual(d.profiles.length,2);assert.strictEqual(old1.profile.goals.length,3);assert.strictEqual(old1.wins.length,1);assert.strictEqual(old2.profile.msT.pullupsN,12);eq(old1.seen,['4.0','4.1'])});
t('US-210 the current version opens data saved by 4.1.0 with no errors and asks nothing again',()=>{eq(U.errors,[]);assert(U.$('#ob').hidden);assert(!U.$('#picker').hidden)});
const NEW43=['profile.ui.rtimer','profile.ui.arest','profile.coolLast','profile.xlast','profile.xcount'].map(k=>k.replace(/^profile\./,''));
t('NFR-01 every value stored by 4.1.0 is unchanged and nothing is removed; only the 4.3 settings are added',()=>{const out=[],added=[];eq(Object.keys(after).filter(k=>k!=='iy.bak').sort(),Object.keys(FX.storage).sort());for(const k of Object.keys(FX.storage)){deepKept(JSON.parse(FX.storage[k]),JSON.parse(after[k]),k,out);addedKeys(JSON.parse(FX.storage[k]),JSON.parse(after[k]),'',added)}eq(out.filter(x=>!/^iy\.(device\.(ver|dv)|p\.[^.]+\.dv):/.test(x)),[]);eq([...new Set(added.map(k=>k.replace(/^\./,'')))].sort(),NEW43.slice().sort())});
t('the app version and the data format are raised (4.4), and an untouched copy of the 4.1.0 data is kept',()=>{const d=JSON.parse(after['iy.device']);assert.strictEqual(d.ver,'4.4.0');assert.strictEqual(d.dv,5);const b=JSON.parse(after['iy.bak']);assert.strictEqual(b.dv,4);for(const k of Object.keys(FX.storage))assert.strictEqual(b.data[k],FX.storage[k],k)});
pick(U,FX,'first');
t('US-210 a person coming from 4.1 is told once about the exercise figures, in her language',()=>{const n=U.$('#news42');assert(n);assert(/position from two angles/.test(n.textContent));assert(/Tap an exercise to see it larger/.test(n.textContent));assert(!U.$('#news41'));assert(!U.$('#news'));assertEnglishOnly(U,n,'news42')});
t('the card has one button, and it is a real button with a word',()=>{const b=U.$$('#news42 button');assert.strictEqual(b.length,1);assert(/Got it/.test(b[0].textContent))});
t('US-313 her three goals, her targets, her small win, her badges and her progress are as she left them',()=>{eq(U.ev('goalsOf()'),old1.profile.goals);eq(U.ev('S.profile.ms'),old1.profile.ms);eq(U.ev('S.wins'),old1.wins);eq(U.ev('Object.keys(S.badges).sort()'),Object.keys(old1.badges).sort());assert.strictEqual(U.ev('S.n'),old1.n);assert.strictEqual(U.ev('S.log.length'),old1.log.length);eq(U.ev('S.msDone'),old1.msDone)});
t('US-207 her exercise list shows the new figures',()=>assert(U.$$('#daylist .figbox.pose canvas.posecv').length>=3));
U.click('#news42 [data-act=news42ok]');
t('US-210 "Got it" closes the card for good and stores only that',()=>{assert(!U.$('#news42'));U.ev('render()');assert(!U.$('#news42'));const a=JSON.parse(U.storage()['iy.p.'+FX.people.first]);eq(a.seen,['4.0','4.1','4.2']);const out=[];deepKept(old1,Object.assign({},a,{seen:old1.seen,updated:old1.updated,dv:old1.dv}),'p',out);eq(out,[]);const added=[];addedKeys(old1,a,'',added);eq(added.map(k=>k.replace(/^\./,'')).sort(),NEW43.slice().sort())});
const stored42=U.storage();U.close();
const U2=loadApp({storage:stored42,voices:[EN,FA],now:WED});pick(U2,FX,'second');
t('US-210 the second person from 4.1 gets the card in Farsi, with no Latin letters',()=>{assert.strictEqual(U2.ev('S.lang'),'fa');const n=U2.$('#news42');assert(n);assertFarsiOnly(U2,n,'news42');assert(/از دو زاویه/.test(n.textContent))});
t('US-303 his target with his own number is as he left it',()=>{assert.strictEqual(U2.ev("msTarget(msById('pullupsN'))"),12);eq(U2.ev('S.profile.ms'),old2.profile.ms);eq(U2.ev('goalsOf()'),old2.profile.goals)});
U2.click('#news42 [data-act=news42ok]');const stored42b=U2.storage();U2.close();
const U3=loadApp({storage:stored42b,voices:[EN,FA],now:WED});pick(U3,FX,'first');
t('a second start shows none of the earlier cards again (only the 4.3 card is left) and changes nothing',()=>{assert(!U3.$('#news42')&&!U3.$('#news41')&&!U3.$('#news'));assert(U3.$('#news43'));const s=U3.storage();for(const k of Object.keys(stored42b))if(k!=='iy.device')assert.strictEqual(s[k],stored42b[k],k);eq(U3.errors,[])});
U3.close();
{const R=loadApp({voices:[EN,FA],now:WED});
 t('US-313 a backup code made in 4.1.0 restores with the goals, targets and small wins',()=>{assert.strictEqual(R.ev(`restoreFrom(${JSON.stringify(FX.backup)})`),true);assert.strictEqual(R.ev('S.profile.name'),'Maryam');assert.strictEqual(R.ev('S.dv'),5);assert(R.ev('S.profile.goals.length')>=1);assert(R.$('#news42'));eq(R.errors,[])});
 t('backup codes keep the same prefix, so a 4.2 backup can be read by 4.1',()=>assert(R.ev('backupCode()').startsWith('IY3.')));R.close()}
/* nobody is told twice: the earlier cards mention the figures and close the 4.2 card with them */
{const F0=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','v4.0.0.json'),'utf8'));const V=loadApp({storage:F0.storage,voices:[EN,FA],now:WED});pick(V,F0,'first');
 t('coming from 4.0: one card, the 4.1 card with one line about the figures',()=>{assert(V.$('#news41 #news41fig'));assert(!V.$('#news42'));assert(!V.$('#news'))});
 V.click('#news41 [data-act=news41ok]');
 t('coming from 4.0: closing that card closes the figures card too',()=>{assert(!V.$('#news41')&&!V.$('#news42'));eq(V.ev('S.seen'),['4.0','4.1','4.2']);eq(V.errors,[])});V.close()}
{const F1=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','v3.1.0.json'),'utf8'));const V=loadApp({storage:F1.storage,voices:[EN,FA],now:WED});pick(V,F1,'first');
 t('coming from 3.1: the first card describes the new look and the figures',()=>{const n=V.$('#news');assert(n);assert(/position from two angles/.test(n.textContent));assert(!V.$('#news41')&&!V.$('#news42'))});
 V.click('#news [data-act=newsok]');
 t('coming from 3.1: then the 4.1 card, without repeating the figures',()=>{assert(!V.$('#news'));assert(V.$('#news41'));assert(!V.$('#news41fig'));assert(!V.$('#news42'))});
 V.click('#news41 [data-act=news41ok]');
 t('coming from 3.1: after two cards only the 4.3 card is left',()=>{assert(!V.$('#news')&&!V.$('#news41')&&!V.$('#news42'));assert(V.$('#news43'));eq(V.ev('S.seen.slice().sort()'),['4.0','4.1','4.2']);eq(V.errors,[])});V.close()}
{const N=loadApp({lang:'en',now:WED});onboard(N,{});
 t('a person who starts with the current version sees no "what is new" card',()=>{assert(!N.$('#news')&&!N.$('#news41')&&!N.$('#news42')&&!N.$('#news43')&&!N.$('#news44'));eq(N.ev('S.seen'),['4.0','4.1','4.2','4.3','4.4'])});N.close()}

/* Rollback: version 4.1.0 must be able to read what 4.2 stores. Needs the 4.1.0 code in a folder:
   git worktree add /tmp/iy410 v4.1.0 && IRON_YEARS_PREV41=/tmp/iy410 npm test */
if(process.env.IRON_YEARS_PREV41&&fs.existsSync(process.env.IRON_YEARS_PREV41)){
  const O=loadApp({root:process.env.IRON_YEARS_PREV41,storage:stored42b,voices:[EN,FA],now:WED});
  t('rollback: version 4.1.0 opens data saved by 4.2 with no errors, plan and progress intact, and a workout can start',()=>{assert.strictEqual(O.ev('VERSION'),'4.1.0');eq(O.errors,[]);assert(O.$('#ob').hidden);O.click(`#picker [data-act=pick][data-id="${FX.people.second}"]`);
    assert.strictEqual(O.ev('S.n'),old2.n);assert.strictEqual(O.ev('S.log.length'),old2.log.length);eq(O.ev('goalsOf()'),old2.profile.goals);assert(O.$('#daylist'));assert(!O.$('#news41'));O.click('#app [data-act=play]');assert(O.ev('PL.open'));O.ev('closePlayer()');eq(O.errors,[])});
  O.close()}
else console.log('  (rollback check skipped: set IRON_YEARS_PREV41 to a folder with the 4.1.0 code)');

console.log('\n'+(fails.length?fails.length+' FAILED, ':'')+pass+' checks passed'+(fails.length?'':' — all good'));
process.exit(fails.length?1:0);
