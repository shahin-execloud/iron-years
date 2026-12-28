/* Iron Years 4.4: automated checks for the soft fabric look and a person's own colours.
   US-41 a calm, soft look: rounded cards like soft cloth, fields pressed into the cloth, and room around every section.
   US-42 energetic colours that fit training, with my own main and second colour.
   US-43 nothing I chose or entered changes on update; I am told once and can try the new look.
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
const pick=(a,fx,who)=>{a.click(`#picker [data-act=pick][data-id="${fx.people[who]}"]`);if(!a.$('#pinlayer').hidden)fx.pin.split('').forEach(d=>a.click(`#pinlayer [data-act=pin][data-v="${d}"]`))};

/* the design values of each look, read from css/tokens.css */
const tokens=read('css/tokens.css'),appcss=read('css/app.css');
function block(look){const m=tokens.match(new RegExp('\\[data-look='+look+'\\]\\{([^}]*)\\}'));assert(m,'no block for '+look);const o={};m[1].split(';').forEach(d=>{const i=d.indexOf(':');if(i>0&&d.trim().startsWith('--'))o[d.slice(0,i).trim()]=d.slice(i+1).trim()});return o}
const TK={};['fabric','navy','light','contrast'].forEach(l=>TK[l]=block(l));
const rootBlock=(()=>{const m=tokens.match(/:root\{--font:[^}]*\}/);const o={};m[0].slice(6,-1).split(';').forEach(d=>{const i=d.indexOf(':');if(i>0)o[d.slice(0,i).trim()]=d.slice(i+1).trim()});return o})();
const hex=h=>{h=h.replace('#','');return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))};
const lum=c=>{const [r,g,b]=hex(c).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function hsl(c){const [r,g,b]=hex(c).map(v=>v/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}const l=(mx+mn)/2;return{h,s:d?d/(1-Math.abs(2*l-1)):0,l}}
const px=v=>parseFloat(v);
/* jsdom does not apply style sheets, so the soft fabric values are handed to the page's getComputedStyle */
function fabricStyle(a){const F=TK.fabric;a.w.getComputedStyle=()=>({getPropertyValue:n=>F[n]||''})}
const accVars=a=>['--accent','--accent2','--on','--glow','--hero-accent','--hero-on','--hero-tint'].map(n=>a.w.document.documentElement.style.getPropertyValue(n)).filter(Boolean);

/* ================= 1. version and files ================= */
section('Version and files');
const A=loadApp({lang:'en',voices:[EN],now:WED});
t('the app is version 4.4.0 with stored-data format 5 and the same upgrade steps; the offline cache carries the same number',()=>{assert.strictEqual(A.ev('VERSION'),'4.4.0');assert.strictEqual(A.ev('DATA'),5);eq(A.ev('UPGRADES.map(u=>u.to)'),[2,3,4,5]);assert(read('sw.js').includes("const CACHE='iron-years-v4.4.0'"))});
t('the changelog has a 4.4.0 section and the guide for developers describes the new values',()=>{assert(/^## 4\.4\.0 · /m.test(read('CHANGELOG.md')));const d=read('docs/DEVELOPMENT.md');['--soft','--well','--gsec','--r-dock','ui.accent'].forEach(k=>assert(d.includes(k),k))});
t('the page opens in the soft fabric look before the app has started, so nothing flashes',()=>{assert(/<html[^>]*data-look="fabric"/.test(read('index.html')));assert(read('index.html').includes('<meta name="theme-color" content="'+TK.fabric['--bg']+'">'))});

/* ================= 2. the soft fabric look ================= */
section('A calm, soft look (US-41)');
t('US-41 soft fabric defines every value the other looks define',()=>{const miss=Object.keys(TK.navy).filter(k=>!(k in TK.fabric));eq(miss,[]);['light','contrast'].forEach(l=>eq(Object.keys(TK[l]).sort(),Object.keys(TK.navy).sort()))});
t('US-41 cards are raised and fields are pressed into the cloth: every look names --soft and --well',()=>['fabric','navy','light','contrast'].forEach(l=>{assert(TK[l]['--soft'],l+' --soft');assert(TK[l]['--well'],l+' --well')}));
t('US-41 in deep blue, light and high contrast the new values change nothing',()=>['navy','light','contrast'].forEach(l=>{assert.strictEqual(TK[l]['--soft'],'0 0 0 0 transparent');assert.strictEqual(TK[l]['--well'],'inset 0 0 0 0 transparent')}));
t('US-41 cards, sections, figures and the tab bar use the raised shadow; fields use the pressed one',()=>{['.card{','.sec{','.stat{'].forEach(s=>{const r=appcss.slice(appcss.indexOf(s),appcss.indexOf('}',appcss.indexOf(s)));assert(r.includes('box-shadow:var(--edge),var(--soft)'),s)});assert(/\.hero\{[^}]*box-shadow:var\(--edge\),var\(--soft\)\}/.test(appcss));assert(/\.tabs\{[^}]*box-shadow:var\(--soft\)/.test(appcss));assert(/input\[type=text\],input\[type=number\],input\[type=tel\],textarea,select\{[^}]*box-shadow:var\(--well\)/.test(appcss))});
t('US-41 the cloth has a fine woven texture and a soft light from above',()=>{const s=TK.fabric['--shade'];assert((s.match(/repeating-linear-gradient/g)||[]).length===2,'two weaves');assert(/radial-gradient/.test(s))});
t('US-41 corners are rounder in soft fabric: cards at least 28 px, rows 22 px, small parts 16 px; the tab bar has rounded top corners',()=>{assert(px(TK.fabric['--r-l'])>=28);assert(px(TK.fabric['--r-m'])>=22);assert(px(TK.fabric['--r-s'])>=16);assert(px(TK.fabric['--r-dock'])>=20);assert(/\.tabs\{[^}]*border-radius:var\(--r-dock\) var\(--r-dock\) 0 0/.test(appcss));assert.strictEqual(rootBlock['--r-dock'],'0px')});
t('US-41 sections stand further apart in soft fabric (at least 24 px), and as before in the other looks',()=>{assert(/\.wrap\{[^}]*gap:var\(--gsec\)\}/.test(appcss));assert(px(TK.fabric['--gsec'])>=24);assert.strictEqual(rootBlock['--gsec'],'var(--g7)');['navy','light','contrast'].forEach(l=>assert(!('--gsec' in TK[l]),l))});
const PAIRS=[['--text','--bg'],['--text','--panel'],['--text','--panel2'],['--muted','--bg'],['--muted','--panel'],['--muted','--panel2'],['--on','--accent'],['--on','--good'],['--accent','--bg'],['--accent','--panel'],['--accent','--panel2'],['--accent2','--panel'],['--accent2','--panel2'],['--good','--panel'],['--good','--panel2'],['--gold','--panel'],['--gold','--panel2'],['--bad','--bg'],['--bad','--panel'],['--hero-on','--hero-accent']];
t('US-41 text contrast is at least 4.5 to 1 in soft fabric',()=>{const out=[];PAIRS.forEach(([a,b])=>{const r=ratio(TK.fabric[a],TK.fabric[b]);if(r<4.5)out.push(a+' on '+b+' = '+r.toFixed(2))});eq(out,[])});
t('US-41 text on the hero card has enough contrast in soft fabric',()=>(TK.fabric['--hero'].match(/#[0-9a-fA-F]{6}/g)||[]).forEach(c=>{assert(ratio(TK.fabric['--onhero'],c)>=4.5,c);assert(ratio(TK.fabric['--hero-accent'],c)>=4.5,'eyebrow on '+c)}));
const REDOK=['--hot','--hot-hi','--warm','--warm-hi','--glow-hot'];
t('US-42 the look\'s own colours are energetic, and red is still kept for the muscles only',()=>{const out=[];Object.keys(TK.fabric).forEach(k=>{if(REDOK.includes(k))return;(TK.fabric[k].match(/#[0-9a-fA-F]{6}\b/g)||[]).forEach(c=>{const x=hsl(c);if((x.h>=345||x.h<=18)&&x.s>.4&&x.l>.15&&x.l<.9)out.push(k+' '+c)})});eq(out,[]);const a=hsl(TK.fabric['--accent']),b=hsl(TK.fabric['--accent2']);assert(a.h>18&&a.h<45&&a.s>.8,'orange '+JSON.stringify(a));assert(b.h>190&&b.h<215&&b.s>.8,'blue '+JSON.stringify(b))});
t('US-42 muscles are red and warnings amber in soft fabric too',()=>{const x=hsl(TK.fabric['--hot']);assert((x.h>=345||x.h<=10)&&x.s>.7);assert(hsl(TK.fabric['--warm']).l>x.l+.08);const w=hsl(TK.fabric['--bad']);assert(w.h>22&&w.h<50)});
t('US-41 the soft look is the first choice and has a name in both languages',()=>{const L=A.ev('LOOKS');assert.strictEqual(L[0][0],'fabric');eq(L[0][1],['Soft fabric','پارچه‌ای نرم']);eq(L.map(l=>l[0]),['fabric','navy','light','contrast'])});

/* ================= 3. own colours ================= */
section('My own colours (US-42)');
onboard(A,{eq:{band:true}});A.ev("go('plan')");
t('US-42 a new person starts in soft fabric with the look\'s own colours, and nothing about colours is stored',()=>{assert.strictEqual(A.w.document.documentElement.dataset.look,'fabric');assert(!('accent' in A.ev('S.ui')));eq(accVars(A),[])});
t('US-42 Me shows a main and a second colour, six energetic colours each and one of my own',()=>{const p=A.$('#cpick');assert(p);eq(A.$$('#cpick .swrow').length,2);A.$$('#cpick .swrow').forEach(r=>{assert.strictEqual(r.querySelectorAll('button.swb[data-act=acc]').length,6);assert(r.querySelector('label.swb.own input[type=color]'))});eq(A.$$('#cpick .swrow')[0].getAttribute('aria-label'),'Main colour')});
t('US-42 every colour button is a real button with a name and at least the standard touch size',()=>{A.$$('#cpick button.swb').forEach(b=>assert(b.getAttribute('aria-label'),'name'));assert(/\.swb\{[^}]*width:var\(--tap\);height:var\(--tap\)/.test(appcss))});
t('US-42 the colour buttons show their colour through a named value, so the screens still have no colours of their own',()=>{assert(/\.swb\{[^}]*background:var\(--sw\)/.test(appcss));assert(/--sw:/.test(tokens))});
fabricStyle(A);
A.click('#cpick [data-act=acc][data-k=a][data-v="#3db4ff"]');
t('US-42 choosing a main colour stores it and colours the app at once',()=>{eq(A.ev('S.ui.accent'),{a:'#3db4ff',b:null});const st=A.w.document.documentElement.style;assert(st.getPropertyValue('--accent'));assert(st.getPropertyValue('--on'));assert(st.getPropertyValue('--hero-accent'));assert.strictEqual(A.$('#cpick [data-k=a][data-v="#3db4ff"]').getAttribute('aria-pressed'),'true')});
t('US-42 the choice is kept on the phone',()=>{const s=JSON.parse(A.storage()['iy.p.'+A.ev('S.id')]);eq(s.ui.accent,{a:'#3db4ff',b:null})});
A.click('#cpick [data-act=acc][data-k=b][data-v="#b6f03a"]');
t('US-42 a second colour can be chosen next to it',()=>{eq(A.ev('S.ui.accent'),{a:'#3db4ff',b:'#b6f03a'});assert(A.w.document.documentElement.style.getPropertyValue('--accent2'))});
t('US-42 with no red chosen there is no note about the muscles',()=>assert(!/shown in red/.test(A.text('#cpick'))));
A.click('#cpick [data-act=acc][data-k=a][data-v="#ff4a3d"]');
t('US-42 red can be chosen too, with a short note that the muscles then stand out less',()=>{eq(A.ev('S.ui.accent.a'),'#ff4a3d');assert(/Muscles at work are shown in red/.test(A.text('#cpick')))});
t('US-42 a colour of my own works the same way',()=>{const i=A.$('#cpick input[data-acc=a]');i.value='#7a3cff';i.dispatchEvent(new A.w.Event('input',{bubbles:true}));i.dispatchEvent(new A.w.Event('change',{bubbles:true}));eq(A.ev('S.ui.accent.a'),'#7a3cff');assert.strictEqual(A.$('#cpick label.swb.own').getAttribute('aria-pressed'),'true')});
t('US-42 any colour I choose is kept readable: at least 4.5 to 1 as text on every surface, and the words on a button read well',()=>{const surf=['--bg','--panel','--panel2'].map(k=>TK.fabric[k]);const hero=TK.fabric['--hero'].match(/#[0-9a-fA-F]{6}/g);
  ['#ff8a3d','#3db4ff','#ff4a3d','#b6f03a','#ff4fb0','#ffc83d','#202020','#0000ff','#7a3cff','#000000','#ffffff','#2a5f2a'].forEach(c=>{const x=A.ev(`readable('${c}',${JSON.stringify(surf)})`);surf.forEach(s=>assert(ratio(x,s)>=4.5,c+' -> '+x+' on '+s));const ink=A.ev(`inkOn('${x}')`);assert(ratio(ink,x)>=4.5,'ink '+ink+' on '+x);
    const y=A.ev(`readable('${c}',${JSON.stringify(hero)})`);hero.forEach(s=>assert(ratio(y,s)>=4.5,c+' on hero '+s))})});
t('US-42 a bright colour is used as it is, not washed out',()=>assert.strictEqual(A.ev(`readable('#ffc83d',${JSON.stringify(['--bg','--panel','--panel2'].map(k=>TK.fabric[k]))})`),'#ffc83d'));
A.click('#cpick [data-act=acc][data-k=b][data-v="#b6f03a"]');
t('US-42 tapping a chosen colour again goes back to the look\'s own colour for that part',()=>eq(A.ev('S.ui.accent'),{a:'#7a3cff',b:null}));
A.click('#cpick [data-act=acc][data-k=reset]');
t('US-42 "Use the look\'s own colours" removes my colours',()=>{assert.strictEqual(A.ev('S.ui.accent'),null);eq(accVars(A),[]);assert(!A.$('#cpick [data-k=reset]'))});
A.click('#cpick [data-act=acc][data-k=a][data-v="#ff8a3d"]');A.click('#app [data-act=ui][data-k=look][data-v=navy]');
t('US-42 my colours belong to soft fabric: in deep blue the picker is hidden and the look keeps its own colours',()=>{assert.strictEqual(A.w.document.documentElement.dataset.look,'navy');assert(!A.$('#cpick'));eq(accVars(A),[]);eq(A.ev('S.ui.accent'),{a:'#ff8a3d',b:null})});
A.click('#app [data-act=ui][data-k=look][data-v=fabric]');
t('US-42 back in soft fabric my colours return',()=>{assert(A.$('#cpick'));assert(A.w.document.documentElement.style.getPropertyValue('--accent'))});
A.click('#app [data-act=ui][data-k=look][data-v=contrast]');
t('US-42 the high-contrast look is never coloured by a choice of mine',()=>eq(accVars(A),[]));
t('no JavaScript errors while choosing colours',()=>eq(A.errors,[]));

const F=loadApp({lang:'fa',voices:[FA],now:WED});onboard(F,{lang:'fa',name:'Maryam'});F.ev("go('plan')");fabricStyle(F);F.click('#cpick [data-act=acc][data-k=a][data-v="#ff4a3d"]');
t('US-42 in Farsi the colour picker is all Farsi, with names for every colour',()=>{assertFarsiOnly(F,F.$('#cpick'),'colours');F.$$('#cpick button.swb').forEach(b=>assert(!/[A-Za-z]/.test(b.getAttribute('aria-label')),b.getAttribute('aria-label')))});
t('no JavaScript errors in Farsi',()=>eq(F.errors,[]));

/* setup: the look step offers the colours too */
const O=loadApp({lang:'en',voices:[EN],now:WED});
t('US-42 the look step of the setup offers soft fabric first, with the colours under it',()=>{O.ev("OB.step=obSteps().indexOf('look');renderOB()");assert.strictEqual(O.$('#ob [data-act=ui][data-k=look][aria-pressed=true]').dataset.v,'fabric');assert(O.$('#ob #cpick'));O.click('#ob [data-act=acc][data-k=a][data-v="#3db4ff"]');eq(O.ev('OB.ui.accent'),{a:'#3db4ff',b:null})});

/* ================= 4. the update from 4.3.0 ================= */
section('Nothing is lost on update, and I am told once (US-43)');
for(const v of ['v4.3.0','v4.2.0','v4.1.0']){const fx=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures',v+'.json'),'utf8'));
  const U=loadApp({storage:fx.storage,voices:[EN,FA],now:WED});const after=U.storage();
  t(`US-43 data saved by ${v.slice(1)} opens with no errors, and every value is kept`,()=>{eq(U.errors,[]);const out=[];for(const k of Object.keys(fx.storage))deepKept(JSON.parse(fx.storage[k]),JSON.parse(after[k]),k,out);eq(out.filter(x=>!/^iy\.(device\.(ver|dv)|p\.[^.]+\.dv):/.test(x)),[])});
  if(v==='v4.3.0'){
    t('US-43 the fixture is real 4.3.0 data',()=>{assert.strictEqual(fx.version,'4.3.0');assert.strictEqual(JSON.parse(fx.storage['iy.device']).dv,5)});
    t('US-43 the update from 4.3.0 adds nothing to what is stored',()=>{const added=[];for(const k of Object.keys(fx.storage))addedKeys(JSON.parse(fx.storage[k]),JSON.parse(after[k]),'',added);eq(added,[])});
    const old1=JSON.parse(fx.storage['iy.p.'+fx.people.first]);
    pick(U,fx,'first');
    t('US-43 my look stays as I had it',()=>{assert.strictEqual(U.w.document.documentElement.dataset.look,old1.ui.look||'navy');assert.notStrictEqual(old1.ui.look,'fabric')});
    t('US-43 I am told once about the soft look, with a button to try it',()=>{const n=U.$('#news44');assert(n);assert(/soft look/i.test(n.textContent));assert(U.$('#news44 [data-act=news44try]'));assert(U.$('#news44 [data-act=news44ok]'));assert(!U.$('#news43'))});
    U.click('#news44 [data-act=news44try]');
    t('US-43 "Try the soft look" switches to it, closes the card for good and stores only that',()=>{assert.strictEqual(U.w.document.documentElement.dataset.look,'fabric');assert(!U.$('#news44'));U.ev('render()');assert(!U.$('#news44'));const a=JSON.parse(U.storage()['iy.p.'+fx.people.first]);eq(a.seen,old1.seen.concat(['4.4']));assert.strictEqual(a.ui.look,'fabric');const out=[];deepKept(old1,Object.assign({},a,{seen:old1.seen,updated:old1.updated,ui:Object.assign({},a.ui,{look:old1.ui.look})}),'p',out);eq(out,[])});
    U.ev("go('plan')");U.click('#app [data-act=ui][data-k=look][data-v='+(old1.ui.look||'navy')+']');
    t('US-43 my old look is one tap away under Me',()=>assert.strictEqual(U.w.document.documentElement.dataset.look,old1.ui.look||'navy'));
    const U2=loadApp({storage:fx.storage,voices:[EN,FA],now:WED});pick(U2,fx,'first');U2.click('#news44 [data-act=news44ok]');
    t('US-43 "Got it" keeps my look and only closes the card',()=>{const a=JSON.parse(U2.storage()['iy.p.'+fx.people.first]);eq(a.seen,old1.seen.concat(['4.4']));assert.strictEqual(a.ui.look,old1.ui.look);assert(!U2.$('#news44'))});
  }
  U.close()}
const N=loadApp({lang:'en',voices:[EN],now:WED});onboard(N);
t('US-43 a person who starts with 4.4 sees no "what is new" card',()=>{assert(!N.$('#news44'));eq(N.ev('S.seen'),['4.0','4.1','4.2','4.3','4.4'])});

/* rollback: 4.3.0 opens data saved by 4.4 */
const PREV=process.env.IRON_YEARS_PREV43;
if(PREV&&fs.existsSync(path.join(PREV,'index.html'))){const st=N.storage();const id=N.ev('S.id');const s=JSON.parse(st['iy.p.'+id]);s.ui.accent={a:'#3db4ff',b:'#ff4fb0'};st['iy.p.'+id]=JSON.stringify(s);
  const O43=loadApp({root:PREV,storage:st,voices:[EN],now:WED});
  t('US-43 rollback: 4.3.0 opens data saved by 4.4 in soft fabric with own colours, with no errors, and shows deep blue',()=>{eq(O43.errors,[]);assert.strictEqual(O43.ev('VERSION'),'4.3.0');assert.strictEqual(O43.w.document.documentElement.dataset.look,'navy');assert(O43.$('#app').innerHTML.length>200)});
  O43.close()}
else console.log('  (rollback check skipped: set IRON_YEARS_PREV43 to a folder with the 4.3.0 code)');

console.log('\n'+(fails.length?fails.length+' FAILED, ':'')+pass+' checks passed'+(fails.length?'':' — all good'));
process.exit(fails.length?1:0);
