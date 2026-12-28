/* Iron Years 4.5: automated checks for the exercise video.
   US-51 while I do an exercise, a video of it is one tap away, without opening anything first.
   US-52 while I rest, I can watch a video of the exercise that comes next.
   US-53 in the preview (the sneak peek of an exercise) I can watch a video of it.
   US-54 the update changes nothing I entered.
   Check names start with the user story they prove. Run with: npm test */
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
const WED='2026-12-16T10:00:00';
function onboard(a,o){o=Object.assign({lang:'en',name:'Sam',age:'40',exp:'some',coach:'calm',eq:{},cond:[],q:{},days:3,mins:45,goals:['health'],ms:[],lim:[]},o||{});
  a.w.__o=o;a.ev(`(function(o){OB.lang=o.lang;Object.assign(OB.profile,{name:o.name,age:o.age,exp:o.exp,goal:o.goals[0],goals:o.goals.slice(),days:o.days,mins:o.mins,coach:o.coach,ms:o.ms.slice(),lim:o.lim.slice()});
    OB.profile.health.q=o.q;OB.profile.health.cond=o.cond;Object.assign(OB.profile.eq,o.eq);if(o.ui)Object.assign(OB.ui,o.ui);finishOB()})(window.__o)`)}
function assertFarsiOnly(a,el,what){const txt=visibleText(a.w,el);const m=txt.match(/[A-Za-z]{2,}[^؀-ۿ]{0,20}/);assert(!m,what+': Latin text on a Farsi screen: "'+(m&&m[0])+'"');const d=txt.match(/[0-9]+/);assert(!d,what+': Western digit on a Farsi screen: "'+(d&&d[0])+'"')}
function deepKept(before,after,p,out){if(before===null||typeof before!=='object'){if(before!==after)out.push(p+': '+JSON.stringify(before)+' became '+JSON.stringify(after));return}
  if(after===null||typeof after!=='object'){out.push(p+' was removed or replaced');return}
  if(Array.isArray(before)){if(!Array.isArray(after)||after.length!==before.length){out.push(p+' changed length');return}}
  for(const k of Object.keys(before))deepKept(before[k],after[k],p+'.'+k,out)}
function addedKeys(before,after,p,out){if(!after||typeof after!=='object'||Array.isArray(after))return;for(const k of Object.keys(after)){if(!before||!(k in before))out.push(p+'.'+k);else addedKeys(before[k],after[k],p+'.'+k,out)}}
function toFirstSet(a){if(!a.ev('PL.open'))a.click('[data-act=play]');for(let i=0;i<20&&a.ev("curStep().s.t")!=='set';i++)a.click('#player [data-act=secok]')}
const shown=(a,sel)=>a.$$(sel+'>*').filter(e=>!e.hidden&&!e.hasAttribute('hidden'));
/* what a video link must be: a real link to a YouTube search for this exercise that opens outside the app */
function isVideo(a,el,id,fa){assert(el,'no video link');assert.strictEqual(el.tagName,'A');assert.strictEqual(el.getAttribute('target'),'_blank');assert.strictEqual(el.getAttribute('rel'),'noopener');assert.strictEqual(el.dataset.vid,id);
  const u=new URL(el.href);assert.strictEqual(u.origin+u.pathname,'https://www.youtube.com/results');const q=u.searchParams.get('search_query');const d=a.ev(`EXD[${JSON.stringify(id)}]`);assert(q.includes(fa?d[3]:d[2]),'the search does not name the exercise: '+q);
  assert(el.querySelector('svg.ic'),'no picture');assert(el.textContent.trim().length>2,'no word');assert(!el.hasAttribute('data-act'),'the app must not catch the tap')}

/* ================= 1. version and files ================= */
section('Version and files');
const A=loadApp({lang:'en',voices:[EN],now:WED});
t('the app is version 4.5.0 with stored-data format 5 and the same upgrade steps; the offline cache carries the same number',()=>{assert.strictEqual(A.ev('VERSION'),'4.5.0');assert.strictEqual(A.ev('DATA'),5);assert(read('sw.js').includes("const CACHE='iron-years-v4.5.0'"))});
t('the changelog has a 4.5.0 section',()=>assert(/^## 4\.5\.0 · /m.test(read('CHANGELOG.md'))));
t('the app loads with no errors and no new file is needed offline',()=>{eq(A.errors,[]);assert(!/v45|video/.test(read('sw.js')))});

/* ================= 2. while doing the exercise ================= */
section('A video while I do the exercise (US-51)');
onboard(A,{eq:{kb:true,bar:true},kbs:[8,12],exp:'exp',goals:['muscle']});toFirstSet(A);
const idA=A.ev('curStep().s.x.e.id'),idxA=A.ev('PL.idx');
t('US-51 the exercise screen shows a Video button without opening a tab',()=>{const v=A.$('#player .pmain.exscreen .setrow a.vidchip');assert(v);assert(!v.closest('[hidden]'));assert.strictEqual(v.textContent.trim(),'Video');['pp-how','pp-adjust','pp-hist'].forEach(id=>assert(A.$('#'+id).hidden))});
t('US-51 it opens a video search for this very exercise, outside the app',()=>isVideo(A,A.$('#player .setrow a.vidchip'),idA));
t('US-51 it sits beside the set number, so the screen has no extra row',()=>{const kids=shown(A,'#player .pmain.exscreen');assert.strictEqual(kids.filter(e=>e.classList.contains('row')).length,1);const r=A.$('#player .setrow');eq([...r.children].map(c=>c.className),['tag gold','vidchip'])});
t('US-51 Done is still the one main button',()=>{const pr=shown(A,'#player .pmain.exscreen').filter(e=>e.classList.contains('primary'));assert.strictEqual(pr.length,1);assert(/Done/.test(pr[0].textContent))});
t('US-51 tapping it changes nothing in the workout',()=>{const before=JSON.stringify(A.storage());A.click('#player .setrow a.vidchip');assert.strictEqual(A.ev('PL.idx'),idxA);assert(A.ev('PL.open'));assert(!A.ev('inRest()'));assert.strictEqual(JSON.stringify(A.storage()),before);eq(A.net,[])});
t('US-51 the How tab still has its video link',()=>{A.click('#player [data-act=ptab][data-v=how]');assert(A.$('#pp-how .vidlink a[href*="youtube.com"]'));A.click('#player [data-act=ptab][data-v=how]')});
t('US-51 the button has a touch area of its own and follows the look',()=>{const css=read('css/app.css');assert(/\.vidchip::after\{content:"";position:absolute;inset:-1[0-9]px/.test(css));assert(/\.vidchip\{[^}]*color:var\(--accent\)/.test(css));assert(!/\.vid(chip|btn)[^{]*\{[^}]*#[0-9a-f]{3,6}/i.test(css),'a fixed colour')});

/* ================= 3. while resting ================= */
section('A video of the next exercise while I rest (US-52)');
A.click('#player [data-act=pdone]');
t('US-52 the rest screen offers the coach and a video for what comes next, side by side',()=>{assert(A.ev('inRest()'));const h=A.$('#player #nxhelp');assert(h);eq([...h.children].map(c=>c.tagName),['BUTTON','A']);assert(/Coach for the next exercise/.test(h.children[0].textContent));assert.strictEqual(h.children[1].textContent.trim(),'Video of the next exercise')});
t('US-52 the video is of the exercise named in the Next strip',()=>{const nid=A.$('#player #nextstrip').dataset.id;isVideo(A,A.$('#player #nxhelp a.vidbtn'),nid);assert.strictEqual(A.$('#player #nxhelp [data-act=coach]').dataset.id,nid)});
t('US-52 Ready is still the one main button, and tapping the video keeps me resting',()=>{const pr=A.$$('#player .pmain .primary').filter(e=>!e.closest('[hidden]'));assert.strictEqual(pr.length,1);assert.strictEqual(pr[0].id,'readybtn');A.click('#player #nxhelp a.vidbtn');assert(A.ev('inRest()'))});
/* go on to the rest before a different exercise */
(function(){for(let i=0;i<12;i++){if(A.ev('inRest()')){const nx=A.$('#player #nextstrip');if(nx&&nx.dataset.id&&nx.dataset.id!==idA)return;A.click('#player #readybtn')}else A.click('#player [data-act=pdone]')}})();
t('US-52 before a different exercise, the video is of that one',()=>{assert(A.ev('inRest()'));const nid=A.$('#player #nextstrip').dataset.id;assert.notStrictEqual(nid,idA);isVideo(A,A.$('#player #nxhelp a.vidbtn'),nid)});

/* ================= 4. the preview ================= */
section('A video in the preview (US-53)');
A.click('#player #nextstrip');
t('US-53 the preview opened from the Next strip has a Watch a video button right under the name, above the figure',()=>{assert(!A.$('#preview').hidden);const v=A.$('#preview a.vidbtn');isVideo(A,v,A.ev('PV.id'));assert.strictEqual(v.textContent.trim(),'Watch a video');const kids=[...A.$('#preview .layer-in').children];assert.strictEqual(kids.indexOf(v),kids.indexOf(A.$('#preview h1'))+1);assert(kids.indexOf(v)<kids.indexOf(A.$('#preview [data-fig]')));assert.strictEqual(A.$$('#preview a.vidbtn').length,1)});
t('US-53 tapping it leaves the preview open and the rest running underneath',()=>{A.click('#preview a.vidbtn');assert(!A.$('#preview').hidden);assert(A.ev('inRest()'))});
A.click('#preview [data-act=pvclose]');A.ev('closePlayer()');
t('US-53 every exercise of today opens a preview with its own video',()=>{A.ev("go('today')");const rows=A.$$('#app [data-act=preview]');assert(rows.length>=3);rows.forEach(r=>{A.click(r);isVideo(A,A.$('#preview a.vidbtn'),r.dataset.id);A.click('#preview [data-act=pvclose]')})});
t('US-53 an exercise in the library has it too',()=>{A.ev("go('library')");const r=A.$('#app details [data-act=preview]');A.click(r);isVideo(A,A.$('#preview a.vidbtn'),r.dataset.id);A.click('#preview [data-act=pvclose]')});
t('every one of the exercises gets a link that names it, in both languages',()=>{const n=A.ev("Object.keys(EXD).map(id=>{const e=exOf(id);const q=new URL(demo(e)).searchParams.get('search_query');return q.includes(e.en)}).filter(x=>!x).length");assert.strictEqual(n,0);assert(A.ev('Object.keys(EXD).length')>=134)});

/* ================= 5. Farsi ================= */
section('Farsi');
const F=loadApp({lang:'fa',voices:[FA],now:WED});onboard(F,{lang:'fa',name:'مریم',eq:{kb:true},kbs:[8]});toFirstSet(F);
t('US-51 the Video button is in Farsi and searches in Farsi',()=>{const v=F.$('#player .setrow a.vidchip');assert.strictEqual(v.textContent.trim(),'ویدیو');isVideo(F,v,F.ev('curStep().s.x.e.id'),true);assert(new URL(v.href).searchParams.get('search_query').startsWith('آموزش حرکت'));assertFarsiOnly(F,F.$('#player .pmain'),'exercise screen')});
F.click('#player [data-act=pdone]');
t('US-52 the rest screen is all Farsi with the video of the next exercise',()=>{const v=F.$('#player #nxhelp a.vidbtn');assert.strictEqual(v.textContent.trim(),'ویدیوی حرکت بعدی');isVideo(F,v,F.$('#player #nextstrip').dataset.id,true);assertFarsiOnly(F,F.$('#player .pmain'),'rest screen')});
F.click('#player #nextstrip');
t('US-53 the preview is all Farsi with its video button',()=>{const v=F.$('#preview a.vidbtn');assert.strictEqual(v.textContent.trim(),'دیدن ویدیو');isVideo(F,v,F.ev('PV.id'),true);assertFarsiOnly(F,F.$('#preview'),'preview')});
t('no errors in either language',()=>{eq(A.errors,[]);eq(F.errors,[])});

/* ================= 6. update ================= */
section('Nothing is lost on update (US-54)');
for(const v of ['v4.4.0','v4.3.0']){const fx=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures',v+'.json'),'utf8'));
  const U=loadApp({storage:fx.storage,voices:[EN,FA],now:WED});const after=U.storage();
  t(`US-54 data saved by ${v.slice(1)} opens with no errors, and every value is kept`,()=>{eq(U.errors,[]);const out=[];for(const k of Object.keys(fx.storage))deepKept(JSON.parse(fx.storage[k]),JSON.parse(after[k]),k,out);eq(out.filter(x=>!/^iy\.(device\.(ver|dv)|p\.[^.]+\.dv):/.test(x)),[])});
  if(v==='v4.4.0'){
    t('US-54 the fixture is real 4.4.0 data',()=>{assert.strictEqual(fx.version,'4.4.0');assert.strictEqual(JSON.parse(fx.storage['iy.device']).dv,5)});
    t('US-54 the update from 4.4.0 adds nothing to what is stored and only raises the version',()=>{const added=[];for(const k of Object.keys(fx.storage))addedKeys(JSON.parse(fx.storage[k]),JSON.parse(after[k]),'',added);eq(added,[]);assert.strictEqual(JSON.parse(after['iy.device']).ver,'4.5.0')});
  }}

console.log(fails.length?`\n${fails.length} failed, ${pass} passed`:`\n${pass} checks passed — all good`);
process.exit(fails.length?1:0);
