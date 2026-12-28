/* Iron Years 4.4: automated checks for the new look (US-13 to US-16, FR-23 to FR-30 in docs/REQUIREMENTS-4.4.md):
   four sections that can be told apart, a picture of its own for every button and section, artwork, buttons that stand out,
   and the update from 4.3.0. Check names start with the requirement they prove. What needs a real browser (colours as drawn,
   sizes, the three looks on screen) is in v44.py.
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
const WED='2026-12-16T10:00:00';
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
const pick=(a,fx,who)=>{a.click(`#picker [data-act=pick][data-id="${fx.people[who]}"]`);if(!a.$('#pinlayer').hidden)fx.pin.split('').forEach(d=>a.click(`#pinlayer [data-act=pin][data-v="${d}"]`))};

/* colour arithmetic for the checks on the section colours */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lum=h=>{const [r,g,b]=rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const hue=h=>{const [r,g,b]=rgb(h).map(v=>v/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(!d)return -1;let x=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;x*=60;return x<0?x+360:x};
const tokens=read('css/tokens.css'),appcss=read('css/app.css');
const LOOK={navy:/:root,\[data-look=navy\]\{([^}]*)\}/,light:/\[data-look=light\]\{([^}]*)\}/,contrast:/\[data-look=contrast\]\{([^}]*)\}/};
const vars=look=>{const o={};tokens.match(LOOK[look])[1].replace(/(--[a-z0-9-]+):([^;]+)/g,(m,k,v)=>{o[k]=v.trim()});return o};
const SEC=['today','progress','library','plan'];
const SRC=['js/app.js','js/views.js','js/habit.js'].map(read).join('\n');

/* ================= 1. version and files ================= */
section('Version and files');
const A=loadApp({lang:'en',voices:[EN],now:WED});
t('the app is version 4.4.0, the stored-data format is still 5, and the offline cache carries the same number',()=>{assert.strictEqual(A.ev('VERSION'),'4.4.0');assert.strictEqual(A.ev('DATA'),5);eq(A.ev('UPGRADES.map(u=>u.to)'),[2,3,4,5]);assert(read('sw.js').includes("const CACHE='iron-years-v4.4.0'"))});
t('FR-28 the artwork ships inside the app: its file is loaded by the page and is on the offline list',()=>{assert(read('index.html').includes('<script src="js/art.js"></script>'));assert(read('sw.js').includes("'./js/art.js'"));assert(fs.existsSync(path.join(ROOT,'js/art.js')))});
t('FR-28 the artwork is drawn in the file itself: no picture file, no address and nothing fetched',()=>{const a=read('js/art.js');assert(!/<image|href=|url\(|https?:|\.png|\.jpe?g|\.webp/.test(a));eq(A.net,[])});
t('the version history describes 4.4 and the requirements are in the repository',()=>{const c=read('CHANGELOG.md');assert(/^\| 4\.4\.0 \| \d{4}-\d\d-\d\d \| `v4\.4\.0` \| `feature\/section-look` \| 5 \|$/m.test(c));assert(/^## 4\.4\.0 · \d{4}-\d\d-\d\d · /m.test(c));const r=read('docs/REQUIREMENTS-4.4.md');['US-13','US-14','US-15','US-16','FR-23','FR-30'].forEach(k=>assert(r.includes(k),k))});
if(process.env.IRON_YEARS_PREV43&&fs.existsSync(process.env.IRON_YEARS_PREV43)){const size=root=>['index.html','poster.html','sw.js'].concat(fs.readdirSync(path.join(root,'js')).map(f=>'js/'+f),fs.readdirSync(path.join(root,'css')).map(f=>'css/'+f)).reduce((a,f)=>a+fs.statSync(path.join(root,f)).size,0);
  t('NFR size: the new look adds less than 20 KB to version 4.3.0',()=>{const d=size(ROOT)-size(process.env.IRON_YEARS_PREV43);assert(d<20000,'added '+d+' bytes to 4.3.0')})}
else console.log('  (size check skipped: set IRON_YEARS_PREV43 to a folder with the 4.3.0 code)');

/* ================= 2. sections ================= */
section('Sections are easy to tell apart (US-13)');
onboard(A,{name:'Alex',goals:['health','strength'],eq:{kb:true},kbs:[8,12]});
const TITLE={today:'Today',progress:'Progress',library:'Learn',plan:'Me'};
t('FR-23 each of the four sections has a heading with its own picture, its name and one line under it',()=>{const seen=new Set(),pics=new Set();SEC.forEach(v=>{A.ev(`go('${v}')`);assert.strictEqual(A.text('#sectitle'),TITLE[v]);assert(A.text('#secsub').length>3,v+' has no line under its name');const p=A.$('#top .sectile svg.ic');assert(p,v+' has no picture');pics.add(p.innerHTML);seen.add(A.text('#sectitle'))});assert.strictEqual(seen.size,4);assert.strictEqual(pics.size,4)});
t('FR-23 the heading, the view switcher and the page all carry the section they belong to',()=>{SEC.forEach(v=>{A.ev(`go('${v}')`);['top','vsw','scroller'].forEach(k=>assert.strictEqual(A.$('#'+k).dataset.sec,v,k+' on '+v))})});
t('FR-23 the picture in the heading is the same picture as on the tab of that section',()=>{SEC.forEach(v=>{A.ev(`go('${v}')`);assert.strictEqual(A.$('#top .sectile svg.ic').innerHTML,A.$(`.tabs a[data-tab=${v}] .tabic svg.ic`).innerHTML,v)})});
t('FR-23 Week and Month keep the colour of Today and show their own name',()=>{A.ev("go('week')");assert.strictEqual(A.text('#sectitle'),'Week');assert.strictEqual(A.$('#top').dataset.sec,'today');A.ev("go('month')");assert.strictEqual(A.text('#sectitle'),'Month');A.ev("go('today')");assert.strictEqual(A.text('#sectitle'),'Today')});
t('FR-23 the Today heading shows the date in both calendars, and the Progress heading the level and the points',()=>{A.ev("go('today')");assert(A.$('#secsub .dual .d1')&&A.$('#secsub .dual .d2'));assert(/16 Dec/.test(A.text('#secsub')));assert(/Azar/.test(A.text('#secsub')));A.ev("go('progress')");assert(/points/.test(A.text('#secsub')));assert(A.text('#secsub').includes(A.ev('rank().name')))});
t('FR-23 the heading still shows the day streak, and the person can still be switched from it',()=>{A.ev("go('today')");assert(A.$('#topstreak b'));const w=A.$('#top [data-act=switch]');assert(w);assert(/Switch person: Alex/.test(w.getAttribute('aria-label')))});
t('FR-23 the styles give each section its colour on its heading, its tab and its cards',()=>{SEC.forEach(s=>{assert(appcss.includes(`[data-sec=${s}]{--sec:var(--s-${s});--sec-bg:var(--s-${s}-bg);--sec-b:var(--s-${s}-b)}`),s);assert(appcss.includes(`.tabs a[data-tab=${s}]{--sec:var(--s-${s})}`),s+' tab')});assert(/\[data-sec\]\{--accent:var\(--sec\)/.test(appcss));assert(/#top\{[^}]*background:var\(--sec-bg\)[^}]*border-bottom:3px solid var\(--sec\)/.test(appcss));assert(/\.tabs a\[aria-current=page\] \.tabic\{background:var\(--sec\)/.test(appcss))});
t('FR-24 every look defines the colour, the heading tint and the bright form of all four sections',()=>{Object.keys(LOOK).forEach(l=>{const v=vars(l);SEC.forEach(s=>['','-bg','-b'].forEach(x=>assert(/^#[0-9a-f]{6}$/.test(v['--s-'+s+x]||''),l+' --s-'+s+x)));assert(/^#[0-9a-f]{6}$/.test(v['--deep']),l+' --deep')})});
t('FR-24 within a look the four section colours are all different, and well apart',()=>{Object.keys(LOOK).forEach(l=>{const v=vars(l);const c=SEC.map(s=>v['--s-'+s]);assert.strictEqual(new Set(c).size,4,l);for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const d=Math.abs(hue(c[i])-hue(c[j]));assert(Math.min(d,360-d)>=25,l+': '+SEC[i]+' and '+SEC[j]+' are '+Math.round(Math.min(d,360-d))+' degrees apart')}})});
t('FR-24 no section colour is red: red stays for muscles',()=>{Object.keys(LOOK).forEach(l=>{const v=vars(l);SEC.forEach(s=>['','-b'].forEach(x=>{const h=hue(v['--s-'+s+x]);assert(h>=25&&h<=335,l+' --s-'+s+x+' has hue '+Math.round(h))}))});const rules=appcss.split('/* ===== 4.4')[1];assert(!/--hot|--warm/.test(rules),'a 4.4 rule uses the muscle colours')});
t('FR-24 the picture on a section tile and the selected tab reads clearly (4.5 to 1) in every look',()=>{Object.keys(LOOK).forEach(l=>{const v=vars(l);SEC.forEach(s=>{const r=ratio(v['--on'],v['--s-'+s]);assert(r>=4.5,l+' '+s+': '+r.toFixed(2))})})});
t('FR-24 the name of the section reads clearly on the tint of its heading, and its colour on the tab bar',()=>{Object.keys(LOOK).forEach(l=>{const v=vars(l);SEC.forEach(s=>{const a=ratio(v['--text'],v['--s-'+s+'-bg']);assert(a>=7,l+' '+s+' heading: '+a.toFixed(2));const b=ratio(v['--s-'+s],v['--panel']);assert(b>=4.5,l+' '+s+' tab: '+b.toFixed(2))})})});
t('FR-24 on the dark workout card the bright form of the section colour carries dark text clearly',()=>{Object.keys(LOOK).forEach(l=>{const v=vars(l);SEC.forEach(s=>{const r=ratio(v['--hero-on'],v['--s-'+s+'-b']);assert(r>=4.5,l+' '+s+': '+r.toFixed(2))})})});

/* ================= 3. pictures ================= */
section('Every button and section has its own picture (US-14)');
/* Every button that names its picture in the code, by picture. Buttons that share a picture do the same thing in different places;
   the words on the right say what. A new button must be added here on purpose, so a picture is never reused by accident. */
const PICTURES={
 back:['costep','mnav','obback'],                      /* one step back */
 check:['cleared','coclose','news41ok','news42ok','news43ok','news44ok','newsok','pdone','secok','windone','xlog'], /* done, or understood */
 clock:['mod'],close:['coclose','hideinstall','pclose','pincancel','pvclose'],  /* close or cancel what is open */
 coach:['coach','newsshow'],copy:['bkcopy'],crown:['obgoalmain'],
 down:['colevel','easier'],download:['backup','bkfile'],edit:['obedit'],erase:['pinback'],expand:['preview'],
 flag:['pfinish'],further:['msmore'],hurt:['sore'],list:['go'],lock:['pinset'],minus:['xdrop'],more:['pmore'],next:['restskip'],
 noeq:['conoeq','mod'],phone:['install'],play:['dayplay','play','pvstart','teststart'],  /* start */
 plus:['activity','newperson'],                        /* add */
 save:['actsave','testsave'],share:['bkshare','shareapp','sharewin'],shuffle:['winnext'],skip:['skipex'],
 speaker:['corepeat','ptip','say','votest'],           /* hear it */
 swap:['coswap','swap'],target:['news41goals'],tired:['light'],trash:['delprofile'],undo:['doswap'],unlock:['pinoff'],
 up:['colevel','harder'],upload:['restore','rsgo'],users:['switch'],week:['newsweek']};
t('FR-25 every button uses the picture agreed for what it does, and no picture is reused for something else',()=>{const found={};[...SRC.matchAll(/data-act="([a-z0-9]+)"[^>`]*>\s*\$\{ic\('([a-z0-9]+)'/g)].forEach(m=>{(found[m[2]]=found[m[2]]||new Set()).add(m[1])});const got={};Object.keys(found).forEach(k=>got[k]=[...found[k]].sort());eq(got,PICTURES)});
t('FR-25 buttons that used to share a picture now have their own',()=>{const of=a=>Object.keys(PICTURES).filter(k=>PICTURES[k].includes(a));[['pfinish','pdone'],['actsave','pdone'],['skipex','restskip'],['winnext','swap'],['msmore','harder'],['obgoalmain','harder'],['install','backup'],['pinoff','pinset'],['xdrop','pclose'],['doswap','obback'],['pinback','obback']].forEach(([a,b])=>{eq(of(a).length,1,a);assert(!of(b).includes(of(a)[0]),a+' and '+b+' share '+of(a)[0])})});
t('FR-25 the pictures of the four sections are used for nothing else',()=>{const uses=n=>[...(SRC+read('js/data.js')+read('js/coach.js')).matchAll(new RegExp("'"+n+"'","g"))].length;assert.strictEqual(uses('chart'),1,'chart');assert.strictEqual(uses('book'),1,'book');assert.strictEqual(uses('user'),1,'user');eq(A.ev('Object.values(SECS).map(s=>s[0])'),['today','chart','book','user'])});
t('FR-25 every picture the code asks for exists, so no button falls back to a stand-in',()=>{const I=A.ev('Object.keys(ICONS)');const asked=new Set([...(SRC+read('js/data.js')+read('js/coach.js')+read('js/recover.js')).matchAll(/\bic\('([a-z0-9]+)'/g)].map(m=>m[1]));eq([...asked].filter(n=>!I.includes(n)),[]);['flag','save','unlock','skip','shuffle','undo','further','crown','howto','adjust','history','flask','gauge','muscle','rings','erase','idcard','numbers'].forEach(n=>assert(I.includes(n),n))});
t('FR-25 no two pictures are the same drawing',()=>{const I=A.ev('ICONS');const seen={};const dup=[];Object.keys(I).forEach(k=>{const d=I[k][0];if(seen[d])dup.push(k+' = '+seen[d]);seen[d]=k});eq(dup,[])});
t('FR-25 the four views and the four tabs each have a different picture',()=>{A.ev("go('today')");const v=A.$$('#vsw button svg.ic').map(s=>s.innerHTML);assert.strictEqual(new Set(v).size,4);const tb=A.$$('.tabs a svg.ic').map(s=>s.innerHTML);assert.strictEqual(new Set(tb).size,4)});
toFirstSet(A);
t('FR-25 on the exercise screen How, Adjust and History each have their own picture, shared with no other button there',()=>{const tabs=A.$$('#player .ptabs [role=tab] svg.ic').map(s=>s.innerHTML);assert.strictEqual(new Set(tabs).size,3);const others=A.$$('#player [data-act]:not([role=tab]) svg.ic').map(s=>s.innerHTML);tabs.forEach(x=>assert(!others.includes(x)))});
t('FR-25 Finish is a flag and Done is a tick: the two can no longer be confused',()=>{const f=A.$('#player [data-act=pfinish] svg.ic').innerHTML,d=A.$('#player [data-act=pdone] svg.ic').innerHTML;assert.notStrictEqual(f,d);assert(/M5 21V4/.test(f),'Finish is not the flag');assert(/M7\.5 12\.2l3\.2 3\.2/.test(d),'Done is not the tick')});
t('FR-26 every picture on a button still stands next to a word, in the heading, the tabs, the switcher and the workout',()=>{const out=[];const chk=(root,where)=>A.$$(root+' [data-act], '+root+' a[href]').forEach(el=>{if(el.closest('[hidden]'))return;if(!el.querySelector('svg.ic'))return;const c=el.cloneNode(true);c.querySelectorAll('svg').forEach(s=>s.remove());if(c.textContent.trim().length<2&&!(el.getAttribute('aria-label')||'').trim())out.push(where+': '+el.dataset.act)});chk('#player','exercise');A.ev('closePlayer()');SEC.forEach(v=>{A.ev(`go('${v}')`);chk('#top',v+' heading');chk('.tabs','tabs');chk('#vsw','switcher');chk('#app',v)});eq(out,[]);eq(A.$$('.tabs a span').map(s=>s.textContent),['Today','Progress','Learn','Me'])});

/* ================= 4. artwork ================= */
section('Backgrounds and images (US-15)');
t('FR-27 each section heading has artwork of its own behind it',()=>{const d=new Set();SEC.forEach(v=>{A.ev(`go('${v}')`);const a=A.$('#top>.secart svg');assert(a,v);d.add(a.innerHTML)});assert.strictEqual(d.size,4);eq(A.ev('Object.keys(SECART)'),SEC)});
t('FR-27 the artwork is decoration: it is hidden from screen readers and takes no taps',()=>{A.ev("go('today')");assert.strictEqual(A.$('#top>.secart').getAttribute('aria-hidden'),'true');assert(/\.secart\{[^}]*pointer-events:none/.test(appcss))});
t('FR-27 the artwork takes the colour of its section and uses no colour of its own',()=>{const a=read('js/art.js');assert(!/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/.test(a.replace(/\/\*[\s\S]*?\*\//g,'')));assert(/\.secart\{[^}]*color:var\(--sec\)/.test(appcss))});
t('FR-27 every line of the artwork stays inside its own frame, so nothing reaches past the edge of the screen',()=>{const S=A.ev('SECART');Object.keys(S).forEach(k=>{[...S[k].matchAll(/<circle cx="([\d.]+)" cy="[\d.-]+" r="([\d.]+)"/g)].forEach(m=>{assert(+m[1]-+m[2]>=0&&+m[1]+ +m[2]<=240,k+' circle')});[...S[k].matchAll(/<rect x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)].forEach(m=>assert(+m[1]>=0&&+m[1]+ +m[2]<=240,k+' rect'))});assert(/viewBox="0 0 240 72" preserveAspectRatio="xMaxYMax meet"/.test(A.ev("secArt('today')")))});
t('FR-27 the Progress page carries its artwork on the level card too',()=>{A.ev("go('progress')");assert(A.$('#app .hero.hasart>.secart svg'));A.ev("go('today')")});
t('FR-28 the high-contrast look leaves the artwork out',()=>assert(appcss.includes('[data-look=contrast] .secart{display:none}')));
t('FR-29 the workout screens carry no artwork and no section colour, so the move stays the focus',()=>{toFirstSet(A);assert(!A.$('#player .secart'));assert(!A.$('#player').dataset.sec);assert(!A.$('#player [data-sec]'));A.click('#player [data-act=pdone]');assert(A.ev('inRest()'));assert(!A.$('#player .secart'));A.ev('closePlayer()')});

/* ================= 5. buttons ================= */
section('Buttons that invite a tap (US-16)');
t('FR-30 the main button is raised on a darker edge of its own colour and sinks when pressed',()=>{assert(/\.btn\.primary\{box-shadow:0 4px 0 color-mix\(in srgb,var\(--accent\) 60%,var\(--deep\)\)/.test(appcss));assert(/\.btn\.white\{box-shadow:0 5px 0 color-mix\(in srgb,var\(--hero-accent\) 60%,var\(--deep\)\)/.test(appcss));assert(/\.btn\.primary:active:not\(:disabled\)[^{]*\{transform:translateY\(3px\) scale\(var\(--press\)\)/.test(appcss))});
t('FR-30 the press effect respects reduced motion and the app\'s own animation switch',()=>{assert(appcss.includes('@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}'));assert(appcss.includes(':root.nomotion *{animation:none!important;transition:none!important}'))});
t('FR-30 Start workout carries a picture and a word, and its picture sits in a circle',()=>{A.ev("go('today')");const b=A.$('#app .hero [data-act=play]');assert(b.classList.contains('white'));assert.strictEqual(b.firstElementChild.tagName.toLowerCase(),'svg');assert(/workout/.test(b.textContent));assert(/\.btn\.white>\.ic:first-child,[^{]*\{[^}]*border-radius:50%/.test(appcss))});
t('FR-30 Done carries a picture and a word, is the one main button of the exercise screen, and is green',()=>{toFirstSet(A);const b=A.$('#player [data-act=pdone]');assert(b.classList.contains('donebtn')&&b.classList.contains('primary'));assert.strictEqual(b.firstElementChild.tagName.toLowerCase(),'svg');assert(/Done/.test(b.textContent));assert.strictEqual(A.$$('#player .pmain .primary').filter(e=>!e.closest('[hidden]')).length,1);assert(/\.btn\.donebtn\.primary,[^{]*\{background-color:var\(--good\)/.test(appcss))});
t('FR-30 Ready stays the one main button of the rest screen, with a picture and a word',()=>{A.click('#player [data-act=pdone]');const b=A.$('#player #readybtn');assert(b&&b.classList.contains('primary')&&b.querySelector('svg.ic'));assert(/Ready|Next/.test(b.textContent));A.ev('closePlayer()')});
t('the screens still use no colour of their own: every colour comes from the named values',()=>eq(appcss.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/g)||[],[]));
t('no JavaScript errors in English, and nothing sent over the network',()=>{eq(A.errors,[]);eq(A.net,[])});
A.close();

/* ================= 6. Farsi ================= */
section('The new look in Farsi (one language at a time)');
const F=loadApp({lang:'fa',voices:[FA],now:WED});onboard(F,{lang:'fa',name:'سارا',goals:['health']});
const TITLEFA={today:'امروز',progress:'پیشرفت',library:'آموزش',plan:'من'};
t('the four headings are in Farsi only, with Persian digits and the Persian date first',()=>{SEC.forEach(v=>{F.ev(`go('${v}')`);assert.strictEqual(F.text('#sectitle'),TITLEFA[v]);assertFarsiOnly(F,F.$('#top'),v+' heading')});F.ev("go('today')");assert(/آذر/.test(F.$('#secsub .d1').textContent))});
t('the card about 4.4 is in Farsi only',()=>{const d=F.w.document.createElement('div');d.innerHTML=F.ev('news44()');F.w.document.body.appendChild(d);assertFarsiOnly(F,d,'news44');assert(/فهمیدم/.test(d.textContent));d.remove()});
t('no JavaScript errors in Farsi',()=>eq(F.errors,[]));
F.close();

/* ================= 7. the update from 4.3.0 ================= */
section('Nothing is lost on update');
const FX=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures','v4.3.0.json'),'utf8'));
const old1=JSON.parse(FX.storage['iy.p.'+FX.people.first]),old2=JSON.parse(FX.storage['iy.p.'+FX.people.second]);
const U=loadApp({storage:FX.storage,voices:[EN,FA],now:WED});const after=U.storage();
t('the fixture is real 4.3.0 data: two people, a PIN, progress, and no word yet about 4.4',()=>{assert.strictEqual(FX.version,'4.3.0');const d=JSON.parse(FX.storage['iy.device']);assert.strictEqual(d.dv,5);assert.strictEqual(d.ver,'4.3.0');assert.strictEqual(d.profiles.length,2);assert(old1.log.length>=1);assert(old1.seen.includes('4.3')&&!old1.seen.includes('4.4'))});
t('4.4 opens data saved by 4.3.0 with no errors and does not ask the setup questions again',()=>{eq(U.errors,[]);assert(U.$('#ob').hidden);assert(!U.$('#picker').hidden)});
t('the update changes no stored value and adds none: only the version of the app is noted',()=>{eq(Object.keys(after).sort(),Object.keys(FX.storage).sort());const out=[];for(const k of Object.keys(FX.storage))deepKept(JSON.parse(FX.storage[k]),JSON.parse(after[k]),k,out);eq(out,['iy.device.ver: "4.3.0" became "4.4.0"']);[FX.people.first,FX.people.second].forEach(id=>assert.strictEqual(after['iy.p.'+id],FX.storage['iy.p.'+id]))});
pick(U,FX,'first');
t('her name, plan, goals, look and history are as she left them',()=>{assert.strictEqual(U.ev('S.profile.name'),old1.profile.name);assert.strictEqual(U.ev('S.n'),old1.n);assert.strictEqual(U.ev('S.log.length'),old1.log.length);eq(U.ev('goalsOf()'),old1.profile.goals);eq(U.ev('S.ui'),old1.ui);eq(U.ev('S.hist'),old1.hist);assert(U.$('#daylist'))});
t('a person coming from 4.3 is told once about the new look, in her language',()=>{const n=U.$('#news44');assert(n);assert(/own colour/.test(n.textContent));assert(/Everything you entered is still here/.test(n.textContent));assertEnglishOnly(U,n,'news44');assert(!U.$('#news43')&&!U.$('#news42')&&!U.$('#news41')&&!U.$('#news'))});
U.click('#news44 [data-act=news44ok]');
t('"Got it" closes the card for good and stores only that',()=>{assert(!U.$('#news44'));U.ev('render()');assert(!U.$('#news44'));const a=JSON.parse(U.storage()['iy.p.'+FX.people.first]);eq(a.seen,old1.seen.concat('4.4'));const out=[];deepKept(old1,Object.assign({},a,{seen:old1.seen,updated:old1.updated}),'p',out);eq(out,[])});
const stored44=U.storage();U.close();
const U2=loadApp({storage:stored44,voices:[EN,FA],now:WED});pick(U2,FX,'second');
t('the second person gets the card in his language, with no Latin letters',()=>{assert.strictEqual(U2.ev('S.lang'),'fa');const n=U2.$('#news44');assert(n);assertFarsiOnly(U2,n,'news44');assert.strictEqual(U2.ev('S.n'),old2.n)});
U2.click('#news44 [data-act=news44ok]');const stored44b=U2.storage();U2.close();
{const U3=loadApp({storage:stored44b,voices:[EN,FA],now:WED});pick(U3,FX,'first');
 t('a second start shows no card to either person and changes nothing',()=>{assert(!U3.$('#news44')&&!U3.$('#news43'));const s=U3.storage();for(const k of Object.keys(stored44b))if(k!=='iy.device')assert.strictEqual(s[k],stored44b[k],k);eq(U3.errors,[])});U3.close()}
{const R=loadApp({voices:[EN,FA],now:WED});
 t('a backup code made in 4.3.0 restores in 4.4 with everything in it',()=>{assert.strictEqual(R.ev(`restoreFrom(${JSON.stringify(FX.backup)})`),true);assert.strictEqual(R.ev('S.profile.name'),old1.profile.name);assert.strictEqual(R.ev('S.n'),old1.n);assert.strictEqual(R.ev('S.dv'),5);eq(R.errors,[])});R.close()}
{const N=loadApp({lang:'en',voices:[EN],now:WED});onboard(N,{name:'New'});
 t('a person who starts with 4.4 sees no "what is new" card',()=>{assert(!N.$('#news44')&&!N.$('#news43')&&!N.$('#news'));eq(N.ev('S.seen'),['4.0','4.1','4.2','4.3','4.4'])});N.close()}

/* Rollback: version 4.3.0 must be able to read what 4.4 stores. Needs the 4.3.0 code in a folder:
   git worktree add /tmp/iy430 v4.3.0 && IRON_YEARS_PREV43=/tmp/iy430 npm test */
if(process.env.IRON_YEARS_PREV43&&fs.existsSync(process.env.IRON_YEARS_PREV43)){
  const O=loadApp({root:process.env.IRON_YEARS_PREV43,storage:stored44b,voices:[EN,FA],now:WED});
  t('rollback: version 4.3.0 opens data saved by 4.4 with no errors, plan and progress intact, and a workout can start',()=>{assert.strictEqual(O.ev('VERSION'),'4.3.0');eq(O.errors,[]);assert(O.$('#ob').hidden);pick(O,FX,'first');assert.strictEqual(O.ev('S.profile.name'),old1.profile.name);assert.strictEqual(O.ev('S.n'),old1.n);assert.strictEqual(O.ev('S.log.length'),old1.log.length);assert(O.$('#daylist'));O.click('#app [data-act=play]');assert(O.ev('PL.open'));eq(O.errors,[])});
  O.close()}
else console.log('  (rollback check skipped: set IRON_YEARS_PREV43 to a folder with the 4.3.0 code)');

console.log('\n'+(fails.length?fails.length+' FAILED, ':'')+pass+' checks passed'+(fails.length?'':' — all good'));
process.exit(fails.length?1:0);
