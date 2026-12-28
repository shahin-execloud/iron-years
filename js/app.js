/* Iron Years app logic. Everything runs on the device; each person has their own profile. */
'use strict';
const VERSION='4.5.0';
/* ============ storage: device list of people + one state per person ============ */
const DKEY='iy.device';
function readLS(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function writeLS(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
/* Data upgrades. DATA counts changes to what is stored on the phone: 1 = versions 3.0.x, 2 = version 3.1, 3 = version 4.0, 4 = versions 4.1 and 4.2, 5 = version 4.3.
   A step only ADDS settings with default values; it never changes or deletes what a person entered.
   Before the first step runs, an untouched copy of the stored data is kept under BKEY.
   For a later version: raise DATA and add one entry to UPGRADES. */
/* 4.4 stores one new setting, ui.accent (the person's own colours), and only once they pick a colour; without it the look's own
   colours are used. Nothing is added on upgrade, so there is no upgrade step and DATA stays 5. Earlier versions ignore it and show 'fabric' as navy. */
const DATA=5,BKEY='iy.bak';
const UPGRADES=[
 {to:2,profile(s){if(!s.voice||typeof s.voice!=='object')s.voice={};if(!('auto' in s.voice))s.voice.auto=false;if(!('news' in s))s.news='3.1'}},
 /* 4.0: the saved colour theme (ui.skin) is kept as it is. The new look is stored next to it as ui.look.
    seen lists the "what is new" cards a person has closed; it starts empty so the 4.0 card is shown once.
    4.2 (exercise figures) stores nothing new: closing its card adds '4.2' to the same list. */
 {to:3,profile(s){if(!s.ui||typeof s.ui!=='object')s.ui={};if(!('look' in s.ui))s.ui.look=LOOKMAP[s.ui.skin]||'navy';if(!Array.isArray(s.seen))s.seen=[]}},
 /* 4.1: several goals, own target numbers, small wins, earned badges and the longest day streak.
    The single goal (profile.goal) is kept as it is; the list of goals is stored next to it as profile.goals. */
 {to:4,profile(s){const p=s.profile;if(p&&typeof p==='object'){if(!Array.isArray(p.goals))p.goals=p.goal?[p.goal]:[];if(!p.msT||typeof p.msT!=='object')p.msT={}}
   if(!Array.isArray(s.wins))s.wins=[];if(!s.badges||typeof s.badges!=='object')s.badges={};if(!s.msAt||typeof s.msAt!=='object')s.msAt={};if(!('bestDays' in s))s.bestDays=0}},
 /* 4.3: the rest timer becomes a choice. A person who already uses the app keeps it switched on (ui.rtimer), a new person starts without it.
    Suggestions for the rest between exercises start switched on (ui.arest). Also new: the stretches of the last two cooldowns (coolLast),
    and the last amount and the count of each extra done while resting (xlast, xcount). Nothing that was stored is changed. */
 {to:5,profile(s){if(!s.ui||typeof s.ui!=='object')s.ui={};if(!('rtimer' in s.ui))s.ui.rtimer=true;if(!('arest' in s.ui))s.ui.arest=true;
   if(!Array.isArray(s.coolLast))s.coolLast=[];if(!s.xlast||typeof s.xlast!=='object')s.xlast={};if(!s.xcount||typeof s.xcount!=='object')s.xcount={}}}
];
function upgradeProfile(s){const from=s.dv||1;UPGRADES.forEach(u=>{if(u.to>from&&u.profile)u.profile(s)});s.dv=DATA;return s}
function upgradeData(){try{const raw=localStorage.getItem(DKEY);if(!raw)return;const dev=JSON.parse(raw);if(!dev||typeof dev!=='object'||(dev.dv||1)>=DATA)return;
  const from=dev.dv||1;const ids=(dev.profiles||[]).map(p=>p.id);const copy={};copy[DKEY]=raw;ids.forEach(id=>{const r=localStorage.getItem('iy.p.'+id);if(r!=null)copy['iy.p.'+id]=r});
  try{localStorage.setItem(BKEY,JSON.stringify({from:dev.ver||'3.0',dv:from,at:Date.now(),data:copy}))}catch(e){}
  ids.forEach(id=>{const st=readLS('iy.p.'+id);if(st&&typeof st==='object'){upgradeProfile(st);writeLS('iy.p.'+id,st)}});
  UPGRADES.forEach(u=>{if(u.to>from&&u.device)u.device(dev)});dev.dv=DATA;dev.ver=VERSION;writeLS(DKEY,dev)}catch(e){}}
upgradeData();
let D=Object.assign({profiles:[],last:null,lang:null,hideInstall:false,dv:DATA,ver:VERSION},readLS(DKEY)||{});
let S=null,obOpen=false,OB=null,view='today',libTab='ex',TICK=null,deferredPrompt=null;
const pkey=id=>'iy.p.'+id;
function saveDevice(){writeLS(DKEY,D)}
function save(){if(!S)return;S.updated=Date.now();habitSync();writeLS(pkey(S.id),S);const m=D.profiles.find(p=>p.id===S.id);if(m&&S.profile){m.name=S.profile.name;m.color=S.color;m.lang=S.lang}D.lang=S.lang;D.look=lookOf(S.ui);saveDevice()}
function lookOf(u){u=u||{};return LOOKS.some(l=>l[0]===u.look)?u.look:(LOOKMAP[u.skin]||'navy')}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function parse(s){const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)}
function addDays(s,n){return new Date(parse(s)+n*864e5).toISOString().slice(0,10)}
function blank(id){return{v:3,dv:DATA,id,created:Date.now(),updated:0,lang:curLang(),color:AVCOL[Math.floor(Math.random()*AVCOL.length)],ui:Object.assign({},UIDEF),voice:Object.assign({},VOICEDEF),profile:null,start:today(),n:0,log:[],lv:{},load:{},hist:{},prs:[],swings:0,tests:[],acts:[],cur:null,msDone:{},balN:0,wins:[],badges:{},msAt:{},bestDays:0,coolLast:[],xlast:{},xcount:{},seen:['4.0','4.1','4.2','4.3','4.4']}}
function norm(o,id){const s=Object.assign(blank(id),o||{});if(o&&(o.dv||1)<DATA){s.dv=o.dv||1;if(!('seen' in o))delete s.seen;upgradeProfile(s)}if(!Array.isArray(s.seen))s.seen=['4.0','4.1','4.2','4.3','4.4'];s.ui=Object.assign({},UIDEF,s.ui||{});s.voice=Object.assign({},VOICEDEF,s.voice||{});['log','prs','tests','acts','wins','coolLast'].forEach(k=>{if(!Array.isArray(s[k]))s[k]=[]});['lv','load','hist','msDone','badges','msAt','xlast','xcount'].forEach(k=>{if(!s[k]||typeof s[k]!=='object')s[k]={}});if(typeof s.bestDays!=='number')s.bestDays=0;return s}

/* ============ language helpers: one language at a time ============ */
function defLang(){return (navigator.language||'').toLowerCase().startsWith('fa')?'fa':'en'}
function curLang(){return obOpen&&OB?OB.lang:S?S.lang:(D.lang||defLang())}
const LI=()=>curLang()==='fa'?1:0;
const isFa=()=>LI()===1;
const tr=p=>Array.isArray(p)?p[LI()]:p;
const FD='۰۱۲۳۴۵۶۷۸۹';
const fa=s=>String(s==null?'':s).replace(/\d/g,d=>FD[d]);
const nf=n=>isFa()?fa(n):String(n);
const sep=()=>isFa()?'، ':', ';
function digitize(root){if(!root||!isFa())return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&n.parentElement.closest('script,style,textarea,input,[data-raw]')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let n;while(n=w.nextNode()){if(/\d/.test(n.nodeValue))n.nodeValue=fa(n.nodeValue)}}
/* 4.3: a date is always shown in both calendars (js/dates.js) */
function fdate(s){return dualDate(s)}
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const EQL={bw:['No equipment','بدون وسیله'],band:['Band','کش'],kb:['Weights','وزنه'],trx:['Straps','بند تعلیقی'],bar:['Bar','میله'],barkb:['Bar and weight','میله و وزنه']};
const EFF={easy:['Easy','آسان'],solid:['Good','خوب'],hard:['Hard','سخت'],limit:['Very hard','خیلی سخت']};
const KF={A:'الف',B:'ب',C:'ج',P:'توان'};

/* ============ profile and health helpers ============ */
const prof=()=>(S&&S.profile)||{};
/* Goals (4.1): an ordered list of one to three; the first is the main goal. profile.goal always equals the first one,
   so versions before 4.1 can still read the data. If profile.goal was changed by an older version, it leads again. */
function goalsOf(p){p=p||prof();let g=Array.isArray(p.goals)?p.goals.slice():[];if(p.goal&&g[0]!==p.goal)g=[p.goal].concat(g.filter(x=>x!==p.goal));return g.filter((x,i)=>ALLGOALS.includes(x)&&g.indexOf(x)===i).slice(0,GOALMAX)}
const mainGoal=p=>goalsOf(p)[0]||null;
function syncGoals(p){const g=goalsOf(p);p.goals=g;p.goal=g[0]||p.goal||null;return p}
const goalNames=p=>goalsOf(p).map(k=>tr((GOALS.find(x=>x[0]===k)||[0,''])[1]));
/* One line per chosen goal: what it adds to the plan, as the main goal or as an extra one. */
function goalFx(p){return goalsOf(p).map((k,i)=>({k,main:i===0,name:tr((GOALS.find(x=>x[0]===k)||[0,''])[1]),fx:tr(GOAL_FX[k][i?1:0])}))}
const ageN=()=>{const a=AGES.find(x=>x[0]===prof().age);return a?a[2]:40};
const health=()=>prof().health||{q:{},cond:[],other:'',cleared:false};
function conds(){const h=health();const c=(h.cond||[]).slice();const q=h.q||{};if(q.heart&&!c.includes('bp')&&!c.includes('heart'))c.push('bp');if(q.dizzy&&!c.includes('balance'))c.push('balance');if(q.preg&&!c.includes('preg'))c.push('preg');return c}
const hasCond=c=>conds().includes(c);
function curDay(){return S.cur&&S.cur.i===S.n?S.cur:null}
function mods(){const c=curDay();return (c&&c.mod)||{}}
function areas(){const s=new Set(prof().lim||[]);conds().forEach(c=>(COND_AREA[c]||[]).forEach(a=>s.add(a)));(mods().sore||[]).forEach(a=>s.add(a));return [...s]}
function excluded(){const X=new Set();areas().forEach(a=>(LIM[a]||[]).forEach(i=>X.add(i)));conds().forEach(c=>{const k=c==='bp'?'heart':c;(COND_EX[k]||[]).forEach(i=>X.add(i))});return X}
function has(eq,ignoreToday){if(eq==='bw')return true;if(!ignoreToday&&mods().noEq)return false;const E=prof().eq||{};return eq==='barkb'?!!(E.bar&&E.kb):!!E[eq]}
function healthLevel(h){h=h||health();const q=h.q||{};const red=q.chest||q.super||q.dizzy||(h.cond||[]).includes('surgery');if(red&&!h.cleared)return 'clearance';const any=Object.values(q).some(Boolean)||(h.cond||[]).length||(h.other||'').trim();return any?'caution':'ok'}
const needBal=()=>ageN()>=60||hasCond('balance')||goalsOf().some(g=>g==='independent'||g==='mobility');

/* ============ exercise ladders ============ */
function ladderIds(p,ignoreToday){
  let ids;const H=e=>has(e,ignoreToday);
  if(p==='pull_v')ids=H('bar')?FULL.pull_v:H('trx')?NOBAR:ALT.pull_v;
  else{const f=FULL[p];const force=p==='core'&&hasCond('osteo');ids=(!ALT[p]||(!force&&f.every(id=>H(EXD[id][0]))))?f:ALT[p]}
  const X=excluded();return ids.filter(id=>H(EXD[id][0])&&!X.has(id))}
function safeIds(p,ig){const L=ladderIds(p,ig);if(L.length)return L;const f=FALLBACK[p];return [f&&!excluded().has(f)?f:'tandem_stand']}
const avail=p=>ladderIds(p).length>0;
function exOf(id){const d=EXD[id]||EXD.tandem_stand;return{id,eq:d[0],unit:d[1],n:d[LI()?3:2],en:d[2],fa:d[3],cues:d[LI()?5:4].split('|')}}
function lvl(p){return Math.min(Math.max(1,S.lv[p]||1),safeIds(p).length)}
function patOf(id){for(const p in FULL){if(FULL[p].includes(id)||(ALT[p]||[]).includes(id))return p}return NOBAR.includes(id)?'pull_v':'core'}
function exFor(p,key){
  const c=curDay();const sw=c&&c.swap&&c.swap[key];const L=safeIds(p);let idx=lvl(p);
  if(mods().noEq){const N=safeIds(p,true);const r=N.length>1?(Math.min(Math.max(1,S.lv[p]||1),N.length)-1)/(N.length-1):0;idx=Math.round(r*(L.length-1))+1}
  let id=L[Math.min(L.length,Math.max(1,idx))-1];
  if(sw&&EXD[sw]&&has(EXD[sw][0])&&!excluded().has(sw))id=sw;
  const pos=L.indexOf(id);
  return Object.assign(exOf(id),{pat:p,pos,max:L.length,lv:pos>=0?pos+1:null,next:pos>=0&&L[pos+1]?exOf(L[pos+1]):null,prev:pos>0?exOf(L[pos-1]):null,swapped:!!(sw&&id===sw)})}
const usesKb=e=>e.eq==='kb'||e.eq==='barkb';
function effPat(p){const A=areas(),a=ageN();
  const ok={power:has('kb')&&!hasCond('preg'),jump:!(A.includes('knees')||A.includes('hips')||a>=60||hasCond('osteo')||hasCond('balance')||hasCond('preg')||hasCond('heart')||hasCond('bp')),plyo:!(A.includes('wrists')||A.includes('shoulders')||hasCond('preg'))};
  const order={power:['power','plyo','jump'],jump:['jump','power','plyo'],plyo:['plyo','power','jump']}[p];if(!order)return p;
  for(const q of order)if(ok[q])return q;return a>=60?'balance':'carry'}

/* ============ programme ============ */
function prog(i){i=i==null?S.n:i;const Dd=prof().days||3;const w=Math.floor(i/Dd);const wib=w%4;const block=Math.floor(w/4);
  return{i,w,wib,block,phase:block%3,season:Math.floor(w/12)+1,tpl:(TPL[Dd]||TPL[3])[i%Dd],deload:wib===3,over:wib===2,test:wib===3&&block%3===2}}
const BUMP={'1–2':'2–3','1–3':'2–3','2–3':'3–4','3–4':'3–4',crisp:'crisp'};
function pres(role,pat,P,light,key){
  const pr=prof();const b=Object.assign({},PHASES[P.phase][role]);let s=b.s,r=b.r.slice(),rir=b.rir,rest=b.rest;const a=ageN();
  if(role==='pow'&&(pat==='jump'||pat==='plyo'))r=[3,6];
  if(['core','carry','calves','balance'].includes(pat)&&role!=='acc'){r=[8,15];rir='1–3';rest=Math.min(rest,75)}
  if(pat==='balance'){r=[8,12];rir='2–3';rest=Math.min(rest,45)}
  /* Goals: the main goal applies in full, each extra goal in a lighter form (docs/DEVELOPMENT.md, "How goals combine").
     With one goal this gives exactly the 4.0 plan. "Build muscle" as an extra goal protects one pair from the main goal's changes. */
  const G=goalsOf(pr),mg=G[0]||null,hg=g=>G.includes(g);
  if(hg('strength')){const full=mg==='strength';if(full?(role==='main'||(role==='sec'&&!hg('muscle'))):role==='main'){r=[Math.max(3,r[0]-2),Math.max(5,r[1]-3)];rest+=full?30:15}}
  if(hg('lean')){if(mg==='lean'){if(!(hg('muscle')&&role==='main'))rest=Math.max(30,Math.round(rest*.75/5)*5)}else if(role==='sec'||role==='acc')rest=Math.max(30,Math.round(rest*.85/5)*5)}
  if(mg==='power'&&role==='pow')s+=1;
  if(pr.exp==='new'&&role!=='pow'){s=Math.max(2,s-1);rir=BUMP[rir]||rir}
  const soft=g=>g==='health'||g==='mobility'||g==='independent';
  if((soft(mg)&&!(hg('muscle')&&role==='main'))||(!soft(mg)&&G.indexOf('health')>0&&(role==='sec'||role==='acc'))||a>=60||healthLevel()==='caution')rir=BUMP[rir]||rir;
  if(a>=60)rest+=15;if(hasCond('lung'))rest+=30;
  const m=pr.mins||60;if(m<=30){if(role==='main')s=Math.min(s,m<=20?2:3);if(role!=='main')s=Math.min(s,2)}
  if(P.over&&role==='main'&&pr.exp!=='new'&&a<70)s+=1;
  if(P.deload){s=Math.max(2,s-1);rir=role==='pow'?'crisp':'3–4'}
  if(light){s=Math.max(2,s-1);if(role!=='pow')rir='3–4'}
  if(healthLevel()==='clearance'){s=2;rir='3–4';rest+=30}
  const c=curDay();const adj=c&&c.adj&&c.adj[key];if(adj){s=Math.max(1,Math.min(8,s+(adj.ds||0)));rest=Math.max(15,rest+(adj.dr||0))}
  return{s,lo:r[0],hi:r[1],rir,rest}}
function unitLabel(e){return tr(e.unit==='s'?['seconds','ثانیه']:e.unit==='each'?['reps each side','تکرار برای هر سمت']:['reps','تکرار'])}
function range(e,p){return e.unit==='s'?[p.lo*3,p.hi*4]:[p.lo,p.hi]}
function layout(m){const p=prof();const mins=p.mins||45;const L=Object.assign({},LAY[mins]||LAY[45]);const G=goalsOf(p),mg=G[0]||null;
  /* "Sporty and powerful" keeps the power move in shorter sessions too (4.0 left it out below 45 minutes) */
  if(G.includes('power')&&!L.pow){if(mins>=30){L.pow=4;L.A-=2;L.B-=2}else if(mg==='power'){L.pow=3;L.A-=2;L.B-=1}}
  if(mg==='lean'&&!L.fin){L.fin=5;L.A-=2;L.B-=1;L.cool=Math.max(2,L.cool-2)}
  else if(G.includes('lean')&&!L.fin&&mins>=30){L.fin=4;L.A-=2;L.B-=2}
  if(mg==='mobility'){L.warm+=2;L.cool+=3;L.A=Math.max(6,L.A-3);L.B=Math.max(5,L.B-2)}
  else if(G.includes('mobility')){L.cool+=2;L.B=Math.max(5,L.B-2)}
  L.A=Math.max(6,L.A);L.B=Math.max(5,L.B);
  if(m&&m.short){L.C=0;L.fin=0;L.pow=0;L.warm=Math.max(4,L.warm-2)}
  return L}
function plan(i){
  i=i==null?S.n:i;const P=prog(i);const T=JSON.parse(JSON.stringify(P.tpl));const c=S.cur&&S.cur.i===i?S.cur:null;
  const light=!!(c&&c.light);const L=layout((c&&c.mod)||{});const gentle=healthLevel()==='clearance';const bal=needBal();
  const secs=[];
  secs.push({id:'warm',name:SN.warm,min:L.warm,list:WARM[T.k],pic:'warm'});
  if(L.pow&&!gentle)secs.push({id:'pow',name:SN.pow,min:L.pow,ex:[{key:'P',pat:effPat(T.pow),role:'pow'}]});
  if(gentle){
    secs.push({id:'A',name:SN.A,min:L.A,ex:[{key:'A1',pat:T.A[0],role:'main'},{key:'A2',pat:T.A[1],role:'main'}]});
    secs.push({id:'C',name:SN.bal,min:6,ex:[{key:'C1',pat:'balance',role:'acc'}]});
  }else{
    if(bal&&!L.C)T.B=[T.B[0],'balance'];
    if(bal&&L.C)T.C=['balance',T.C[0]];
    secs.push({id:'A',name:SN.A,min:L.A,ex:[{key:'A1',pat:T.A[0],role:'main'},{key:'A2',pat:T.A[1],role:'main'}]});
    secs.push({id:'B',name:SN.B,min:L.B,ex:[{key:'B1',pat:T.B[0],role:'sec'},{key:'B2',pat:T.B[1],role:'sec'}]});
    if(L.C)secs.push({id:'C',name:SN.C,min:L.C,ex:[{key:'C1',pat:T.C[0],role:'acc'},{key:'C2',pat:T.C[1],role:'acc'}]});
  }
  if(!gentle&&L.fin&&!P.deload&&!light){const f=(hasCond('bp')||hasCond('heart'))?FIN_BP:mainGoal()==='independent'?FIN_LIFE:FIN[T.fin][P.w%3];secs.push({id:'fin',name:SN.fin,min:L.fin,fin:f,pic:'fin'})}
  const cs={id:'cool',name:SN.cool,min:L.cool,pic:'cool'};secs.push(cs);
  secs.forEach(s=>{if(s.ex)s.ex.forEach(x=>{x.e=exFor(x.pat,x.key);x.p=pres(x.role,x.pat,P,light,x.key)})});
  /* 4.3: the cooldown stretches the muscles this session trains (js/recover.js). Once the cooldown has been shown it stays as it is (c.cool). */
  const cl=coolFor({secs},c,L.cool,i);cs.list=cl.list;cs.items=cl.items;cs.ids=cl.ids;
  return{P,T,secs,light,gentle}}
function findX(k){return plan().secs.flatMap(s=>s.ex||[]).find(x=>x.key===k)}
function cur(){if(!S.cur||S.cur.i!==S.n)S.cur={i:S.n,light:false,sets:{},secDone:{},t0:null,mod:{},swap:{},adj:{},checks:{}};['mod','swap','adj','checks','sets','secDone'].forEach(k=>{if(!S.cur[k])S.cur[k]={}});return S.cur}
function setEntry(k){const c=cur();const st=c.sets[k]=c.sets[k]||{};st.reps=st.reps||[];st.pend=st.pend||[];st.skip=st.skip||[];return st}
const hist=id=>S.hist[id]||[];
const lastOf=id=>{const h=hist(id);return h[h.length-1]};
function readyToLevel(x){const l=lastOf(x.e.id);if(!l)return false;const [lo,hi]=range(x.e,x.p);return l.reps.length>=2&&l.reps.every(r=>r>=hi)&&l.eff!=='limit'}
function suggest(x,i){const [lo]=range(x.e,x.p);const l=lastOf(x.e.id);if(l&&l.reps&&l.reps.length){const v=l.reps[Math.min(i,l.reps.length-1)];if(v)return v}return lo}

/* ============ weekly numbers, XP, goals ============ */
function weekKey(d){const t=new Date(parse(d));const dow=(t.getUTCDay()+6)%7;return addDays(d,-dow)}
function weekCounts(){const m={};S.log.forEach(l=>{const k=weekKey(l.d);m[k]=(m[k]||0)+1});return m}
function weekStreak(){if(!S||!S.profile)return 0;const m=weekCounts();const t=prof().days||3;let k=weekKey(today()),s=0;if((m[k]||0)<t)k=addDays(k,-7);while((m[k]||0)>=t){s++;k=addDays(k,-7)}return s}
function weekActive(){const k=weekKey(today());return S.acts.filter(a=>weekKey(a.d)===k).reduce((x,a)=>x+(a.min||0),0)}
function weekBalance(){const k=weekKey(today());const days=new Set();S.log.filter(l=>weekKey(l.d)===k&&l.bal).forEach(l=>days.add(l.d));S.acts.filter(a=>weekKey(a.d)===k&&a.type==='balance').forEach(a=>days.add(a.d));return days.size}
function xp(){return S.n*100+S.log.reduce((a,l)=>a+(l.sets||0)*10,0)+S.prs.length*50+S.acts.reduce((a,x)=>a+(x.min||0),0)+S.tests.length*20+Object.keys(S.msDone).length*300+(S.wins||[]).length*WINPTS}
function rank(){const x=xp();let i=0;while(i<RANKS.length-1&&x>=RANKS[i+1][0])i++;const c=RANKS[i],nx=RANKS[i+1];return{x,i,name:c[LI()?2:1],next:nx?nx[LI()?2:1]:null,pct:nx?Math.round(100*(x-c[0])/(nx[0]-c[0])):100,need:nx?nx[0]-x:0}}
function bestTest(k){const v=S.tests.filter(t=>t.k===k).map(t=>t.v);if(!v.length)return null;return k==='bw'||k==='waist'?v[v.length-1]:Math.max(...v)}
function chairTarget(){const a=ageN();if(a<60)return 15;let row=CHAIR_NORM[0];CHAIR_NORM.forEach(r=>{if(a>=r[0])row=r});return Math.max(row[1],row[2])}
/* ---- targets (called goals before 4.1) ---- */
const msById=id=>MILESTONES.find(m=>m[0]===id);
const msNum=m=>(m[4]&&m[4].num)||null;
/* Experience as a level from 0 (new) to 3 (very experienced). From 70 a person is treated as level 0, as for the ladders. */
function expIx(p){p=p||prof();const a=(AGES.find(x=>x[0]===p.age)||[0,0,40])[2];return a>=70?0:({new:0,some:1,exp:2,vet:3}[p.exp]||0)}
/* The number a person is aiming for: their own choice when they made one, otherwise the standard one. */
function msTarget(m,P){const k=m[2];P=P||prof();const t=(P.msT||{})[m[0]];if(msNum(m)&&typeof t==='number'&&t>0)return t;return k.target==='chairTarget'?chairTarget():k.target}
function msTitleN(m,n){const t=tr(m[1]);return t.indexOf('{n}')<0?t:t.replace('{n}',n)}
const msTitle=(m,P)=>msTitleN(m,msTarget(m,P));
/* The number first offered: by experience, and above the best logged test. "Finish N workouts" starts at four weeks of the person's own plan. */
function msDefault(m,P){const n=msNum(m);if(!n)return null;P=P||prof();const k=m[2];let v=k.kind==='count'?(P.days||3)*4:(n.def?n.def[expIx(P)]:k.target);
  if(k.kind==='test'){const b=bestTest(k.k);if(b!=null&&b>=v*.9)v=Math.ceil(b*1.25/n.step)*n.step}
  return Math.max(n.min,Math.min(n.max,v))}
/* A reached target is stored under its number, so raising the number starts a new target and keeps the earlier achievement and its points. */
function msKey(m,P){const k=m[2];if(!msNum(m))return m[0];const t=msTarget(m,P);const base=k.kind==='count'?'#'+(((S.msAt||{})[m[0]]||{}).n||0):'';return t===k.target&&!base?m[0]:m[0]+'@'+t+base}
const msIsDone=m=>!!S.msDone[msKey(m)];
function msProg(m){const k=m[2];const t=msTarget(m);
  if(k.eq&&!has(k.eq,true))return null;
  if(k.no&&areas().some(a=>k.no.includes(a)))return null;
  if(k.ex&&excluded().has(k.ex))return null;
  if(k.kind==='lad'){const L=safeIds(k.p);const ti=L.indexOf(k.id);if(ti<0)return null;const c=lvl(k.p);let v=Math.min(1,c/(ti+1));if(v>=1&&!hist(k.id).length)v=.95;if(k.plus==='active')v=(v+Math.min(1,weekActive()/150))/2;return v}
  if(k.kind==='ladn'){const L=safeIds(k.p);const n=Math.min(k.n,L.length);return Math.min(1,lvl(k.p)/n)}
  if(k.kind==='test'){if(k.k==='pullups'&&!has('bar',true))return null;const b=bestTest(k.k);return b==null?0:Math.min(1,b/t)}
  if(k.kind==='active')return Math.min(1,weekActive()/t);
  if(k.kind==='weeks')return Math.min(1,weekStreak()/t);
  if(k.kind==='count'){const b=((S.msAt||{})[m[0]]||{}).n||0;return Math.min(1,Math.max(0,S.n-b)/t)}
  if(k.kind==='days')return Math.min(1,dayStreak()/t);
  return 0}
/* How well a target suits this person: level first, then the main goal, then the extra goals. */
function msScore(m,G,lv){const L=m[4].lv;const fit=lv>=L[0]&&lv<=L[1]?4:lv<L[0]?2-(L[0]-lv):1-(lv-L[1]);const gi=G.findIndex(g=>m[3].includes(g));return fit+(gi===0?3:gi>0?2:0)}
/* Targets this person can work on, best fit first. fresh leaves out those already 90% reached; while a doctor's clearance is pending only everyday and habit targets are offered. */
function msAvailable(fresh){const G=goalsOf(),lv=expIx(),gentle=healthLevel()==='clearance';
  return MILESTONES.map((m,i)=>({m,i,v:msProg(m)})).filter(x=>x.v!==null&&(!fresh||x.v<.9)&&!(fresh&&gentle&&x.m[4].th!=='life'&&x.m[4].th!=='habit'))
    .sort((a,b)=>(msScore(b.m,G,lv)-msScore(a.m,G,lv))||(a.i-b.i)).map(x=>x.m)}
/* Up to six suggestions within one level of the person, with at least one habit target among them. */
function msSuggest(){const lv=expIx();const L=msAvailable(true).filter(m=>m[4].lv[0]<=lv+1&&m[4].lv[1]>=lv-1);const top=L.slice(0,6);
  if(top.length===6&&!top.some(m=>m[4].th==='habit')){const h=L.find(m=>m[4].th==='habit');if(h)top[5]=h}return top}
function msNext(m){const k=m[2];const t=msTarget(m);
  if(msIsDone(m))return tr(['Reached. Well done!','به این هدف رسیدید. آفرین!']);
  if(k.kind==='lad'){const L=safeIds(k.p);const ti=L.indexOf(k.id);const c=lvl(k.p);if(ti>=0&&c>=ti+1)return tr(['You are there: do it in a workout to tick it off.','به آن رسیده‌اید: در یک تمرین انجامش دهید تا تیک بخورد.']);if(L[c])return tr(['Next step: ','قدم بعدی: '])+exOf(L[c]).n}if(k.kind==='ladn'){const L=safeIds(k.p);const c=lvl(k.p);if(L[c])return tr(['Next step: ','قدم بعدی: '])+exOf(L[c]).n}
  if(k.kind==='test'){const b=bestTest(k.k);return b==null?tr(['Do the test on the Progress tab to see where you are.','آزمون را در بخش پیشرفت انجام دهید تا ببینید کجا هستید.']):tr([`Best so far: ${b} of ${t}. Repeat the test on the Progress tab.`,`بهترین تا حالا: ${b} از ${t}. آزمون را در بخش پیشرفت تکرار کنید.`])}
  if(k.kind==='active')return tr([`${weekActive()} of ${t} minutes this week`,`${weekActive()} از ${t} دقیقه در این هفته`]);
  if(k.kind==='weeks')return tr([`${weekStreak()} of ${t} weeks`,`${weekStreak()} از ${t} هفته`]);
  if(k.kind==='count'){const b=((S.msAt||{})[m[0]]||{}).n||0;const d=Math.min(t,Math.max(0,S.n-b));return tr([`${d} of ${t} workouts`,`${d} از ${t} جلسه`])}
  if(k.kind==='days')return tr([`${Math.min(t,dayStreak())} of ${t} days`,`${Math.min(t,dayStreak())} از ${t} روز`]);return ''}
function checkMilestones(){const got=[];(prof().ms||[]).forEach(id=>{const m=msById(id);if(!m)return;const key=msKey(m);if(!S.msDone[key]&&msProg(m)>=1){S.msDone[key]=today();got.push(m)}});return got}
/* "Go further" on a reached target: the next number up (above the best test), or a new round for "finish N workouts". */
function msMoreTo(m){const n=msNum(m),k=m[2];if(!n||!msIsDone(m))return null;const t=msTarget(m);if(k.kind==='count')return t;
  let nt=t+n.step;if(k.kind==='test'){const b=bestTest(k.k);if(b!=null&&b>=nt)nt=(Math.floor(b/n.step)+1)*n.step}
  return nt>n.max?null:nt}
function msMore(id){const m=msById(id);const nt=m?msMoreTo(m):null;if(nt==null)return false;const P=S.profile;if(!P.msT||typeof P.msT!=='object')P.msT={};
  if(m[2].kind==='count')S.msAt[id]={d:today(),n:S.n};P.msT[id]=nt;return true}
/* The card with a person's targets: name, progress, what comes next, and one tap to go further once a target is reached. */
function targetRows(){return (prof().ms||[]).map(msById).filter(Boolean).map(m=>{const done=msIsDone(m);const pc=done?100:Math.round(100*(msProg(m)||0));const more=done?msMoreTo(m):null;
  return `<div class="stack tgt${done?' done':''}" style="gap:6px"><div class="spread"><b>${esc(msTitle(m))}</b><span class="tag ${done?'good':'gold'}">${done?ic('check')+' '+tr(['Reached','رسیدید']):pc+'%'}</span></div><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><i style="width:${pc}%"></i></div><span class="small muted">${esc(msNext(m))}</span>${more!=null?`<button class="btn sm" data-act="msmore" data-id="${m[0]}">${ic('up')} ${m[2].kind==='count'?tr(['Do it again','یک دور دیگر']):tr(['Go further','یک قدم بالاتر'])+': '+esc(msTitleN(m,more))}</button>`:''}</div>`}).join('')}

/* ============ voice coach ============ */
const VO={voices:[]};
function loadVoices(){try{VO.voices=window.speechSynthesis?speechSynthesis.getVoices()||[]:[]}catch(e){VO.voices=[]}}
if('speechSynthesis' in window){loadVoices();try{speechSynthesis.addEventListener('voiceschanged',()=>{loadVoices();if(obOpen)renderOB();else if(S&&view==='plan')render()})}catch(e){}}
function langVoices(l){l=l||curLang();return VO.voices.filter(v=>(v.lang||'').toLowerCase().replace('_','-').startsWith(l))}
function pickVoice(vs,l){const L=langVoices(l);return L.find(v=>v.voiceURI===(vs||S.voice).uri)||L[0]||null}
function speak(text,opt){opt=opt||{};if(CO.open)return false;try{const vs=opt.vs||(S&&S.voice);if(!vs||(!vs.on&&!opt.force)||!('speechSynthesis' in window))return false;const v=pickVoice(vs,opt.lang);if(!v)return false;if(opt.queue!==true)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(isFa()?fa(text):text);u.voice=v;u.lang=v.lang;u.rate=vs.rate||.95;speechSynthesis.speak(u);return true}catch(e){return false}}

/* ============ sound, vibration, wake lock ============ */
let AC=null,WAKE=null;
function ensureAudio(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}}
function tone(f,at,len,vol){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.setValueAtTime(.0001,AC.currentTime+at);g.gain.exponentialRampToValueAtTime(vol,AC.currentTime+at+.02);g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+at+len);o.connect(g).connect(AC.destination);o.start(AC.currentTime+at);o.stop(AC.currentTime+at+len+.05)}
function chime(){try{if(S.ui.sound)[660,880,990].forEach((f,i)=>tone(f,i*.18,.6,.3))}catch(e){}try{if(S.ui.vibe&&navigator.vibrate)navigator.vibrate([250,120,250])}catch(e){}}
function beep(){try{if(S.ui.sound&&S.ui.beeps)tone(880,0,.14,.22)}catch(e){}}
async function wakeOn(){try{if(navigator.wakeLock&&!WAKE)WAKE=await navigator.wakeLock.request('screen')}catch(e){}}
function wakeOff(){try{WAKE&&WAKE.release()}catch(e){}WAKE=null}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&PL.open&&PL.vis){WAKE=null;wakeOn()}});

/* ============ look and feel ============ */
function applyUI(){const src=obOpen&&OB?OB:S;const u=Object.assign({},UIDEF,(src&&src.ui)||{});const h=document.documentElement;const f=curLang()==='fa';
  h.lang=f?'fa':'en';h.dir=f?'rtl':'ltr';h.dataset.look=lookOf(u);h.dataset.skin=u.skin;applyAccent(u,lookOf(u));
  h.classList.toggle('fs-l',u.size==='l');h.classList.toggle('fs-xl',u.size==='xl');h.classList.toggle('big',u.tap==='big');h.classList.toggle('simple',!!u.simple);h.classList.toggle('nomotion',!u.motion);h.classList.toggle('gym',!!u.gym);
  const title=tr(['Iron Years','سال‌های آهنین']);document.title=title;const at=document.querySelector('meta[name=apple-mobile-web-app-title]');if(at)at.content=title;
  const mf=$('mf');if(mf){const want=f?'manifest-fa.webmanifest':'manifest-en.webmanifest';if(mf.getAttribute('href')!==want)mf.setAttribute('href',want)}
  const tc=document.querySelector('meta[name=theme-color]');if(tc)tc.content=getComputedStyle(h).getPropertyValue('--bg').trim()||LOOKS[0][2];
  document.querySelectorAll('.tabs a').forEach(a=>{const L={today:['Today','امروز'],progress:['Progress','پیشرفت'],library:['Learn','آموزش'],plan:['Me','من']}[a.dataset.tab];if(!a.querySelector('svg'))a.insertAdjacentHTML('afterbegin',ic({today:'today',progress:'chart',library:'book',plan:'user'}[a.dataset.tab]));a.querySelector('span').textContent=tr(L)});
  const nav=document.querySelector('.tabs');if(nav)nav.setAttribute('aria-label',tr(['Sections','بخش‌ها']))}
/* ============ your own colours (4.4) ============
   In the soft fabric look a person may choose a main and a second colour. Each is lightened just enough to stay readable
   (4.5 to 1) on every surface of the look, and the ink on a coloured button is whichever of dark or white reads better. */
const okHex=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
const hexRGB=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
function relLum(c){const v=hexRGB(c).map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]}
const cRatio=(x,y)=>{const p=relLum(x),q=relLum(y);return (Math.max(p,q)+.05)/(Math.min(p,q)+.05)};
const lighten=(c,k)=>'#'+hexRGB(c).map(v=>Math.round(v+(255-v)*k).toString(16).padStart(2,'0')).join('');
function readable(c,on){let k=0,x=c;while(k<1&&on.some(b=>cRatio(x,b)<4.5)){k=Math.min(1,k+.04);x=lighten(c,k)}return x}
const inkOn=c=>cRatio('#14110d',c)>=cRatio('#ffffff',c)?'#14110d':'#ffffff';
function isRed(c){const [r,g,b]=hexRGB(c).map(v=>v/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(!d||mx!==r)return false;const h=(((g-b)/d)%6+6)%6*60;return (h<=18||h>=345)&&d/(1-Math.abs(mx+mn-1))>.45}
function accentOf(u){const x=u&&u.accent;return{a:x&&okHex(x.a)?x.a.toLowerCase():null,b:x&&okHex(x.b)?x.b.toLowerCase():null}}
const ACCVARS=['--accent','--accent2','--on','--glow','--hero-accent','--hero-on','--hero-tint'];
function applyAccent(u,look){const h=document.documentElement,st=h.style;ACCVARS.forEach(n=>st.removeProperty(n));const A=accentOf(u);if(look!=='fabric'||(!A.a&&!A.b))return;
  const cs=getComputedStyle(h),surf=['--bg','--panel','--panel2'].map(n=>cs.getPropertyValue(n).trim()).filter(okHex),hero=cs.getPropertyValue('--hero').match(/#[0-9a-fA-F]{6}/g)||[];if(!surf.length)return;
  if(A.a){const x=readable(A.a,surf),y=readable(A.a,hero.length?hero:surf),[r,g,b]=hexRGB(x);st.setProperty('--accent',x);st.setProperty('--on',inkOn(x));st.setProperty('--glow',`0 0 18px rgba(${r},${g},${b},.38)`);st.setProperty('--hero-accent',y);st.setProperty('--hero-on',inkOn(y))}
  if(A.b){const x=readable(A.b,surf),[r,g,b]=hexRGB(x);st.setProperty('--accent2',x);st.setProperty('--hero-tint',`rgba(${r},${g},${b},.14)`)}}
function accentUI(u){const A=accentOf(u),row=(k,lab)=>{const cur=A[k];return `<div class="stack" style="gap:6px"><b>${tr(lab)}</b><div class="swrow" role="group" aria-label="${tr(lab)}">${ACCENTS.map(p=>`<button class="swb" data-act="acc" data-k="${k}" data-v="${p[0]}" aria-pressed="${cur===p[0]}" aria-label="${tr(p[1])}" title="${tr(p[1])}" style="--sw:${p[0]}"></button>`).join('')}<label class="swb own" title="${tr(['Choose your own','رنگ دلخواه'])}" ${cur&&!ACCENTS.some(p=>p[0]===cur)?`aria-pressed="true" style="--sw:${cur};background:var(--sw)"`:''}><span aria-hidden="true">+</span><input type="color" data-acc="${k}" value="${cur||(k==='a'?'#ff9a4d':'#6cc4ff')}" aria-label="${tr(['Choose your own','رنگ دلخواه'])}"></label></div></div>`};
  return `<div class="cpick" id="cpick"><h3>${tr(['Your colours','رنگ‌های شما'])}</h3><p class="small muted">${tr(['The main colour is for buttons and what matters most, the second for small details. Colours are adjusted a little if needed, so text stays easy to read.','رنگ اصلی برای دکمه‌ها و نکته‌های مهم است و رنگ دوم برای جزئیات. اگر لازم باشد رنگ کمی روشن‌تر می‌شود تا نوشته‌ها راحت خوانده شوند.'])}</p>
   ${row('a',['Main colour','رنگ اصلی'])}${row('b',['Second colour','رنگ دوم'])}
   ${(A.a&&isRed(A.a))||(A.b&&isRed(A.b))?`<p class="small muted">${tr(['Muscles at work are shown in red, so with a red colour they stand out a little less.','عضلات درگیر با رنگ قرمز نشان داده می‌شوند؛ با رنگ قرمز کمی کمتر به چشم می‌آیند.'])}</p>`:''}
   ${A.a||A.b?`<div><button class="btn sm" data-act="acc" data-k="reset">${ic('swap')} ${tr(["Use the look's own colours",'رنگ‌های خود این ظاهر'])}</button></div>`:''}</div>`}
function lookUI(u){
  return `<div class="opts skins" role="group" aria-label="${tr(['Look','ظاهر'])}">${LOOKS.map(s=>`<button class="opt" data-act="ui" data-k="look" data-v="${s[0]}" aria-pressed="${lookOf(u)===s[0]}"><span class="swatch" style="background:linear-gradient(135deg,${s[2]} 55%,${s[3]} 55%)"></span><b>${tr(s[1])}</b></button>`).join('')}</div>${lookOf(u)==='fabric'?accentUI(u):''}
  <div class="spread"><b>${tr(['Text size','اندازه متن'])}</b><div class="seg">${[['m',['Normal','معمولی']],['l',['Large','بزرگ']],['xl',['Extra large','خیلی بزرگ']]].map(o=>`<button data-act="ui" data-k="size" data-v="${o[0]}" aria-pressed="${u.size===o[0]}">${tr(o[1])}</button>`).join('')}</div></div>
  <div class="spread"><b>${tr(['Buttons','دکمه‌ها'])}</b><div class="seg">${[['std',['Normal','معمولی']],['big',['Big and easy','بزرگ و راحت']]].map(o=>`<button data-act="ui" data-k="tap" data-v="${o[0]}" aria-pressed="${u.tap===o[0]}">${tr(o[1])}</button>`).join('')}</div></div>
  <div class="stack" style="gap:8px">${[['gym',['Giant gym timer, readable from across the room','تایمر غول‌پیکر، خوانا از آن سر باشگاه']],['sound',['Sounds','صدا']],['vibe',['Vibration','لرزش']],['rtimer',['Rest timer between sets (you still start the next set yourself)','زمان‌سنج استراحت بین ست‌ها (ست بعدی را خودتان شروع می‌کنید)']],['arest',['Suggest something to do while resting','پیشنهاد حرکت برای زمان استراحت']],['beeps',['Beeps in the last 3 seconds of rest','بوق در ۳ ثانیه آخر استراحت']],['motion',['Glow, animations and confetti','درخشش، انیمیشن و جشن']],['simple',['Simple view: fewer details','نمای ساده: جزئیات کمتر']]].map(t=>`<button class="tog" data-act="ui" data-k="${t[0]}" aria-pressed="${!!u[t[0]]}"><span>${tr(t[1])}</span><i></i></button>`).join('')}</div>`}
function voiceUI(vs,lang){const L=langVoices(lang);const ok=('speechSynthesis' in window)&&L.length>0;
  return `<button class="tog" data-act="vo" data-k="on" aria-pressed="${!!vs.on}"><span>${ic('speaker')} ${tr(['Voice coach reads tips and counts down','مربی صوتی نکات را می‌خواند و شمارش معکوس می‌کند'])}</span><i></i></button>
  ${ok?`<button class="tog" data-act="vo" data-k="auto" aria-pressed="${!!vs.auto}"><span>${ic('coach')} ${tr(['Read the coach steps aloud as soon as the coach opens','خواندن گام‌های مربی با صدا، همین که مربی باز شد'])}</span><i></i></button>`:''}
  ${!ok?`<p class="small muted">${tr(['This device has no English voice installed, so tips will show as text.','روی این دستگاه صدای فارسی نصب نیست، پس نکات به‌صورت متن نمایش داده می‌شوند.'])}</p>`:vs.on?`
  <label for="vosel">${tr(['Voice','صدا'])}</label><select id="vosel" data-act-change="voice">${L.map(v=>`<option value="${esc(v.voiceURI)}" ${pickVoice(vs,lang)===v?'selected':''} data-raw>${esc(v.name)}</option>`).join('')}</select>
  <div class="spread"><b>${tr(['Speed','سرعت'])}</b><div class="seg">${[[.8,['Slow','آهسته']],[.95,['Normal','معمولی']],[1.1,['Fast','تند']]].map(o=>`<button data-act="vo" data-k="rate" data-v="${o[0]}" aria-pressed="${Math.abs((vs.rate||.95)-o[0])<.01}">${tr(o[1])}</button>`).join('')}</div></div>
  <button class="tog" data-act="vo" data-k="count" aria-pressed="${!!vs.count}"><span>${tr(['Count the last seconds out loud','شمردن ثانیه‌های آخر با صدا'])}</span><i></i></button>
  <button class="tog" data-act="vo" data-k="tips" aria-pressed="${!!vs.tips}"><span>${tr(['Read a form tip at the start of each exercise','خواندن یک نکته فنی در شروع هر حرکت'])}</span><i></i></button>
  <button class="btn" data-act="votest">${ic('speaker')} ${tr(['Test the voice','امتحان صدا'])}</button>`:''}`}

/* ============ muscles of a day and of the week ============ */
function dayMuscles(exs){const w={};exs.forEach(x=>{const m=musclesOf(x.e.id);m.main.forEach(k=>w[k]=(w[k]||0)+2);m.sup.forEach(k=>w[k]=(w[k]||0)+1)});
  const main=[],sup=[];Object.keys(MUSCLES).forEach(k=>{if(!w[k])return;if(exs.some(x=>musclesOf(x.e.id).main.includes(k)))main.push(k);else sup.push(k)});return{main,sup}}
/* Work per muscle group since Monday: one point for each set of a main muscle, half a point for a supporting muscle. */
function weekWork(){const wk=weekKey(today());const w={};const add=(id,n)=>{const m=musclesOf(id);m.main.forEach(k=>w[k]=(w[k]||0)+n);m.sup.forEach(k=>w[k]=(w[k]||0)+n*.5)};
  Object.keys(S.hist).forEach(id=>(S.hist[id]||[]).forEach(h=>{if(h.d&&weekKey(h.d)===wk)add(id,(h.reps||[]).length)}));
  const c=curDay();if(c)plan().secs.forEach(s=>(s.ex||[]).forEach(x=>{const st=c.sets[x.key];const n=st?(st.reps||[]).filter(v=>v!=null&&v>0).length:0;if(n)add(x.e.id,n)}));
  return w}
function weekMap(){const w=weekWork();const ks=Object.keys(MUSCLES).filter(k=>w[k]>0).sort((a,b)=>w[b]-w[a]);const max=ks.length?w[ks[0]]:0;const lv={};ks.forEach(k=>{lv[k]=w[k]>=max*.67?3:w[k]>=max*.34?2:1});
  const word=n=>tr(n===3?['most work','تمرین زیاد']:n===2?['some work','تمرین متوسط']:['a little','تمرین کم']);
  return `<div class="card" id="weekmap"><h2>${ic('target')} ${tr(['Muscles trained this week','عضلات تمرین‌شده در این هفته'])}</h2>
   <div class="figpair"><div class="figviews"><figure>${figSvg('f',[],[],{lv})}<figcaption>${tr(['Front','جلو'])}</figcaption></figure><figure>${figSvg('b',[],[],{lv})}<figcaption>${tr(['Back','پشت'])}</figcaption></figure></div></div>
   ${ks.length?`<p class="small muted">${tr(['A stronger red means more work.','قرمز پررنگ‌تر یعنی تمرین بیشتر.'])}</p><ul class="facts" id="weekmuscles">${ks.map(k=>`<li><span>${tr(MUSCLES[k])}</span><b>${word(lv[k])}</b></li>`).join('')}</ul>`
     :`<p class="small muted">${tr(['Nothing yet this week. After your first workout, the muscles you trained light up here.','این هفته هنوز چیزی ثبت نشده. بعد از اولین تمرین، عضلاتی که تمرین داده‌اید اینجا روشن می‌شوند.'])}</p>`}</div>`}

/* ============ small UI helpers ============ */
/* The picture of an exercise is the anatomy figure with its working muscles lit (js/anatomy.js). */
function exFig(id){return figThumb(id)}
function exFigBig(id){return figPair(id,LI(),true)}
function secIcon(s){return `<span class="secic">${ic(s.id==='warm'?'sun':s.id==='cool'?'leaf':'bolt')}</span>`}
function ringSvg(v,max,col){const r=26,c=2*Math.PI*r,p=Math.min(1,max?v/max:0);return `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" fill="none" stroke="var(--panel2)" stroke-width="8"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="${col}" stroke-width="8" stroke-linecap="round" stroke-dasharray="${(c*p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"/></svg>`}
function avatar(name,color,cls){const ch=(String(name||'').trim()[0]||'?').toUpperCase();return `<span class="av ${cls||''}" style="background:${esc(color||AVCOL[0])}" aria-hidden="true">${esc(ch)}</span>`}
function link(n,u){return `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`}
function demo(e){return 'https://www.youtube.com/results?search_query='+encodeURIComponent(isFa()?'آموزش حرکت '+e.fa:e.en+' exercise how to')}
/* 4.5: the video of an exercise as a button with a picture and a word. It opens YouTube in a new tab, so the set, the rest and the timer carry on. */
function vidBtn(e,cls,lab){return `<a class="${cls}" data-vid="${e.id}" href="${esc(demo(e))}" target="_blank" rel="noopener">${ic('play')}<span>${tr(lab||['Watch a video','دیدن ویدیو'])}</span></a>`}
function toast(msg,btn,fn){const t=$('toast');t.innerHTML=`<span>${esc(msg)}</span>${btn?`<button id="toastbtn">${esc(btn)}</button>`:''}`;t.hidden=false;digitize(t);if(btn)$('toastbtn').onclick=()=>{t.hidden=true;fn&&fn()};clearTimeout(t._h);if(!btn)t._h=setTimeout(()=>{t.hidden=true},2600)}
function confetti(){if(!S||!S.ui.motion||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=document.createElement('div');c.className='confetti';c.innerHTML=Array.from({length:50},(_,i)=>`<i style="left:${(Math.random()*100).toFixed(1)}%;background:${['var(--accent)','var(--gold)','var(--good)','var(--accent2)'][i%4]};animation-delay:${(Math.random()*.6).toFixed(2)}s;animation-duration:${(1.8+Math.random()*1.6).toFixed(2)}s"></i>`).join('');document.body.appendChild(c);setTimeout(()=>c.remove(),4000)}
function greetWord(){const h=new Date().getHours();return tr(h<12?['Good morning','صبح بخیر']:h<17?['Good afternoon','روز بخیر']:h<21?['Good evening','عصر بخیر']:['Good evening','شب بخیر'])}
function coachLine(kind){const c=COACHES[prof().coach]||COACHES.calm;const L=c[kind][LI()];const d=Math.floor(Date.now()/864e5);return L[(d+S.n)%L.length].replace('{0}',esc(prof().name||tr(['friend','دوست من'])))}
function encour(){const c=COACHES[prof().coach]||COACHES.calm;const L=c.set[LI()];return L[Math.floor(Math.random()*L.length)]}
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function iosSteps(){return `<ol class="small" style="margin:0;padding-inline-start:1.2em;display:grid;gap:4px"><li>${tr(['In Safari, tap the Share button. On newer iPhones, tap ⋯ next to the address bar first, then Share.','در سافاری دکمه اشتراک‌گذاری را بزنید. در آیفون‌های جدیدتر، اول ⋯ کنار نوار نشانی را بزنید و بعد «اشتراک‌گذاری» را.'])}</li><li>${tr(['Choose “Add to Home Screen”, keep “Open as Web App” on, and tap “Add”.','«افزودن به صفحه اصلی» را انتخاب کنید، «باز شدن به‌صورت برنامه وب» را روشن نگه دارید و «افزودن» را بزنید.'])}</li><li>${tr(['Open the app from its new icon and use it from there. iPhone keeps Home Screen apps separate from Safari, so set up inside the app.','برنامه را از آیکون تازه‌اش باز کنید و از همان‌جا استفاده کنید. آیفون برنامه‌های صفحه اصلی را از سافاری جدا نگه می‌دارد، پس تنظیمات را داخل برنامه انجام دهید.'])}</li></ol>`}
function installCard(force){if(isStandalone())return force?`<p class="small muted">${tr(['The app is installed on this device.','برنامه روی این دستگاه نصب است.'])}</p>`:'';if(!force&&D.hideInstall)return '';
  const steps=isIOS()?iosSteps()
   :deferredPrompt?`<button class="btn primary" data-act="install">${ic('download')} ${tr(['Install the app','نصب برنامه'])}</button>`
   :`<p class="small">${tr(['Open your browser menu (⋮) and choose “Install app” or “Add to Home screen”.','منوی مرورگر (⋮) را باز کنید و «نصب برنامه» یا «افزودن به صفحه اصلی» را انتخاب کنید.'])}</p>`;
  return `<div class="card"><div class="spread"><h3>${ic('phone')} ${tr(['Put the app on your home screen','برنامه را روی صفحه اصلی بگذارید'])}</h3>${force?'':`<button class="btn sm ghost" data-act="hideinstall">${ic('close')} ${tr(['Hide','پنهان کردن'])}</button>`}</div>${steps}</div>`}

/* ============ views ============ */
function topbar(){const R=rank();const ds=dayStreak();return `<button class="who" data-act="switch" aria-label="${tr(['Switch person','تغییر فرد'])}">${avatar(prof().name,S.color)}<span style="display:grid;text-align:start;line-height:1.25"><b>${esc(prof().name||tr(['Iron Years','سال‌های آهنین']))}</b><span class="tiny muted">${esc(R.name)}</span></span></button><span style="flex:1"></span><span class="chipstat" id="topstreak">${ic('flame')}<b>${ds}</b><span>${tr(ds===1?['day','روز']:['days','روز'])}</span></span><span class="chipstat">${ic('star')}<b>${R.x.toLocaleString(isFa()?'fa-IR':'en-GB')}</b><span>${tr(['points','امتیاز'])}</span></span>`}
/* The one-time note for people who upgrade to 4.1. */
function news41(){return `<div class="card news" id="news41"><h3>${ic('sparkle')} ${tr(['New: several goals, more targets, a day streak','تازه: چند اولویت، هدف‌های بیشتر و روزهای پیاپی'])}</h3>
  <ul class="newslist small"><li>${tr(['Pick up to three goals. Your plan blends them.','تا سه اولویت انتخاب کنید. برنامه آن‌ها را با هم ترکیب می‌کند.'])}</li><li>${tr(['More targets for every level, with numbers you set yourself.','هدف‌های بیشتر برای هر سطح، با عددهایی که خودتان تعیین می‌کنید.'])}</li><li>${tr(['A day streak, and a small win for rest days.','شمارش روزهای پیاپی، و یک قدم کوچک برای روزهای استراحت.'])}</li>${S.seen.includes('4.2')?'':`<li id="news41fig">${tr(['Every exercise now has a figure that shows the position from two angles.','هر حرکت حالا تصویری دارد که وضعیت بدن را از دو زاویه نشان می‌دهد.'])}</li>`}</ul>
  <p class="small muted">${tr(['Everything you entered is still here.','هر چه وارد کرده بودید سر جایش است.'])}</p>
  <div class="row"><button class="btn primary" data-act="news41goals">${ic('target')} ${tr(['Add goals','افزودن اولویت'])}</button><button class="btn" data-act="news41ok">${ic('check')} ${tr(['Got it','فهمیدم'])}</button></div></div>`}
/* The one-time note about the exercise figures (4.2), for people who have closed the earlier cards.
   The 4.0 and the 4.1 card both mention the figures and close this one with them, so nobody is told twice. */
function news42(){return `<div class="card news" id="news42"><h3>${ic('sparkle')} ${tr(['New: see every exercise','تازه: هر حرکت را ببینید'])}</h3>
  <p class="small">${tr(['Each exercise now has a figure that shows the position from two angles, with the muscles it trains in red. Tap an exercise to see it larger.','هر حرکت حالا تصویری دارد که وضعیت بدن را از دو زاویه نشان می‌دهد و عضلاتی را که تمرین می‌بینند قرمز می‌کند. برای دیدن تصویر بزرگ‌تر روی حرکت بزنید.'])}</p>
  <div class="row"><button class="btn primary" data-act="news42ok">${ic('check')} ${tr(['Got it','فهمیدم'])}</button></div></div>`}
/* The one-time note about 4.3, for people who already use the app. */
function news44(){const on=lookOf(S.ui)==='fabric';return `<div class="card news" id="news44"><h3>${ic('sparkle')} ${tr(['New: a soft look in your own colours','تازه: ظاهری نرم با رنگ‌های دلخواه شما'])}</h3>
  <p class="small">${tr(['Soft fabric is calm to look at: rounded cards like soft cloth, with room around each part so you see one thing at a time. Its colours are energetic, and you can choose your own under Me.','ظاهر «پارچه‌ای نرم» آرام و چشم‌نواز است: کارت‌هایی گرد مثل پارچه‌ای نرم، با فضای کافی دور هر بخش تا هر بار به یک چیز توجه کنید. رنگ‌هایش پرانرژی است و می‌توانید در بخش «من» رنگ‌های خودتان را انتخاب کنید.'])}</p>
  <p class="small muted">${tr(['Your current look stays until you change it. Everything you entered is still here.','ظاهر فعلی شما تا وقتی عوضش نکنید می‌ماند. هر چه وارد کرده بودید سر جایش است.'])}</p>
  <div class="row">${on?'':`<button class="btn primary" data-act="news44try">${ic('sparkle')} ${tr(['Try the soft look','ظاهر نرم را امتحان کنید'])}</button>`}<button class="btn${on?' primary':''}" data-act="news44ok">${ic('check')} ${tr(['Got it','فهمیدم'])}</button></div></div>`}
function news43(){return `<div class="card news" id="news43"><h3>${ic('sparkle')} ${tr(['New: rest your way, and a cooldown that fits','تازه: استراحت به روش خودتان، و سرد کردنِ متناسب با تمرین'])}</h3>
  <ul class="newslist small"><li>${tr(['After a set, tap Ready when you are. The rest timer is now a choice: it is still on for you, and you can switch it off on the rest screen.','پس از هر ست، هر وقت آماده بودید «آماده‌ام» را بزنید. زمان‌سنج استراحت حالا اختیاری است: برای شما هنوز روشن است و می‌توانید در صفحه استراحت خاموشش کنید.'])}</li><li>${tr(['Between exercises the app suggests something useful, such as a plank, and counts it.','بین حرکات، برنامه کاری مفید مثل پلانک پیشنهاد می‌کند و آن را حساب می‌کند.'])}</li><li>${tr(['The cooldown stretches what you trained that day.','سرد کردن همان عضلاتی را می‌کشد که آن روز تمرین داده‌اید.'])}</li><li>${tr(['The exercise screen shows one thing; the rest is behind three tabs. Dates show both calendars.','صفحه حرکت فقط یک چیز را نشان می‌دهد؛ بقیه پشت سه زبانه است. تاریخ‌ها در هر دو تقویم دیده می‌شوند.'])}</li></ul>
  <p class="small muted">${tr(['Everything you entered is still here.','هر چه وارد کرده بودید سر جایش است.'])}</p>
  <div class="row"><button class="btn primary" data-act="news43ok">${ic('check')} ${tr(['Got it','فهمیدم'])}</button></div></div>`}
function renderToday(){
  const c=cur();const pl=plan();const P=pl.P;const m=c.mod||{};const tot=pl.secs.reduce((a,s)=>a+s.min,0);
  const exs=pl.secs.flatMap(s=>s.ex||[]);const steps=buildSteps(pl);const done=steps.filter(s=>stepDone(s,c)).length;
  const lessonIx=P.w%LESSONS.length;const Ls=LESSONS[lessonIx];const Lt=Ls[LI()+1];
  let h='';
  if(healthLevel()==='clearance')h+=`<div class="warn"><h3>${ic('shield')} ${tr(['Please check with your doctor first','لطفاً اول با پزشک خود مشورت کنید'])}</h3><p class="small">${tr(['Some of your answers mean a doctor should check you before you exercise harder. Until then the app keeps sessions gentle: light strength, balance and walking.','بعضی از پاسخ‌هایتان یعنی پیش از ورزش سخت‌تر، بهتر است پزشک شما را معاینه کند. تا آن زمان برنامه جلسه‌ها را ملایم نگه می‌دارد: قدرتی سبک، تعادل و پیاده‌روی.'])}</p><button class="btn sm" data-act="cleared">${ic('check')} ${tr(['My doctor has cleared me','پزشکم اجازه داده است'])}</button></div>`;
  if(!S.seen.includes('4.0')){const lk=LOOKS.find(l=>l[0]===lookOf(S.ui))||LOOKS[0];const coachNew=S.news==='3.1';
    h+=`<div class="card news" id="news"><h3>${ic('sparkle')} ${tr(['New: a fresh look, and your whole programme','تازه: ظاهری نو و همه برنامه شما'])}</h3>
     <p class="small">${tr([`The app has a new look. Your colour theme is now “${lk[1][0]}”; you can change it under Me. Every exercise has a figure that shows the position from two angles and the muscles it works.`,`برنامه ظاهر تازه‌ای دارد. رنگ‌بندی شما حالا «${lk[1][1]}» است و می‌توانید آن را در بخش «من» تغییر دهید. هر حرکت تصویری دارد که وضعیت بدن را از دو زاویه و عضلات درگیر را نشان می‌دهد.`])}</p>
     <p class="small">${tr(['Use Now, Today, Week and Month at the top to see what comes next. Everything you entered is still here.','با «الان»، «امروز»، «هفته» و «ماه» در بالای صفحه ببینید چه چیزی در پیش است. هر چه وارد کرده بودید سر جایش است.'])}</p>
     ${coachNew?`<p class="small">${tr(['Also new: your step-by-step coach. Tap Coach on any exercise for short, simple steps, read aloud if you like.','همچنین تازه: مربی گام‌به‌گام شما. روی هر حرکت «مربی» را بزنید تا گام‌های کوتاه و ساده را ببینید و اگر خواستید بشنوید.'])}</p>`:''}
     <div class="row"><button class="btn primary" data-act="newsweek">${ic('week')} ${tr(['Show my week','هفته‌ام را نشان بده'])}</button>${coachNew?`<button class="btn" data-act="newsshow">${ic('coach')} ${tr(['Show me the coach','مربی را نشانم بده'])}</button>`:''}<button class="btn" data-act="newsok">${ic('check')} ${tr(['Got it','فهمیدم'])}</button></div></div>`}
  else if(!S.seen.includes('4.1'))h+=news41();
  else if(!S.seen.includes('4.2'))h+=news42();
  else if(!S.seen.includes('4.3'))h+=news43();
  else if(!S.seen.includes('4.4'))h+=news44();
  /* a workout that is under way makes today a workout day, whatever the calendar says */
  const kind=done||(PL.open&&!PL.end)?'plan':todayKind();
  h+=dayStrip();if(kind!=='plan')h+=winCard();
  const hm=dayMuscles(exs);
  h+=`<section class="hero"><div class="eyebrow">${greetWord()}${prof().name?(isFa()?'، ':', ')+'<span data-raw>'+esc(prof().name)+'</span>':''}</div>
   <h1>${kind==='plan'?tr(["Today's workout","تمرین امروز"]):tr(['Next workout','تمرین بعدی'])}: ${esc(tr(pl.T.n))}</h1>
   <div class="herotop"><div class="herotext"><p class="small muted" id="heroline">${kind==='plan'?coachLine('hi'):kind==='done'?tr(["Today's workout is done. This one comes next.",'تمرین امروز انجام شد. این جلسه بعدی شماست.']):tr(['Rest day. You can still start early if you feel fresh.','امروز روز استراحت است. اگر سرحال هستید، می‌توانید زودتر شروع کنید.'])}</p>
    <p class="small herofacts"><span>${ic('clock')} ${tr([`About ${tot} minutes`,`حدود ${tot} دقیقه`])}</span><span>${tr([`Session ${S.n+1}`,`جلسه ${S.n+1}`])}${sep()}${tr(PHASES[P.phase].n)}${sep()}${tr(['week','هفته'])} ${P.wib+1}/4${P.deload?sep()+tr(['lighter week','هفته سبک']):''}</span></p></div>
    <div class="herofig" id="herofig">${figSvg('f',hm.main,hm.sup,{glow:true})}${figSvg('b',hm.main,hm.sup,{glow:true})}</div></div>
   <p class="small" id="heromuscles"><span class="mkey hot"></span><b>${kind==='plan'?tr(['Muscles today','عضلات امروز']):tr(['Muscles in this workout','عضلات این تمرین'])}:</b> ${muscleNames(hm.main,LI()).join(sep())}</p>
   ${done?`<div class="bar"><i style="width:${Math.round(100*done/steps.length)}%"></i></div>`:''}
   <button class="btn white" data-act="play">${ic('play')} ${tr(PL.open&&!PL.end?['Back to my workout','برگشت به تمرین']:done?['Continue workout','ادامه تمرین']:['Start workout','شروع تمرین'])}</button></section>`;
  if(kind==='plan')h+=winCard();
  h+=todayList(pl,c);
  h+=installCard();
  h+=`<div class="card"><b>${tr(['Adjust today','تنظیم امروز'])}</b><div class="chips">
   <button class="chip" data-act="mod" data-k="short" aria-pressed="${!!m.short}">${ic('clock')} ${tr(['Short on time','وقت کم دارم'])}</button>
   <button class="chip" data-act="light" aria-pressed="${!!c.light}">${ic('tired')} ${tr(['Feeling tired','خسته‌ام'])}</button>
   <button class="chip" data-act="mod" data-k="noEq" aria-pressed="${!!m.noEq}">${ic('noeq')} ${tr(['No equipment today','امروز وسیله ندارم'])}</button>
   <button class="chip" data-act="sore" aria-pressed="${!!(m.sore&&m.sore.length)}">${ic('hurt')} ${tr(['Something hurts','جایی درد می‌کند'])}</button></div></div>`;
  h+=`<div class="card"><div class="spread"><h2>${tr(['This week','این هفته'])}</h2><button class="btn sm" data-act="activity">${ic('plus')} ${tr(['Log a walk or activity','ثبت پیاده‌روی یا فعالیت'])}</button></div>
   ${weekRings()}</div>`;
  const tgt=targetRows();
  if(tgt)h+=`<div class="card" id="targets"><div class="spread"><h2>${ic('mountain')} ${tr(['Your targets','هدف‌های شما'])}</h2><button class="btn sm" data-act="obedit" data-step="ms">${ic('edit')} ${tr(['Change','تغییر'])}</button></div>${tgt}</div>`;
  h+=`<div class="card adv"><div class="eyebrow">${ic('book')} ${tr(["Coach's note","نکته مربی"])}</div><h3>${esc(Lt[0])}</h3><p class="small">${esc(Lt[1])}</p><div class="row"><button class="btn sm" data-act="say" data-t="${esc(Lt[0]+'. '+Lt[1])}">${ic('speaker')} ${tr(['Listen','گوش دادن'])}</button><span class="small muted">${link(tr(SOURCES[Ls[0]][0]),SOURCES[Ls[0]][1])}</span></div></div>`;
  return h}
function renderProgress(){
  const R=rank();const t=today();const days={},acts={};S.log.forEach(l=>days[l.d]=1);S.acts.forEach(a=>acts[a.d]=1);
  const cells=[];for(let i=83;i>=0;i--){const d=addDays(t,-i);cells.push(`<i class="${days[d]?'s':acts[d]?'a':''}" title="${esc(fdate(d))}"></i>`)}
  const sets=S.log.reduce((a,l)=>a+(l.sets||0),0);const tgt=targetRows();const ds=dayStreak();
  const cb=bestTest('chair30');const ct=chairTarget();
  let h=`<section class="hero"><div class="eyebrow">${ic('trophy')} ${tr(['Your level','سطح شما'])}</div><h1>${esc(R.name)}</h1><div class="bar"><i style="width:${R.pct}%"></i></div><span class="small">${R.next?tr([`${R.need} points to ${R.next}`,`${R.need} امتیاز تا ${R.next}`]):tr(['Top level reached','بالاترین سطح'])}</span></section>
  <div class="statrow" id="streakstats"><div class="stat">${ic('flame')}<b>${ds}</b><span>${tr(ds===1?['day in a row','روز پیاپی']:['days in a row','روز پیاپی'])}</span></div><div class="stat">${ic('trophy')}<b>${Math.max(S.bestDays||0,ds)}</b><span>${tr(['best streak','بهترین رکورد روزها'])}</span></div><div class="stat">${ic('cal')}<b>${weekStreak()}</b><span>${tr(['week streak','هفته پیاپی'])}</span></div></div>
  <div class="statrow"><div class="stat">${ic('kb')}<b>${S.n}</b><span>${tr(['sessions','جلسه'])}</span></div><div class="stat">${ic('bolt')}<b>${sets}</b><span>${tr(['sets done','ست انجام‌شده'])}</span></div><div class="stat">${ic('sparkle')}<b>${(S.wins||[]).length}</b><span>${tr(['small wins','قدم کوچک'])}</span></div></div>`;
  h+=`<div class="card" id="targets"><h2>${ic('mountain')} ${tr(['Targets','هدف‌ها'])}</h2>${tgt}<button class="btn sm" data-act="obedit" data-step="ms">${ic('edit')} ${tr(['Change targets','تغییر هدف‌ها'])}</button></div>`;
  h+=`<div class="card"><h2>${ic('target')} ${tr(['Quick fitness checks','سنجش‌های سریع آمادگی'])}</h2>
   <div class="opts"><button class="opt" data-act="test" data-k="chair30">${figThumb('chair_sq')}<b>${tr(['30-second chair test','آزمون ۳۰ ثانیه‌ای صندلی'])}</b><span>${cb!=null?tr([`Best: ${cb}`,`بهترین: ${cb}`]):tr(['Leg strength','قدرت پاها'])}</span></button>
   <button class="opt" data-act="test" data-k="oneleg">${figThumb('sl_stand')}<b>${tr(['One-leg stand','ایستادن روی یک پا'])}</b><span>${bestTest('oneleg')!=null?tr([`Best: ${bestTest('oneleg')} s`,`بهترین: ${bestTest('oneleg')} ثانیه`]):tr(['Balance','تعادل'])}</span></button></div>
   ${ageN()>=60?`<p class="small muted">${tr([`For your age, at least ${ct} chair stands in 30 seconds is a good sign. Fewer means a higher risk of falls, so the plan adds leg and balance work.`,`برای سن شما، دست‌کم ${ct} بار نشست و برخاست در ۳۰ ثانیه نشانه خوبی است. کمتر از آن یعنی خطر بیشتر زمین خوردن، پس برنامه تمرین پا و تعادل اضافه می‌کند.`])}</p>`:''}
   <div class="row" style="align-items:flex-end"><label style="flex:1 1 170px">${tr(['Other test','آزمون دیگر'])}<select id="tk">${TESTS.filter(x=>!['chair30','oneleg'].includes(x[0])).map(x=>`<option value="${x[0]}">${esc(tr(x[1]))}</option>`).join('')}</select></label><label style="flex:0 1 110px">${tr(['Result','نتیجه'])}<input type="number" id="tv" inputmode="decimal"></label><button class="btn" data-act="addtest">${tr(['Save','ثبت'])}</button></div>
   <ul class="facts">${TESTS.filter(x=>bestTest(x[0])!=null).map(x=>`<li><span>${esc(tr(x[1]))}</span><b>${bestTest(x[0])} ${esc(tr(x[2]))}</b></li>`).join('')}</ul></div>`;
  h+=`<div class="card"><h2>${tr(['Skill ladders','نردبان‌های مهارت'])}</h2>${Object.keys(PN).filter(avail).map(p=>{const L=safeIds(p);const l=lvl(p);return `<div class="exrow">${figThumb(L[l-1])}<div class="grow"><div class="spread small"><b>${esc(tr(PN[p]))}</b><span class="muted">${esc(exOf(L[l-1]).n)}</span></div><div class="dots">${L.map((_,i)=>`<i class="${i<l?'on':''}"></i>`).join('')}</div></div></div>`}).join('')}</div>`;
  h+=`<div class="card"><h2>${tr(['Last 12 weeks','۱۲ هفته اخیر'])}</h2><div class="heat">${cells.join('')}</div><p class="small muted">${tr(['Each square is a day. Filled: workout. Outlined: other activity.','هر مربع یک روز است. توپر: تمرین. توخالی: فعالیت دیگر.'])}</p></div>`;
  h+=`<div class="card"><h2>${tr(['Badges','نشان‌ها'])}</h2><div class="badges">${BADGES.map(b=>`<div class="badge${badgeOn(b)?' on':''}">${ic(b[1])}<b>${esc(tr(b[2]))}</b><span class="tiny muted">${esc(tr(b[3]))}</span></div>`).join('')}</div></div>`;
  h+=`<div class="card"><h2>${tr(['Recent','اخیر'])}</h2><ul class="facts">${S.log.slice(-8).reverse().map(l=>`<li><span class="wrapok">${dualHtml(l.d)} · ${esc(Array.isArray(l.n)?tr(l.n):l.n)}${l.x&&l.x.length?`<span class="small muted logx">${ic('bolt')} ${esc(l.x.map(extraText).filter(Boolean).join(sep()))}</span>`:''}</span><b>${l.sets} ${tr(['sets','ست'])}</b></li>`).join('')}${S.acts.slice(-5).reverse().map(a=>`<li><span class="wrapok">${dualHtml(a.d)} · ${esc(tr((ACTS.find(x=>x[0]===a.type)||ACTS[0])[1]))}</span><b>${a.min} ${tr(['min','دقیقه'])}</b></li>`).join('')||''}</ul>${S.prs.length?`<h3>${ic('trophy')} ${tr(['Personal records','رکوردهای شخصی'])}</h3><ul class="facts">${S.prs.slice(-10).reverse().map(p=>`<li><span class="wrapok">${esc(tr(p.t))}</span><b>${dualHtml(p.d)}</b></li>`).join('')}</ul>`:''}</div>`;
  return h}
function renderLibrary(){
  let h=`<div class="seg"><button data-act="lib" data-v="ex" aria-pressed="${libTab==='ex'}">${tr(['Exercises','حرکات'])}</button><button data-act="lib" data-v="sci" aria-pressed="${libTab==='sci'}">${tr(['Science notes','نکات علمی'])}</button></div>`;
  if(libTab==='sci')return h+LESSONS.map(L=>{const t=L[LI()+1];return `<div class="card"><h3>${esc(t[0])}</h3><p>${esc(t[1])}</p><div class="row"><button class="btn sm" data-act="say" data-t="${esc(t[0]+'. '+t[1])}">${ic('speaker')} ${tr(['Listen','گوش دادن'])}</button><span class="small">${link(tr(SOURCES[L[0]][0]),SOURCES[L[0]][1])}</span></div></div>`}).join('');
  return h+`<p class="small muted">${tr(['These ladders match your equipment and body. Tap a move for tips and its step-by-step coach; set the one you can already do well as your level.','این نردبان‌ها با وسایل و بدن شما جور است. برای نکات و مربی گام‌به‌گام روی هر حرکت بزنید؛ حرکتی را که الان خوب انجام می‌دهید سطح خود قرار دهید.'])}</p>`+Object.keys(PN).filter(avail).map(p=>{const L=safeIds(p);const l=lvl(p);return `<div class="card"><div class="spread"><div class="row">${figThumb(L[l-1])}<h2>${esc(tr(PN[p]))}</h2></div><span class="tag gold">${tr(['Level','سطح'])} ${l}/${L.length}</span></div>${L.map((id,i)=>{const e=exOf(id);return `<details${i===l-1?' open':''}><summary><span class="tag ${i<l?'gold':''}">${i+1}</span> ${esc(e.n)} ${i===l-1?`<span class="tag good">${tr(['current','فعلی'])}</span>`:''}</summary><ul style="margin:4px 0 8px;padding-inline-start:1.2em">${e.cues.map(c=>`<li>${esc(c)}</li>`).join('')}</ul><div class="row libfig">${figThumb(id)}<span class="small"><b>${tr(['Main muscles','عضلات اصلی'])}:</b> ${muscleNames(musclesOf(id).main,LI()).join(sep())}</span></div><div class="row"><button class="btn sm" data-act="preview" data-id="${id}">${ic('expand')} ${tr(['Preview','پیش‌نمایش'])}</button><button class="btn sm primary" data-act="coach" data-id="${id}">${ic('coach')} ${tr(['Coach','مربی'])}</button><span class="tag">${esc(tr(EQL[e.eq]))}</span><button class="btn sm" data-act="say" data-t="${esc(e.n+'. '+e.cues.join('. '))}">${ic('speaker')} ${tr(['Listen','گوش دادن'])}</button><span class="small">${link(tr(['Watch a video','دیدن ویدیو']),demo(e))}</span>${i!==l-1?`<button class="btn sm" data-act="setlv" data-p="${p}" data-v="${i+1}">${tr(['Make this my level','سطح من این باشد'])}</button>`:''}</div></details>`}).join('')}</div>`}).join('')}
function planFacts(){const p=prof();const a=AGES.find(x=>x[0]===p.age),e=EXPS.find(x=>x[0]===p.exp),c=COACHES[p.coach]||COACHES.calm;
  const kit=EQS.filter(q=>(p.eq||{})[q[0]]).map(q=>tr(q[1])).join(sep())||tr(['Bodyweight only','فقط وزن بدن']);
  const ar=AREAS.filter(x=>areas().includes(x[0])).map(x=>tr(x[1])).join(sep())||tr(['None','هیچ']);
  const cs=CONDS.filter(x=>hasCond(x[0])).map(x=>tr(x[1])).join(sep());
  return [[['Goals','اولویت‌ها'],goalNames(p).join(sep())||'–'],[['Age','سن'],a?tr(a[1]):'–'],[['Experience','تجربه'],e?tr(e[1]):'–'],[['Schedule','برنامه زمانی'],tr([`${p.days} × ${p.mins} minutes a week`,`${p.days} جلسه ${p.mins} دقیقه‌ای در هفته`])],[['Equipment','وسایل'],kit],[['Looking after','مراقبت از'],ar],...(cs?[[['Health notes','نکات سلامت'],cs]]:[]),[['Coach','مربی'],tr(c.n)]]}
function targets(){const p=prof();const a=ageN();const T=[[ic('kb'),tr([`Strength: ${p.days} sessions a week, every main muscle at least twice`,`قدرتی: ${p.days} جلسه در هفته، هر عضله اصلی دست‌کم دو بار`]),'who2020'],[ic('walk'),tr(['Moving: 150 to 300 minutes of moderate activity, like brisk walking','تحرک: ۱۵۰ تا ۳۰۰ دقیقه فعالیت متوسط، مثل پیاده‌روی تند']),'who2020'],[ic('walk'),tr(a>=60?['Steps: about 6,000 to 8,000 a day','قدم: حدود ۶۰۰۰ تا ۸۰۰۰ در روز']:['Steps: about 8,000 to 10,000 a day','قدم: حدود ۸۰۰۰ تا ۱۰۰۰۰ در روز']),'paluch2022']];
  if(needBal())T.push([ic('balance'),tr(['Balance: 3 days a week to help prevent falls','تعادل: ۳ روز در هفته برای پیشگیری از زمین خوردن']),'who2020']);
  if(goalsOf(p).some(g=>g==='muscle'||g==='strength'))T.push([ic('bolt'),tr(['Muscle: about 10 hard sets per muscle a week, 1 to 3 reps short of failure','عضله: حدود ۱۰ ست سخت برای هر عضله در هفته، ۱ تا ۳ تکرار مانده به آخر توان']),'acsm2026']);
  if(hasCond('bp')||hasCond('heart'))T.push([ic('heart'),tr(['Blood pressure: wall sits at a moderate effort, breathing normally','فشار خون: نشستن با تکیه به دیوار با شدت متوسط و نفس کشیدن عادی']),'edwards2023']);
  if(hasCond('osteo'))T.push([ic('shield'),tr(['Bones: strength, balance and back-straightening work; avoid deep rounded-back bending','استخوان: تمرین قدرتی، تعادل و صاف کردن کمر؛ پرهیز از خم شدن زیاد با کمر گرد']),'ros2022']);
  return T}
function renderPlan(){const p=prof();const R=rank();const meta=D.profiles.find(x=>x.id===S.id)||{};
  return `<section class="card"><div class="row">${avatar(p.name,S.color,'lg')}<div class="grow" style="flex:1"><h1>${esc(p.name||tr(['You','شما']))}</h1><span class="muted small">${esc(R.name)} · ${R.x} ${tr(['points','امتیاز'])}</span></div></div>
   <div class="row">${AVCOL.map(cl=>`<button class="av" style="background:${cl};border:${cl===S.color?'3px solid var(--text)':'0'}" data-act="color" data-v="${cl}" aria-label="${tr(['Colour','رنگ'])}"></button>`).join('')}</div>
   <div class="row"><button class="btn primary" data-act="obedit">${ic('edit')} ${tr(['Edit my answers','ویرایش پاسخ‌ها'])}</button><button class="btn" data-act="switch">${ic('users')} ${tr(['Switch person','تغییر فرد'])}</button></div></section>
  <div class="card"><h2>${ic('list')} ${tr(['Your plan','برنامه شما'])}</h2><ul class="facts">${planFacts().map(f=>`<li><span>${tr(f[0])}</span><b>${esc(f[1])}</b></li>`).join('')}</ul></div>
  <div class="card" id="goalcard"><div class="spread"><h2>${ic('target')} ${tr(['Your goals','اولویت‌های شما'])}</h2><button class="btn sm" data-act="obedit" data-step="goal">${ic('edit')} ${tr(['Change','تغییر'])}</button></div>${goalFx(p).map(g=>`<p class="small"><b>${esc(g.name)}${g.main?' · '+tr(['main','اصلی']):''}:</b> ${esc(g.fx)}</p>`).join('')}</div>
  <div class="card"><h2>${ic('target')} ${tr(['Weekly targets from the research','اهداف هفتگی بر پایه پژوهش'])}</h2><ul class="facts">${targets().map(t=>`<li style="justify-content:flex-start">${t[0]}<span style="color:var(--text)">${esc(t[1])}</span></li>`).join('')}</ul></div>
  <div class="card"><h2>${ic('globe')} ${tr(['Language','زبان'])}</h2><div class="seg"><button data-act="lang" data-v="fa" aria-pressed="${S.lang==='fa'}" data-l>فارسی</button><button data-act="lang" data-v="en" aria-pressed="${S.lang==='en'}" data-l>English</button></div></div>
  <div class="card"><h2>${ic('sun')} ${tr(['Look and feel','ظاهر برنامه'])}</h2>${lookUI(S.ui)}</div>
  <div class="card"><h2>${ic('speaker')} ${tr(['Voice coach','مربی صوتی'])}</h2>${voiceUI(S.voice)}</div>
  <div class="card"><h2>${ic('kb')} ${tr(['Schedule and equipment','زمان‌بندی و وسایل'])}</h2>
   <div class="spread"><b>${tr(['Sessions a week','جلسه در هفته'])}</b>${daysUI(p.days)}</div><div class="spread"><b>${tr(['Minutes a session','دقیقه در هر جلسه'])}</b>${minsUI(p.mins)}</div>${kitUI(p)}</div>
  <div class="card"><h2>${ic('lock')} ${tr(['People and privacy','افراد و حریم خصوصی'])}</h2>
   <p class="small">${tr(['Everything stays on this device. Each person has their own plan, look and progress. A PIN stops family members opening the wrong profile by mistake.','همه چیز روی همین دستگاه می‌ماند. هر فرد برنامه، ظاهر و پیشرفت خودش را دارد. رمز چهاررقمی نمی‌گذارد کسی اشتباهی پروفایل دیگری را باز کند.'])}</p>
   <div class="row">${meta.pin?`<button class="btn" data-act="pinoff">${ic('lock')} ${tr(['Remove my PIN','حذف رمز من'])}</button>`:`<button class="btn" data-act="pinset">${ic('lock')} ${tr(['Add a 4-digit PIN','افزودن رمز چهاررقمی'])}</button>`}</div>
   <h3>${tr(['Backup','پشتیبان'])}</h3><p class="small muted">${tr(['Save a backup code to move to a new phone or to keep your progress safe.','یک کد پشتیبان ذخیره کنید تا به گوشی جدید منتقل شوید یا پیشرفتتان امن بماند.'])}</p>
   <div class="row"><button class="btn" data-act="backup">${ic('download')} ${tr(['Save a backup','ذخیره پشتیبان'])}</button><button class="btn" data-act="restore">${ic('upload')} ${tr(['Restore from a backup','بازگردانی از پشتیبان'])}</button></div>
   <details><summary>${ic('trash')} ${tr(['Delete this person','حذف این فرد'])}</summary><p class="small">${tr(['This removes this person’s answers and progress from this device. It cannot be undone.','پاسخ‌ها و پیشرفت این فرد از این دستگاه پاک می‌شود و برگشت‌پذیر نیست.'])}</p><button class="btn danger" data-act="delprofile">${ic('trash')} ${tr(['Yes, delete','بله، حذف شود'])}</button></details></div>
  <div class="card"><h2>${ic('qr')} ${tr(['Share the app','اشتراک‌گذاری برنامه'])}</h2><p class="small">${tr(['Friends and family scan this code or open the link. Each person gets their own private plan on their own phone.','دوستان و خانواده این کد را اسکن کنند یا لینک را باز کنند. هر نفر برنامه خصوصی خودش را روی گوشی خودش می‌گیرد.'])}</p>${qrSvg()}<div class="row"><button class="btn primary" data-act="shareapp">${ic('share')} ${tr(['Share the link','فرستادن لینک'])}</button></div></div>
  ${installCard(true)}
  <div class="card"><details><summary>${ic('info')} ${tr(['How the plan works','برنامه چطور کار می‌کند'])}</summary>${howItWorks()}</details></div>
  <p class="tiny muted" style="text-align:center">${tr(['General fitness guidance, not medical advice.','راهنمای عمومی تناسب اندام است، نه توصیه پزشکی.'])} · ${tr(['Version','نسخه'])} ${VERSION}</p>`}
function daysUI(d){return `<div class="seg">${[2,3,4,5].map(n=>`<button data-act="days" data-v="${n}" aria-pressed="${d===n}">${n}</button>`).join('')}</div>`}
function minsUI(m){return `<div class="seg">${[20,30,45,60,75].map(n=>`<button data-act="mins" data-v="${n}" aria-pressed="${m===n}">${n}</button>`).join('')}</div>`}
function kitUI(p){const eq=p.eq||{};return `<div class="opts">${EQS.map(e=>`<button class="opt hasic" data-act="eq" data-v="${e[0]}" aria-pressed="${!!eq[e[0]]}">${ic(e[3])}<b>${tr(e[1])}</b><span>${tr(e[2])}</span></button>`).join('')}</div>
  ${eq.kb?`<b>${tr(['Weights you have, in kg','وزنه‌هایی که دارید، به کیلو'])}</b><div class="chips">${KB_ALL.map(k=>`<button class="chip" data-act="ownkb" data-v="${k}" aria-pressed="${(p.kbs||[]).includes(k)}">${k}</button>`).join('')}</div>`:''}
  <p class="small muted">${tr(['No equipment? Every movement has a version using a chair, a wall, a towel or a door.','وسیله‌ای ندارید؟ هر حرکت نسخه‌ای با صندلی، دیوار، حوله یا در دارد.'])}</p>`}
function qrSvg(){try{if(typeof qrcode!=='function'||location.protocol==='file:')return '';const q=qrcode(0,'M');q.addData(appUrl());q.make();return `<div class="qr" data-raw>${q.createSvgTag({cellSize:6,margin:2,scalable:true})}</div><p class="tiny muted" style="text-align:center;direction:ltr" data-l data-raw>${esc(appUrl())}</p>`}catch(e){return ''}}
const appUrl=()=>location.origin+location.pathname;
function howItWorks(){const E=!isFa();
  const items=E?['Every session has the same shape: warm-up, a power move, two pairs of exercises, extras, a finisher and a cool-down, fitted to the time you chose.','Each movement has a ladder from easy to hard. When you reach the top of the rep range on every set without it feeling “very hard”, the app offers the next step. Too much? Step down any time.','Every fourth week is lighter. Every 12 weeks a new season starts with a slightly different focus.','Your answers change the plan: age, goal, equipment, joints and health notes pick the exercises, the effort and the rest times.','Sessions are counted, not dated, so a missed day never breaks the plan.']
   :['هر جلسه شکل یکسانی دارد: گرم کردن، یک حرکت توانی، دو جفت حرکت، حرکات تکمیلی، حرکت پایانی و سرد کردن، متناسب با زمانی که انتخاب کرده‌اید.','هر حرکت نردبانی از آسان تا سخت دارد. وقتی در همه ست‌ها به سقف تکرار برسید بدون اینکه «خیلی سخت» باشد، برنامه پله بعدی را پیشنهاد می‌دهد. زیادی سخت است؟ هر وقت خواستید یک پله پایین بیایید.','هر هفته چهارم سبک‌تر است. هر ۱۲ هفته یک فصل تازه با تمرکز کمی متفاوت شروع می‌شود.','پاسخ‌های شما برنامه را می‌سازد: سن، هدف، وسایل، مفاصل و نکات سلامت، حرکات، شدت و استراحت را تعیین می‌کنند.','جلسه‌ها به ترتیب شمرده می‌شوند و به تاریخ بسته نیستند؛ پس اگر روزی را از دست بدهید، برنامه به هم نمی‌خورد.'];
  return `<div class="prose" style="margin-top:8px"><ul>${items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul><h3>${tr(['Sources','منابع'])}</h3><ul>${Object.values(SOURCES).map(s=>`<li>${link(tr(s[0]),s[1])}</li>`).join('')}</ul></div>`}
function render(){
  if(!S)return;applyUI();
  $('top').innerHTML=topbar();
  /* The Today tab comes back to the view the person was last on; tapped again, it goes to Today. */
  const tt=document.querySelector('.tabs a[data-tab=today]');if(tt)tt.setAttribute('href',view==='today'||pview==='now'?'#today':'#'+pview);
  const sw=$('vsw');sw.hidden=view!=='today';sw.innerHTML=view==='today'?vsw(pview):'';
  const app=$('app');app.innerHTML=view==='progress'?renderProgress():view==='library'?renderLibrary():view==='plan'?renderPlan():pview==='week'?renderWeek():pview==='month'?renderMonth():renderToday();
  document.querySelectorAll('.tabs a').forEach(a=>a.toggleAttribute('aria-current',false));const t=document.querySelector(`.tabs a[data-tab="${view}"]`);if(t)t.setAttribute('aria-current','page');
  digitize($('top'));digitize(sw);digitize(app)}

/* ============ guided workout player ============ */
const PL={open:false,vis:false,idx:0,rest:0,restTotal:0,effKey:null,enc:'',hold:0,holdOn:false,timer:0,timerOn:false,t0:0,end:null,last:null,scr:null,
  /* 4.3: resting = the rest screen is up (with or without a countdown); restT0 = when the rest began; restPlan = its suggested seconds;
     restOver = the countdown reached zero and waits for the person; tab = the open detail tab of the exercise screen */
  resting:false,restT0:0,restPlan:0,restOver:false,tab:null};
const inRest=()=>PL.rest>0||PL.effOnly||PL.resting;
function buildSteps(pl){const st=[];pl.secs.forEach(sec=>{if(sec.list)st.push({t:'list',sec});else if(sec.fin)st.push({t:'timer',sec});else{const n=Math.max(...sec.ex.map(x=>x.p.s));for(let i=0;i<n;i++)sec.ex.forEach(x=>{if(i<x.p.s)st.push({t:'set',sec,x,i})})}});return st}
function stepDone(s,c){if(s.t==='set'){const st=c.sets[s.x.key];return !!(st&&((st.reps||[])[s.i]!=null||(st.skip||[])[s.i]))}return !!c.secDone[s.sec.id]}
function plSteps(){return buildSteps(plan())}
function firstOpen(steps){const c=cur();const i=steps.findIndex(s=>!stepDone(s,c));return i<0?steps.length-1:i}
/* Now view. A workout that is already under way is shown exactly as it was left: same set, same timer. */
function nowHash(){view='today';pview='now';if(location.hash!=='#now')location.hash='#now'}
function openPlayer(key){const c=cur();
  if(PL.open&&!PL.end){if(key){const st=plSteps();const k=st.findIndex(s=>s.t==='set'&&s.x.key===key&&!stepDone(s,c));if(k>=0&&k!==PL.idx){PL.idx=k;PL.rest=0;PL.resting=false;PL.restOver=false;PL.restT0=0;PL.tab=null;PL.effKey=null;PL.effOnly=false;PL.holdOn=false;showPlayer();nowHash();announce();return}}showPlayer();nowHash();return}
  if(!c.t0){c.t0=Date.now();save()}ensureAudio();wakeOn();const st=plSteps();
  PL.open=true;PL.vis=true;PL.end=null;PL.rest=0;PL.resting=false;PL.restOver=false;PL.restT0=0;PL.tab=null;PL.holdOn=false;PL.timerOn=false;PL.idx=key?Math.max(0,st.findIndex(s=>s.t==='set'&&s.x.key===key&&!stepDone(s,c))):firstOpen(st);if(PL.idx<0)PL.idx=firstOpen(st);
  $('player').hidden=false;ensureTick();renderPlayer();nowHash();announce()}
function closePlayer(){PL.open=false;PL.vis=false;PL.rest=0;PL.resting=false;PL.restOver=false;PL.restT0=0;PL.holdOn=false;PL.timerOn=false;$('player').hidden=true;wakeOff();try{speechSynthesis.cancel()}catch(e){}leaveNow();render()}
function curStep(){const st=plSteps();return{st,s:st[Math.min(PL.idx,st.length-1)]}}
function announce(){const {s}=curStep();if(!s||!S.voice.on||CO.open)return;
  if(s.t==='set'){const [lo,hi]=range(s.x.e,s.x.p);let t=`${s.x.e.n}. ${tr(['Set','ست'])} ${s.i+1} ${tr(['of','از'])} ${s.x.p.s}. ${lo} ${tr(['to','تا'])} ${hi} ${unitLabel(s.x.e)}.`;if(S.voice.tips&&s.i===0)t+=' '+s.x.e.cues[0]+'.';speak(t)}
  else if(s.t==='list')speak(tr(s.sec.name)+'. '+tr(s.sec.list[0])+'.');
  else speak(tr(s.sec.fin.n)+'. '+tr(s.sec.fin.t))}
function ensureTick(){if(!TICK)TICK=setInterval(tick,1000)}
function tick(){tickCore();if(CO.open)coachTick();vswTick()}
function tickCore(){
  if(PL.rest>0){PL.rest--;if(PL.rest===10&&S.voice.on)speak(tr(['Ten seconds','ده ثانیه']));if(PL.rest>0&&PL.rest<=3){beep();if(S.voice.on&&S.voice.count)speak(String(PL.rest))}/* 4.3: at zero the app gives a cue and waits. Only the person starts the next set. */
    if(PL.rest===0){chime();PL.restOver=true;if(S.voice.on)speak(tr(['Time. Start when you are ready.','وقت تمام شد. هر وقت آماده بودید شروع کنید.']));renderPlayer();return}updRest()}
  else if(PL.resting||PL.effOnly){const g=$('restel');if(g&&PL.restT0)g.textContent=nf(fmt(Math.round((Date.now()-PL.restT0)/1000)))}
  if(PL.holdOn){PL.hold--;if(PL.hold>0&&PL.hold<=3){beep();if(S.voice.on&&S.voice.count)speak(String(PL.hold))}if(PL.hold<=0){PL.holdOn=false;chime();const {s}=curStep();if(s&&s.t==='set')logSet(s,PL.holdTarget,true);return}const g=$('holdnum');if(g)g.textContent=nf(fmt(PL.hold))}
  if(PL.timerOn){PL.timer--;if(PL.timer<=0){PL.timerOn=false;chime();renderPlayer();return}const g=$('timernum');if(g)g.textContent=nf(fmt(PL.timer))}
  if(PL.open){const e=$('elapsed');const c=cur();if(e&&c.t0)e.textContent=nf(fmt(Math.round((Date.now()-c.t0)/1000)))}
  if(!PL.open&&PL.rest<=0&&!PL.holdOn&&!PL.timerOn){clearInterval(TICK);TICK=null}}
function fmt(s){s=Math.max(0,s);const h=Math.floor(s/3600),m=Math.floor((s%3600)/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')}
const dcls=n=>String(n).length>=3?'d3':'d2';
function updRest(){const g=$('restnum');if(g){g.textContent=nf(PL.rest);g.className='giant '+dcls(PL.rest)}const rb=$('restbar');if(rb)rb.style.width=(100*PL.rest/Math.max(1,PL.restTotal)).toFixed(1)+'%';const r=$('restarc');if(r){const C=2*Math.PI*46;r.setAttribute('stroke-dasharray',(C*PL.rest/Math.max(1,PL.restTotal)).toFixed(1)+' '+C.toFixed(1))}}
function restFor(s,steps){const x=s.x;const nx=steps[PL.idx+1];if(!nx||nx.t!=='set')return 0;const other=s.sec.ex.length>1&&s.sec.ex[0]===x&&s.sec.ex[1].p.s>s.i;return other?Math.max(15,Math.round(x.p.rest/2)):x.p.rest}
/* quiet: the set ended by its own timer, which has already chimed */
function logSet(s,val,quiet){const st=setEntry(s.x.key);st.reps[s.i]=val;st.skip[s.i]=false;save();
  const {st:steps}=curStep();const lastOfEx=!steps.slice(PL.idx+1).some(z=>z.t==='set'&&z.x.key===s.x.key);
  PL.last={key:s.x.key,i:s.i,total:s.x.p.s,exDone:lastOfEx};if(quiet)burst(lastOfEx);else cheer(lastOfEx?'ex':'set');
  PL.enc=encour();if(S.voice.on)speak(PL.enc);
  const r=restFor(s,steps);PL.effKey=lastOfEx?s.x.key:null;PL.restT0=Date.now();PL.restOver=false;PL.tab=null;
  /* 4.3: the rest screen waits for the Ready button. The countdown is only shown when the person keeps the rest timer switched on. */
  if(r>0){PL.resting=true;PL.restPlan=r;PL.restTotal=r;PL.rest=S.ui.rtimer?r:0;ensureTick();renderPlayer();if(S.voice.on){const nx=steps[PL.idx+1];setTimeout(()=>speak(`${tr(['Rest','استراحت'])}${S.ui.rtimer?' '+r+' '+tr(['seconds','ثانیه']):''}. ${tr(['Next','بعدی'])}: ${nx.x.e.n}.`,{queue:true}),50)}}
  else{if(lastOfEx){PL.rest=0;PL.effOnly=true;ensureTick();renderPlayer()}else{PL.restT0=0;advance()}}}
function advance(){const {st}=curStep();
  /* 4.3: how long the person really rested is kept with the set (sets[key].rest), for later use */
  if(PL.restT0&&PL.last){const z=setEntry(PL.last.key);z.rest=z.rest||[];z.rest[PL.last.i]=Math.max(1,Math.min(3600,Math.round((Date.now()-PL.restT0)/1000)));save()}
  PL.restT0=0;PL.resting=false;PL.restOver=false;PL.tab=null;PL.effOnly=false;const c=cur();let j=PL.idx+1;while(j<st.length&&stepDone(st[j],c))j++;
  if(j>=st.length){const k=st.findIndex(s=>!stepDone(s,c));if(k<0){finishWorkout();return}j=k}PL.idx=j;PL.rest=0;renderPlayer();announce()}
/* 4.3: things to do while resting, offered between two exercises (never between the sets of one exercise). One tap logs one. */
function restExtras(st,nx,c){const L=PL.last;if(!L||!L.exDone||!nx||nx.t!=='set')return '';const prev=findX(L.key);const ids=restOptions(nx.x.e,prev&&prev.e,PL.idx);if(!ids.length)return '';
  const mine=id=>(c.extras||[]).find(x=>x.id===id&&x.at===PL.idx);const care=hasCond('bp')||hasCond('heart');
  return `<div class="xopts" id="xopts"><b>${ic('bolt')} ${tr(['While you rest, if you like','در زمان استراحت، اگر دوست داشتید'])}</b>
   ${ids.map(id=>{const a=AREST[id];const got=mine(id);const v=got?got.v:arAmount(id);const u=arUnit(id);const own=AREST_OWN[id];
     return `<div class="xopt${got?' done':''}" data-x="${id}">${figThumb(arFig(id))}<span class="grow"><b>${esc(arName(id))}</b><span class="small muted xamt">${v} ${u}</span>${own&&own.tip?`<span class="tiny muted">${esc(tr(own.tip))}</span>`:''}</span>
      ${got?`<span class="xstep"><button data-act="xadj" data-id="${id}" data-v="-1" aria-label="${tr(['Less','کمتر'])}">−</button><output>${v}</output><button data-act="xadj" data-id="${id}" data-v="1" aria-label="${tr(['More','بیشتر'])}">+</button><button class="xdrop" data-act="xdrop" data-id="${id}" aria-label="${tr(['Remove','حذف'])}">${ic('close')}</button></span>`
        :`<button class="btn sm xlog" data-act="xlog" data-id="${id}" data-v="${v}">${ic('check')} ${tr(['Did it','انجام دادم'])}</button>`}</div>`}).join('')}
   <p class="tiny muted">${tr(['Only if you feel like it. Simply resting is just as good.','فقط اگر دوست داشتید. استراحت ساده هم به همان اندازه خوب است.'])}${care?' '+tr(['Keep breathing; never hold your breath.','نفس بکشید؛ هرگز نفس را حبس نکنید.']):''}</p></div>`}
function renderPlayer(){const el=$('player');if(!PL.open){el.hidden=true;return}const c=cur();
  /* a new screen (the next set, a rest, the finish) starts at its top; the same screen drawn again keeps its place.
     If Done does not fit on a small phone or with large text, the new set starts scrolled just far enough to show it. */
  const top0=k=>{if(PL.scr===k)return;PL.scr=k;el.scrollTop=0;const d=el.querySelector('[data-act=pdone]');if(d){const over=Math.ceil(d.getBoundingClientRect().bottom-(window.innerHeight-10));if(over>0)el.scrollTop=over}};
  if(PL.end){el.innerHTML=PL.end;digitize(el);top0('end');return}
  const {st,s}=curStep();if(!s){closePlayer();return}const doneN=st.filter(z=>stepDone(z,c)).length;const pct=Math.round(100*doneN/st.length);
  const top=`<div class="ptop topbar"><button class="btn sm" data-act="pclose" aria-label="${tr(['Pause and close','توقف و بستن'])}">${ic('close')}<span>${tr(['Close','بستن'])}</span></button><div class="grow"><div class="spread small"><b>${esc(tr(s.sec.name))}</b><span class="muted">${ic('clock')} <span id="elapsed">0:00</span></span></div><div class="pbar"><i style="width:${pct}%"></i></div></div><button class="btn sm" data-act="pfinish">${ic('check')} ${tr(['Finish','پایان'])}</button></div>`;
  let body='';
  if(inRest()){const nx=st[PL.idx+1];const C=2*Math.PI*46;const ek=PL.effKey&&findX(PL.effKey);const est=ek?setEntry(PL.effKey).eff:null;const toSet=!!(nx&&nx.t==='set');
    /* 4.3: one main button, Ready. The countdown is shown only when the rest timer is switched on; at zero it gives a cue and waits. */
    const clock=PL.rest>0?(S.ui.gym?`<div class="giant ${dcls(PL.rest)}" id="restnum">${PL.rest}</div><div class="pbar big"><i id="restbar" style="width:${(100*PL.rest/Math.max(1,PL.restTotal)).toFixed(1)}%;background:var(--good)"></i></div><div class="muted" style="font-weight:800;font-size:1.3rem">${tr(['rest','استراحت'])}</div>`:`<div class="restring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="var(--panel2)" stroke-width="6"/><circle id="restarc" cx="50" cy="50" r="46" fill="none" stroke="var(--good)" stroke-width="6" stroke-linecap="round" transform="rotate(-90 50 50)" stroke-dasharray="${(C*PL.rest/Math.max(1,PL.restTotal)).toFixed(1)} ${C.toFixed(1)}"/></svg><div><div class="giant ${dcls(PL.rest)}" id="restnum">${PL.rest}</div><div class="muted" style="font-weight:800">${tr(['rest','استراحت'])}</div></div></div>`)
      :PL.restOver?`<div class="restover" id="restover">${ic('check')}<span>${tr(['Rest time is up. Start when you are ready.','زمان استراحت تمام شد. هر وقت آماده بودید شروع کنید.'])}</span></div>`
      :`<div class="restfree" id="restfree"><span class="muted">${tr(['Resting','در حال استراحت'])}</span><b id="restel">${PL.restT0?fmt(Math.round((Date.now()-PL.restT0)/1000)):'0:00'}</b></div>`;
    body=`<div class="pmain restscreen" aria-live="polite">${setDoneBanner()}${clock}
     <button class="btn huge primary" data-act="restskip" id="readybtn">${ic('next')} ${tr(toSet?['Ready','آماده‌ام']:['Next','بعدی'])}</button>
     ${PL.rest>0?`<div class="row restadj" style="justify-content:center"><button class="btn sm" data-act="restadj" data-v="-15">−15</button><button class="btn sm" data-act="restadj" data-v="15">+15</button></div>`:''}
     ${ek?`<div class="stack" style="width:100%;gap:6px"><b>${tr(['How did that exercise feel?','آن حرکت چطور بود؟'])}</b><div class="effort">${['easy','solid','hard','limit'].map(o=>`<button data-act="eff" data-k="${PL.effKey}" data-v="${o}" aria-pressed="${est===o}">${tr(EFF[o])}</button>`).join('')}</div></div>`:''}
     ${restExtras(st,nx,c)}
     ${nextStrip(st,PL.idx,c,true)}${toSet?`<div class="nxhelp" id="nxhelp"><button class="btn coachbtn" data-act="coach" data-id="${nx.x.e.id}" data-k="${nx.x.key}">${ic('coach')} ${tr(['Coach for the next exercise','مربی برای حرکت بعدی'])}</button>${vidBtn(nx.x.e,'btn vidbtn',['Video of the next exercise','ویدیوی حرکت بعدی'])}</div>`:''}
     ${PL.resting?`<button class="tog resttog" data-act="rtimer" aria-pressed="${!!S.ui.rtimer}"><span>${tr(['Rest timer','زمان‌سنج استراحت'])}</span><i></i></button>`:''}</div>`}
  else if(s.t==='list'){const ch=c.checks[s.sec.id]||[];const items=s.sec.items;
    /* 4.3: the cooldown is chosen for the muscles trained today; from the moment it is shown it stays the same */
    if(s.sec.id==='cool'&&s.sec.ids&&!c.cool){c.cool=s.sec.ids.slice();save()}
    const forToday=items?trainedGroups(plan(),c).main.slice(0,5).map(k=>MUSCLES[k][LI()]).join(sep()):'';
    body=`<div class="pmain">${secIcon(s.sec)}<div class="pname">${esc(tr(s.sec.name))}</div><span class="muted">${tr([`About ${s.sec.min} minutes. Tap each one as you do it.`,`حدود ${s.sec.min} دقیقه. هر کدام را که انجام دادید بزنید.`])}</span>
     ${items&&forToday?`<p class="small cooltoday" id="cooltoday">${ic('leaf')} ${tr(['Chosen for what you trained today','برای آنچه امروز تمرین کردید'])}: <b>${esc(forToday)}</b></p>`:''}
     <div class="checklist${items?' stretches':''}">${s.sec.list.map((it,i)=>{const sm=items&&items[i];return `<button data-act="chk" data-s="${s.sec.id}" data-i="${i}" aria-pressed="${!!ch[i]}"${sm?` data-stretch="${sm.id}"`:''}>${ic(ch[i]?'check':'timer')}<span class="grow">${esc(tr(it))}${sm?`<span class="small muted forwhat">${tr(['For','برای'])}: ${esc(stretchFor(sm))}</span>`:''}</span>${sm?`<span class="figbox sfig">${figSvg(figSide(sm.m.slice(0,1)),sm.m.slice(0,1),sm.m.slice(1),{crop:true})}</span>`:''}</button>`}).join('')}</div>
     <button class="btn huge primary" data-act="secok" data-s="${s.sec.id}">${ic('check')} ${tr(['Done, next','انجام شد، بعدی'])}</button>${nextStrip(st,PL.idx,c)}</div>`}
  else if(s.t==='timer'){const T=s.sec.min*60;if(!PL.timerOn&&PL.timerFor!==s.sec.id){PL.timer=T;PL.timerFor=s.sec.id}
    body=`<div class="pmain">${secIcon(s.sec)}<div class="pname">${esc(tr(s.sec.fin.n))}</div><p style="max-width:34ch">${esc(tr(s.sec.fin.t))}</p><div class="giant go" id="timernum">${fmt(PL.timer)}</div>
     <div class="row" style="justify-content:center"><button class="btn primary" data-act="timer">${ic(PL.timerOn?'pause':'play')} ${tr(PL.timerOn?['Pause','مکث']:['Start timer','شروع زمان‌سنج'])}</button><button class="btn" data-act="secok" data-s="${s.sec.id}">${ic('check')} ${tr(['Done, next','انجام شد، بعدی'])}</button></div>
     <p class="small muted">${tr(['Push hard but keep every rep clean. Skip it if your form breaks down.','سخت تلاش کنید اما هر تکرار را تمیز نگه دارید. اگر دیگر نمی‌توانید درست انجام دهید، رهایش کنید.'])}</p>${nextStrip(st,PL.idx,c)}</div>`}
  else{const x=s.x,e=x.e,p=x.p;const [lo,hi]=range(e,p);const se=setEntry(x.key);const logged=se.reps[s.i]!=null;const val=logged?se.reps[s.i]:(se.pend[s.i]!=null?se.pend[s.i]:suggest(x,s.i));const l=lastOf(e.id);
    const kg=se.kg||S.load[e.id]||(usesKb(e)?((prof().kbs||[])[Math.floor((prof().kbs||[]).length/2)]||8):null);
    const breathe=hasCond('bp')||hasCond('heart')?`<p class="small caution">${ic('heart')} ${tr(['Breathe out on the effort. Never hold your breath.','هنگام فشار آوردن نفس را بیرون بدهید. هرگز نفس را حبس نکنید.'])}</p>`:'';
    /* 4.3: one thing on the screen: the figure, the name, the set and its repetitions, and one main button.
       Everything else is one tap away behind three tabs that are labelled with a word. */
    const isHold=e.unit==='s';const tab=PL.tab;const H=hist(e.id);
    const tabBtn=(k,icn,lab)=>`<button role="tab" id="pt-${k}" data-act="ptab" data-v="${k}" aria-selected="${tab===k}" aria-controls="pp-${k}">${ic(icn)}<span>${tr(lab)}</span></button>`;
    const pane=(k,inner)=>`<div class="ppanel" id="pp-${k}" role="tabpanel" aria-labelledby="pt-${k}"${tab===k?'':' hidden'}>${inner}</div>`;
    body=`<div class="pmain exscreen" aria-live="polite">${figPair(e.id,LI())}<div class="pname">${esc(e.n)}</div>
     <div class="row setrow" style="justify-content:center"><span class="tag gold">${tr(['Set','ست'])} ${s.i+1} ${tr(['of','از'])} ${p.s}</span>${vidBtn(e,'vidchip',['Video','ویدیو'])}</div>
     ${pips(p.s,i=>se.reps[i]!=null||!!se.skip[i],s.i)}
     <div class="target">${lo}–${hi}</div><div class="muted" style="font-weight:800">${unitLabel(e)}${p.rir==='crisp'?' · '+tr(['fast and crisp','سریع و دقیق']):'<span class="adv"> · '+tr([`stop with ${p.rir} reps in the tank`,`وقتی هنوز ${p.rir} تکرار دیگر می‌توانید، دست نگه دارید`])+'</span>'}</div>
     ${breathe}
     ${isHold?`<div class="giant go" id="holdnum" style="font-size:min(24vw,26vh)">${fmt(PL.holdOn?PL.hold:val)}</div><button class="btn huge ${PL.holdOn?'':'primary'}" data-act="hold" data-v="${val}">${ic(PL.holdOn?'pause':'timer')} ${tr(PL.holdOn?['Stop the hold','توقف']:[`Start a ${val}-second hold`,`شروع: ${val} ثانیه نگه دارید`])}</button>`:''}
     <div class="stepper"><button data-act="pdec" aria-label="${tr(['Less','کمتر'])}">−</button><output aria-live="polite">${val}</output><button data-act="pinc" aria-label="${tr(['More','بیشتر'])}">+</button></div>
     <button class="btn huge donebtn ${logged?'good':isHold?'':'primary'}" data-act="pdone">${ic('check')} ${logged?tr(['Done ✓ (tap to change)','انجام شد ✓ (برای تغییر بزنید)']):tr(['Done','انجام شد'])}</button>
     <div class="ptabs" role="tablist" aria-label="${tr(['More about this exercise','بیشتر درباره این حرکت'])}">${tabBtn('how','coach',['How','روش'])}${tabBtn('adjust','swap',['Adjust','تنظیم'])}${tabBtn('hist','chart',['History','سابقه'])}</div>
     ${pane('how',`<button class="btn wide coachbtn" data-act="coach" data-id="${e.id}" data-k="${x.key}">${ic('coach')} ${tr(['Coach: show me how','مربی: نشانم بده چطور'])}</button>
      <div class="cues"><b>${tr(['How to do it','روش انجام'])}</b><ul>${e.cues.map(cu=>`<li>${esc(cu)}</li>`).join('')}</ul></div>
      <div class="ptools two"><button data-act="ptip">${ic('speaker')}${tr(['Hear tips','شنیدن نکات'])}</button><span class="small vidlink">${link(tr(['Watch a video','دیدن ویدیو']),demo(e))}</span></div>`)}
     ${pane('adjust',`${e.lv||e.swapped?`<div class="row" style="justify-content:center">${e.lv?`<span class="tag">${tr(['Level','سطح'])} ${e.lv}/${e.max}</span>`:''}${e.swapped?`<span class="tag">${tr(['swapped','عوض شده'])}</span>`:''}</div>`:''}
      ${usesKb(e)?`<div class="chips" style="justify-content:center">${(prof().kbs||[]).map(k=>`<button class="chip" data-act="kg" data-k="${x.key}" data-id="${e.id}" data-v="${k}" aria-pressed="${kg===k}">${k} ${tr(['kg','کیلو'])}</button>`).join('')}</div>`:''}
      <div class="ptools">
      <button data-act="easier" ${e.prev?'':'disabled'}>${ic('down')}${tr(['Easier','آسان‌تر'])}</button>
      <button data-act="harder" ${e.next?'':'disabled'}>${ic('up')}${tr(['Harder','سخت‌تر'])}</button>
      <button data-act="swap" data-k="${x.key}">${ic('swap')}${tr(['Swap','عوض کردن'])}</button>
      <button data-act="pmore" data-k="${x.key}">${ic('more')}${tr(['More','بیشتر'])}</button></div>`)}
     ${pane('hist',l?`<span class="small muted lasttime">${tr(['Last time','دفعه قبل'])}: ${l.reps.join(sep())}${l.kg?' · '+l.kg+' '+tr(['kg','کیلو']):''}</span>
      <ul class="facts" id="exhist">${H.slice(-5).reverse().map(h=>`<li><span class="wrapok">${dualHtml(h.d,{year:false})}</span><b>${h.reps.join(sep())}${h.kg?' · '+h.kg+' '+tr(['kg','کیلو']):''}</b></li>`).join('')}</ul>`:`<p class="small muted" id="nohist">${tr(['Nothing yet. Your sets appear here after the first session with this exercise.','هنوز چیزی نیست. ست‌های شما پس از اولین جلسه با این حرکت اینجا می‌آید.'])}</p>`)}
     </div>`}
  el.innerHTML=`<div class="phead">${top}<div class="vswbar">${vsw('now')}</div></div><div class="layer-in">${body}</div>`;digitize(el);top0(PL.idx+(inRest()?'r':'s'));const e2=$('elapsed');if(e2&&c.t0)e2.textContent=nf(fmt(Math.round((Date.now()-c.t0)/1000)))}

/* ============ finishing ============ */
function finishWorkout(){
  const c=cur();const pl=plan();const d=today();const prs=[];let sets=0,sw=0,bal=false;
  pl.secs.forEach(s=>(s.ex||[]).forEach(x=>{const st=c.sets[x.key];if(!st)return;const reps=(st.reps||[]).filter(v=>v!=null&&v>0).map(Number);if(!reps.length)return;
    sets+=reps.length;if(x.pat==='balance')bal=true;const kg=usesKb(x.e)?(st.kg||S.load[x.e.id]||null):null;
    const h=hist(x.e.id);const prevBest=Math.max(0,...h.filter(e=>(e.kg||0)>=(kg||0)).map(e=>Math.max(...e.reps)));const prevKg=Math.max(0,...h.map(e=>e.kg||0));const top=Math.max(...reps);
    if(h.length&&top>prevBest)prs.push([`${x.e.en}: ${top}${kg?' @ '+kg+' kg':''}`,`${x.e.fa}: ${top}${kg?' با '+kg+' کیلو':''}`]);
    if(kg&&h.length&&kg>prevKg)prs.push([`${x.e.en}: first time at ${kg} kg`,`${x.e.fa}: اولین بار با ${kg} کیلو`]);
    const rs=(st.rest||[]).filter(v=>v>0);const he={d,reps,kg,eff:st.eff||'solid'};if(rs.length)he.rest=Math.round(rs.reduce((a,b)=>a+b,0)/rs.length);h.push(he);S.hist[x.e.id]=h.slice(-12);if(kg)S.load[x.e.id]=kg;if(/^swing/.test(x.e.id))sw+=reps.reduce((a,b)=>a+b,0)}));
  const fin=pl.secs.find(s=>s.fin);if(fin&&c.secDone.fin&&fin.fin.sw&&has('kb'))sw+=fin.fin.sw;
  if(!sets&&!Object.keys(c.secDone).length){toast(tr(['Tick at least one set before finishing.','پیش از پایان، دست‌کم یک ست را تیک بزنید.']));return}
  const dur=c.t0?Math.max(3,Math.round((Date.now()-c.t0)/60000)):(prof().mins||30);const xp0=xp();const r0=rank().name;
  const before=BADGES.filter(badgeOn).map(b=>b[0]);
  /* 4.3: extras done while resting go into the session's record (x); the cooldown that was shown is remembered, so the next ones differ */
  const xs=sumExtras(c.extras);const le={d,n:pl.T.n,i:S.n,sets,dur:Math.min(dur,180),light:c.light,bal};if(xs.length){le.x=xs;xs.forEach(x=>{S.xcount[x.id]=(S.xcount[x.id]||0)+1})}
  if(Array.isArray(c.cool)&&c.cool.length)S.coolLast=[c.cool.slice()].concat(S.coolLast||[]).slice(0,2);
  S.log.push(le);S.swings+=sw;prs.forEach(t=>S.prs.push({d,t}));if(bal)S.balN=(S.balN||0)+1;
  S.n++;S.cur=null;const got=checkMilestones();save();
  const after=BADGES.filter(b=>badgeOn(b)&&!before.includes(b[0]));const R=rank();const nx=prog();
  const line=coachLine('done');if(S.voice.on)speak(line);
  PL.end=`<div class="layer-in" style="text-align:center"><div class="pmain" id="finish"><span class="trophyring pop">${ic('trophy')}</span><h1>${tr(['Workout complete!','تمرین تمام شد!'])}</h1><p style="font-size:1.15rem">${line}</p>
   <div class="statrow" style="width:100%"><div class="stat"><b>${sets}</b><span>${tr(['sets','ست'])}</span></div><div class="stat"><b>${dur}</b><span>${tr(['minutes','دقیقه'])}</span></div><div class="stat"><b dir="ltr">+${xp()-xp0}</b><span>${tr(['points','امتیاز'])}</span></div></div>
   ${R.name!==r0?`<div class="note"><b>${ic('sparkle')} ${tr(['New level:','سطح جدید:'])} ${esc(R.name)}</b></div>`:''}
   ${got.map(m=>`<div class="note"><b>${ic('mountain')} ${tr(['Target reached:','به هدف رسیدید:'])} ${esc(msTitle(m))}</b></div>`).join('')}
   ${finishStreak()}
   ${xs.length?`<div class="card" id="finextras" style="width:100%;text-align:start"><b>${ic('bolt')} ${tr(['Extras while resting','حرکت‌های زمان استراحت'])}</b><ul style="margin:0;padding-inline-start:1.2em">${xs.map(x=>`<li>${esc(extraText(x))}</li>`).join('')}</ul></div>`:''}
   ${prs.length?`<div class="card" style="width:100%;text-align:start"><b>${ic('trophy')} ${tr(['Personal records','رکوردهای شخصی'])}</b><ul style="margin:0;padding-inline-start:1.2em">${prs.map(p=>`<li>${esc(tr(p))}</li>`).join('')}</ul></div>`:''}
   ${after.length?`<div class="card" style="width:100%"><b>${tr(['New badge','نشان جدید'])}</b><div class="row" style="justify-content:center">${after.map(b=>`<span class="tag gold">${ic(b[1])} ${esc(tr(b[2]))}</span>`).join('')}</div></div>`:''}
   <p class="small muted">${tr(['Next','بعدی'])}: ${esc(tr(nx.tpl.n))}${nx.deload?' · '+tr(['lighter week','هفته سبک']):''}. ${tr(['Recovery: protein within a few hours, a walk later, and good sleep tonight.','برای بازیابی بدن: تا چند ساعت دیگر پروتئین بخورید، بعداً کمی پیاده‌روی کنید و امشب خوب بخوابید.'])}</p>
   <button class="btn huge primary" data-act="pclose">${tr(['Done','تمام'])}</button>
   <button class="btn" data-act="sharewin">${ic('share')} ${tr(['Share my win','فرستادن موفقیت'])}</button></div></div>`;
  PL.rest=0;PL.resting=false;PL.restOver=false;PL.restT0=0;PL.holdOn=false;PL.timerOn=false;renderPlayer();confetti()}

/* ============ bottom sheets ============ */
function sheet(html){const b=$('sheetbg');b.innerHTML=`<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}<button class="btn wide" data-act="sheetclose">${tr(['Close','بستن'])}</button></div>`;b.hidden=false;digitize(b)}
function closeSheet(){$('sheetbg').hidden=true;$('sheetbg').innerHTML='';if(SHEET_TEST){clearInterval(SHEET_TEST.t);SHEET_TEST=null}}
function swapSheet(key){const x=findX(key);if(!x)return;const p=x.pat;const L=safeIds(p);const curId=x.e.id;const pos=L.indexOf(curId);const X=excluded();
  const easier=pos>0?L.slice(Math.max(0,pos-2),pos).reverse():[];const harder=pos>=0?L.slice(pos+1,pos+3):[];
  const pool=[...new Set([...(FULL[p]||[]),...(ALT[p]||[]),...(p==='pull_v'?NOBAR:[])])].filter(id=>has(EXD[id][0])&&!X.has(id)&&id!==curId&&!easier.includes(id)&&!harder.includes(id));
  const row=id=>{const e=exOf(id);return `<button class="alt" data-act="doswap" data-k="${key}" data-id="${id}">${figThumb(id)}<span class="grow"><b>${esc(e.n)}</b><br><span class="tag">${esc(tr(EQL[e.eq]))}</span></span>${ic('fwd')}</button>`};
  sheet(`<h2>${ic('swap')} ${tr(['Swap','عوض کردن'])}: ${esc(x.e.n)}</h2><p class="small muted">${tr(['Choose an option for today. It only uses equipment you have.','یک گزینه برای امروز انتخاب کنید. فقط از وسایلی که دارید استفاده می‌کند.'])}</p>
   ${x.e.swapped?`<button class="alt cur" data-act="doswap" data-k="${key}" data-id="">${ic('back')}<span class="grow"><b>${tr(['Back to the planned exercise','برگشت به حرکت برنامه'])}</b></span></button>`:''}
   ${easier.length?`<h3>${ic('down')} ${tr(['Easier','آسان‌تر'])}</h3>${easier.map(row).join('')}`:''}
   ${harder.length?`<h3>${ic('up')} ${tr(['Harder','سخت‌تر'])}</h3>${harder.map(row).join('')}`:''}
   ${pool.length?`<h3>${ic('swap')} ${tr(['Something different, same muscles','حرکتی دیگر برای همان عضلات'])}</h3>${pool.map(row).join('')}`:''}`)}
function moreSheet(key){const x=findX(key);if(!x)return;const c=cur();const adj=c.adj[key]||{};
  sheet(`<h2>${esc(x.e.n)}</h2>
   <div class="spread"><b>${tr(['Sets today','ست‌های امروز'])}: ${x.p.s}</b><div class="row"><button class="btn sm" data-act="adj" data-k="${key}" data-f="ds" data-v="-1">−</button><button class="btn sm" data-act="adj" data-k="${key}" data-f="ds" data-v="1">+</button></div></div>
   <div class="spread"><b>${tr(['Rest between sets','استراحت بین ست‌ها'])}: ${x.p.rest} ${tr(['s','ثانیه'])}</b><div class="row"><button class="btn sm" data-act="adj" data-k="${key}" data-f="dr" data-v="-15">−15</button><button class="btn sm" data-act="adj" data-k="${key}" data-f="dr" data-v="15">+15</button></div></div>
   <div class="warn"><b>${ic('hurt')} ${tr(['Does it hurt?','درد دارد؟'])}</b><p class="small">${tr(['Stop if you feel sharp or joint pain. Try an easier version or swap it. If pain continues, see a professional.','اگر درد تیز یا درد مفصل حس کردید متوقف شوید. نسخه آسان‌تر را امتحان کنید یا آن را عوض کنید. اگر درد ادامه داشت به متخصص مراجعه کنید.'])}</p><div class="row"><button class="btn sm" data-act="easier">${ic('down')} ${tr(['Easier version','نسخه آسان‌تر'])}</button><button class="btn sm" data-act="swap" data-k="${key}">${ic('swap')} ${tr(['Swap','عوض کردن'])}</button></div></div>
   <button class="btn wide" data-act="skipex" data-k="${key}">${ic('next')} ${tr(['Skip this exercise today','امروز از این حرکت بگذر'])}</button>`)}
function soreSheet(){const m=cur().mod;const s=m.sore||[];sheet(`<h2>${ic('hurt')} ${tr(['What hurts today?','امروز کجا درد می‌کند؟'])}</h2><p class="small muted">${tr(['Moves that load these areas are left out today only.','حرکاتی که به این نواحی فشار می‌آورند فقط برای امروز حذف می‌شوند.'])}</p><div class="opts">${AREAS.map(a=>`<button class="opt" data-act="soreset" data-v="${a[0]}" aria-pressed="${s.includes(a[0])}"><b>${tr(a[1])}</b></button>`).join('')}</div><p class="small">${tr(['Sudden, severe or chest pain: stop and get medical help.','درد ناگهانی، شدید یا درد قفسه سینه: متوقف شوید و کمک پزشکی بگیرید.'])}</p>`)}
let ACT_PICK={type:'walk',min:30};
function activitySheet(){sheet(`<h2>${ic('walk')} ${tr(['Log an activity','ثبت فعالیت'])}</h2><b>${tr(['What did you do?','چه کاری کردید؟'])}</b><div class="chips">${ACTS.map(a=>`<button class="chip" data-act="actt" data-v="${a[0]}" aria-pressed="${ACT_PICK.type===a[0]}">${tr(a[1])}</button>`).join('')}<button class="chip" data-act="actt" data-v="balance" aria-pressed="${ACT_PICK.type==='balance'}">${tr(['Balance practice','تمرین تعادل'])}</button></div>
  <b>${tr(['For how long?','چه مدت؟'])}</b><div class="chips">${[10,15,20,30,45,60,90].map(n=>`<button class="chip" data-act="actm" data-v="${n}" aria-pressed="${ACT_PICK.min===n}">${n} ${tr(['min','دقیقه'])}</button>`).join('')}</div>
  <button class="btn huge primary" data-act="actsave">${ic('check')} ${tr(['Save','ثبت'])}</button>`)}
let SHEET_TEST=null;
function testSheet(k){const chair=k==='chair30';
  sheet(`<h2 class="row">${figThumb(chair?'chair_sq':'sl_stand')} ${tr(chair?['30-second chair test','آزمون ۳۰ ثانیه‌ای صندلی']:['One-leg stand test','آزمون ایستادن روی یک پا'])}</h2>
   <p>${tr(chair?['Sit in the middle of a sturdy chair against a wall, arms crossed. When the timer starts, stand up fully and sit down as many times as you can in 30 seconds. Count each full stand.','وسط یک صندلی محکم که به دیوار تکیه دارد بنشینید و دست‌ها را ضربدری بگذارید. با شروع زمان، تا جای ممکن در ۳۰ ثانیه کامل بلند شوید و بنشینید. هر بار بلند شدن کامل را بشمارید.']:['Stand next to a wall or worktop. Lift one foot. Tap Stop when you need to put it down or touch the support. The test stops at 60 seconds.','کنار دیوار یا میز بایستید. یک پا را بلند کنید. وقتی مجبور شدید پا را زمین بگذارید یا تکیه کنید «توقف» را بزنید. آزمون در ۶۰ ثانیه تمام می‌شود.'])}</p>
   <div class="giant go" id="testnum" style="text-align:center;font-size:min(30vw,30vh)">${chair?'30':'0'}</div>
   <button class="btn huge primary" id="testbtn" data-act="teststart" data-k="${k}">${ic('play')} ${tr(['Start','شروع'])}</button>
   <div id="testres" hidden><label for="testval">${tr(chair?['How many full stands?','چند بار کامل بلند شدید؟']:['Seconds held','چند ثانیه نگه داشتید؟'])}</label><input type="number" id="testval" inputmode="numeric"><button class="btn huge good" data-act="testsave" data-k="${k}" style="margin-top:10px">${ic('check')} ${tr(['Save result','ثبت نتیجه'])}</button></div>`)}
function backupCode(){const meta=D.profiles.find(p=>p.id===S.id)||{};return 'IY3.'+btoa(unescape(encodeURIComponent(JSON.stringify({k:'iron-years',v:3,meta:{name:meta.name,color:meta.color},state:S}))))}
function backupSheet(){const code=backupCode();sheet(`<h2>${ic('download')} ${tr(['Your backup','پشتیبان شما'])}</h2><p class="small">${tr(['Keep this somewhere safe, for example email it to yourself. To restore, open the app on any phone and choose “Restore from a backup”.','این را جای امنی نگه دارید، مثلاً برای خودتان ایمیل کنید. برای بازگردانی، برنامه را روی هر گوشی باز کنید و «بازگردانی از پشتیبان» را بزنید.'])}</p>
  <textarea readonly id="bkcode" data-raw style="direction:ltr;font-size:13px">${esc(code)}</textarea>
  <div class="row"><button class="btn primary" data-act="bkshare">${ic('share')} ${tr(['Share or save','اشتراک یا ذخیره'])}</button><button class="btn" data-act="bkcopy">${ic('copy')} ${tr(['Copy','کپی'])}</button><button class="btn" data-act="bkfile">${ic('download')} ${tr(['Download file','دانلود فایل'])}</button></div>`)}
function restoreSheet(){sheet(`<h2>${ic('upload')} ${tr(['Restore from a backup','بازگردانی از پشتیبان'])}</h2><p class="small">${tr(['Paste your backup code, or choose a backup file.','کد پشتیبان را بچسبانید یا فایل پشتیبان را انتخاب کنید.'])}</p>
  <textarea id="rscode" data-raw style="direction:ltr;font-size:13px" placeholder="IY3."></textarea><input type="file" id="rsfile" accept=".txt,.json,text/plain,application/json">
  <button class="btn huge primary" data-act="rsgo">${ic('upload')} ${tr(['Restore','بازگردانی'])}</button><p class="small muted" id="rsmsg"></p>`)}
function parseBackup(code){code=String(code||'').trim();if(!code.startsWith('IY3.'))throw new Error('bad');const o=JSON.parse(decodeURIComponent(escape(atob(code.slice(4)))));if(o.k!=='iron-years'||!o.state||!o.state.id)throw new Error('bad');return o}
function restoreFrom(code){try{const o=parseBackup(code);const id=o.state.id;const st=norm(o.state,id);writeLS(pkey(id),st);let m=D.profiles.find(p=>p.id===id);if(!m){m={id};D.profiles.push(m)}m.name=(st.profile||{}).name||o.meta.name||'';m.color=st.color;m.lang=st.lang;saveDevice();closeSheet();openProfile(id);toast(tr(['Restored. Welcome back!','بازگردانی شد. خوش برگشتید!']));return true}catch(e){const el=$('rsmsg');if(el)el.textContent=tr(['That code does not look right. Check you copied all of it.','این کد درست به نظر نمی‌رسد. مطمئن شوید همه آن را کپی کرده‌اید.']);return false}}

/* ============ people: picker, PIN ============ */
let PIN={id:null,buf:'',mode:'enter',first:''};
const hashPin=(pin,id)=>{let h=5381;const s=pin+'|'+id;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36)};
function clearScreens(){closeCoach();closePreview();$('vsw').hidden=true;$('vsw').innerHTML='';$('top').innerHTML='';$('app').innerHTML='';const t=$('toast');if(t)t.hidden=true;closeSheet()}
function showPicker(){S=null;closePlayerSilent();clearScreens();const el=$('picker');applyUIDevice();el.hidden=false;
  el.innerHTML=`<div class="layer-in"><div class="spread"><h1>${tr(["Who's training today?",'امروز چه کسی تمرین می‌کند؟'])}</h1><div class="seg"><button data-act="dlang" data-v="fa" aria-pressed="${curLang()==='fa'}" data-l>فارسی</button><button data-act="dlang" data-v="en" aria-pressed="${curLang()==='en'}" data-l>English</button></div></div>
   <div class="people">${D.profiles.map(p=>`<button class="person" data-act="pick" data-id="${p.id}">${avatar(p.name,p.color,'lg')}<span data-raw>${esc(p.name||'?')}</span>${p.pin?ic('lock'):''}</button>`).join('')}<button class="person add" data-act="newperson">${ic('plus','')}<span>${tr(['Add a person','افزودن فرد'])}</span></button></div>
   <p class="small muted">${tr(['Each person has their own private plan and progress on this device.','هر فرد برنامه و پیشرفت خصوصی خودش را روی این دستگاه دارد.'])}</p>
   <button class="btn" data-act="restore">${ic('upload')} ${tr(['Restore from a backup','بازگردانی از پشتیبان'])}</button></div>`;digitize(el)}
function applyUIDevice(){const h=document.documentElement;const f=curLang()==='fa';h.lang=f?'fa':'en';h.dir=f?'rtl':'ltr';document.title=tr(['Iron Years','سال‌های آهنین'])}
function closePlayerSilent(){PL.open=false;PL.vis=false;PL.rest=0;PL.resting=false;PL.restOver=false;PL.restT0=0;PL.holdOn=false;PL.timerOn=false;$('player').hidden=true;leaveNow()}
function pinPad(id,mode){PIN={id,buf:'',mode,first:''};renderPin()}
function renderPin(){const el=$('pinlayer');el.hidden=false;const m=D.profiles.find(p=>p.id===PIN.id)||{};
  const title=PIN.mode==='enter'?tr(['Enter your PIN','رمز خود را وارد کنید']):PIN.mode==='set1'?tr(['Choose a 4-digit PIN','یک رمز چهاررقمی انتخاب کنید']):tr(['Type it again','دوباره وارد کنید']);
  el.innerHTML=`<div class="layer-in" style="align-items:center;text-align:center">${avatar(m.name,m.color,'lg')}<h1>${title}</h1><div class="pindots">${[0,1,2,3].map(i=>`<i class="${i<PIN.buf.length?'on':''}"></i>`).join('')}</div><p class="small pinmsg" id="pinmsg"></p>
   <div class="pinpad">${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-act="pin" data-v="${n}">${n}</button>`).join('')}<button class="pinword" data-act="pincancel">${ic('close')}<span>${tr(['Cancel','لغو'])}</span></button><button data-act="pin" data-v="0">0</button><button class="pinword" data-act="pinback">${ic('back','flip')}<span>${tr(['Delete','پاک کردن'])}</span></button></div></div>`;digitize(el)}
function pinPress(v){if(PIN.buf.length>=4)return;PIN.buf+=v;renderPin();if(PIN.buf.length<4)return;const m=D.profiles.find(p=>p.id===PIN.id);
  (()=>{if(PIN.mode==='enter'){if(m&&m.pin===hashPin(PIN.buf,PIN.id)){$('pinlayer').hidden=true;openProfile(PIN.id,true)}else{PIN.buf='';renderPin();const e=$('pinmsg');if(e){e.innerHTML=ic('info')+' '+tr(['That PIN is not right. Try again.','رمز درست نیست. دوباره امتحان کنید.']);digitize(e)}}}
   else if(PIN.mode==='set1'){PIN.first=PIN.buf;PIN.buf='';PIN.mode='set2';renderPin()}
   else{if(PIN.buf===PIN.first){m.pin=hashPin(PIN.buf,PIN.id);saveDevice();$('pinlayer').hidden=true;toast(tr(['PIN saved','رمز ذخیره شد']));render()}else{PIN.buf='';PIN.mode='set1';renderPin();const e=$('pinmsg');if(e){e.innerHTML=ic('info')+' '+tr(['The PINs did not match. Start again.','رمزها یکی نبودند. از نو شروع کنید.']);digitize(e)}}}})()}
function openProfile(id,unlocked){const m=D.profiles.find(p=>p.id===id);if(!m)return showPicker();if(m.pin&&!unlocked)return pinPad(id,'enter');
  S=norm(readLS(pkey(id)),id);D.last=id;D.lang=S.lang;saveDevice();$('picker').hidden=true;$('pinlayer').hidden=true;view=hashView();applyUI();
  if(!S.profile){openOB(false);return}render()}
function newPerson(){S=null;clearScreens();const id=uid();OB=null;S=norm(null,id);S.lang=D.lang||defLang();openOB(false,true)}

/* ============ onboarding ============ */
const STEP_ALL=['lang','name','age','health','conds','body','exp','kit','goal','ms','time','coach','look','ready'];
function obSteps(){return STEP_ALL.filter(s=>s!=='conds'||Object.values(OB.profile.health.q).some(Boolean))}
/* 4.1: setup is shown in four chapters with one progress bar. The health step has one page per question (OB.hq). */
const OBCH={name:0,age:0,health:1,conds:1,body:1,exp:2,kit:2,goal:2,ms:2,time:2,coach:3,look:3,ready:3};
const OBCHN=[['About you','درباره شما'],['Your health','سلامت شما'],['Your training','تمرین شما'],['Your coach','مربی شما']];
const OBIC={name:'user',age:'cal',health:'heart',conds:'shield',body:'hurt',exp:'chart',kit:'kb',goal:'target',ms:'mountain',time:'clock',coach:'coach',look:'sun',ready:'sparkle'};
function obPages(){const out=[];obSteps().slice(1).forEach(k=>{if(k==='health')HQ.forEach((q,i)=>out.push(k+':'+i));else out.push(k)});return out}
function obPageId(){const st=obSteps()[OB.step];return st==='health'?'health:'+OB.hq:st}
/* Runs fn as if the answers being entered were already saved. A brand-new person gets the ladder levels their experience will give them. */
function withOB(o,fn){const keep=S.profile,kl=S.lv;S.profile=o.profile;if(!keep&&S.n===0){const a=(AGES.find(x=>x[0]===o.profile.age)||[0,0,40])[2];const f=a>=70?0:({new:0,some:.2,exp:.4,vet:.5}[o.profile.exp]||0);S.lv={};Object.keys(PN).forEach(k=>{const n=safeIds(k).length;S.lv[k]=Math.max(1,Math.min(n,1+Math.floor((n-1)*f)))})}
  try{return fn()}finally{S.profile=keep;S.lv=kl}}
function obPickTarget(id){const P=OB.profile;const m=msById(id);if(!m||P.ms.includes(id))return;P.ms.push(id);if(msNum(m)){if(!P.msT||typeof P.msT!=='object')P.msT={};if(typeof P.msT[id]!=='number')P.msT[id]=withOB(OB,()=>msDefault(m))}}
function openOB(edit,isNew,stepName){const p=S.profile?JSON.parse(JSON.stringify(S.profile)):null;
  OB={edit:!!edit,isNew:!!isNew,hq:0,msTab:'you',page:null,lang:S.lang||D.lang||defLang(),color:S.color,ui:Object.assign({},UIDEF,S.ui),voice:Object.assign({},VOICEDEF,S.voice),uiTouched:!!p,
    profile:Object.assign({name:'',age:null,exp:null,goal:null,goals:[],msT:{},ms:[],days:3,mins:45,eq:{band:false,kb:false,trx:false,bar:false},kbs:[8,12],lim:[],coach:null,health:{q:{},cond:[],other:'',cleared:false}},p||{})};
  OB.profile.health=Object.assign({q:{},cond:[],other:'',cleared:false},OB.profile.health||{});OB.profile.eq=Object.assign({band:false,kb:false,trx:false,bar:false},OB.profile.eq||{});
  if(!Array.isArray(OB.profile.ms))OB.profile.ms=[];if(!OB.profile.msT||typeof OB.profile.msT!=='object')OB.profile.msT={};syncGoals(OB.profile);
  obOpen=true;const st=obSteps();OB.step=stepName?Math.max(0,st.indexOf(stepName)):edit?1:0;renderOB()}
function obGo(n){const st=obSteps();const from=OB.step;OB.step=Math.max(0,Math.min(st.length-1,n));
  if(st[OB.step]==='health'&&OB.step!==from)OB.hq=OB.step<from?HQ.length-1:0;
  if(st[OB.step]==='look'&&!OB.uiTouched){const a=(AGES.find(x=>x[0]===OB.profile.age)||[0,0,40])[2];if(a>=50){OB.ui.size='l';OB.ui.tap='big';OB.ui.gym=true}if(a>=70)OB.ui.size='xl';if(a<40){OB.ui.size='m';OB.ui.tap='std'}}
  if(st[OB.step]==='ms'){OB.msTab='you';if(!OB.profile.ms.length){const av=withOB(OB,()=>msSuggest());if(av[0])obPickTarget(av[0][0])}}
  renderOB()}
function msAvailFor(o){return withOB(o,()=>msAvailable(true))}
function obCan(){const st=obSteps()[OB.step],p=OB.profile;
  if(st==='age')return !!p.age;if(st==='health')return p.health.q[HQ[OB.hq][0]]!==undefined;if(st==='exp')return !!p.exp;if(st==='goal')return goalsOf(p).length>0;if(st==='coach')return !!p.coach;if(st==='ms')return p.ms.length>0;return true}
function obOpt(field,opts,multi){const p=OB.profile;return `<div class="opts${field==='age'?' two':''}">${opts.map(o=>{const on=multi?(p[field]||[]).includes(o[0]):p[field]===o[0];return `<button class="opt${typeof o[3]==='string'?' hasic':''}" data-act="obpick" data-f="${field}" data-v="${o[0]}" data-m="${multi?1:0}" aria-pressed="${on}">${typeof o[3]==='string'?ic(o[3]):''}<b>${tr(o[1])}</b>${Array.isArray(o[2])?`<span>${tr(o[2])}</span>`:''}</button>`}).join('')}</div>`}
const KBMARK=`<svg class="kbmark" viewBox="0 0 120 128" aria-hidden="true"><ellipse cx="60" cy="122" rx="38" ry="5" fill="var(--line)"/><path d="M32 66V42a28 22 0 0 1 56 0v24" fill="none" stroke="var(--accent)" stroke-width="12" stroke-linecap="round"/><path d="M22 84a38 38 0 1 1 76 0q0 22-15 34H37Q22 106 22 84z" fill="var(--accent)"/><path d="M34 74a28 28 0 0 1 20-20" fill="none" stroke="var(--fig-line)" stroke-opacity=".35" stroke-width="7" stroke-linecap="round"/></svg>`;
function obWhatWeDo(){const p=OB.profile;const h=p.health;const lv=healthLevel(h);const out=[];
  if(lv==='clearance')out.push(tr(['Please see your doctor before training harder. Until they clear you, sessions stay gentle.','لطفاً پیش از ورزش سخت‌تر به پزشک مراجعه کنید. تا اجازه پزشک، جلسه‌ها ملایم می‌مانند.']));
  if(h.cond.includes('bp')||h.cond.includes('heart')||h.q.heart)out.push(tr(['Blood-pressure friendly wall sits, no breath-holding, no all-out efforts.','نشستن با تکیه به دیوار برای فشار خون، بدون حبس نفس و بدون تلاش تا آخرین توان.']));
  if(h.cond.includes('osteo'))out.push(tr(['Strong, steady, straight: strength, balance and back-straightening, no deep rounded-back bending or jumps.','قوی، پایدار، صاف: قدرت، تعادل و صاف کردن کمر، بدون خم شدن زیاد با کمر گرد و بدون پرش.']));
  if(h.cond.includes('balance')||h.q.dizzy)out.push(tr(['Extra balance work, done next to a sturdy chair, and no jumping.','تمرین تعادل بیشتر کنار یک صندلی محکم و بدون پرش.']));
  if(h.cond.includes('diabetes'))out.push(tr(['Check your blood sugar before and after, and keep a sugary snack nearby.','قند خون را قبل و بعد بسنجید و یک خوراکی شیرین کنار دستتان باشد.']));
  if(h.cond.includes('lung'))out.push(tr(['Longer rests and steady breathing; keep your inhaler with you if you use one.','استراحت طولانی‌تر و تنفس منظم؛ اگر اسپری دارید همراهتان باشد.']));
  if(h.cond.includes('preg'))out.push(tr(['No lying flat for long, no jumps, and talk to your midwife or doctor.','بدون دراز کشیدن طولانی، بدون پرش، و با ماما یا پزشک خود صحبت کنید.']));
  if(['arthritis','backpain','shoulder','wrist'].some(c=>h.cond.includes(c)))out.push(tr(['Moves that load sore joints are left out, and easier versions come first.','حرکاتی که به مفاصل دردناک فشار می‌آورند حذف می‌شوند و نسخه‌های آسان‌تر اول می‌آیند.']));
  if(lv!=='ok')out.push(tr(['More reps kept in reserve, so every set stays comfortable.','در هر ست چند تکرار زودتر دست نگه می‌دارید تا فشار زیاد نشود.']));
  return out}
function renderOB(){const el=$('ob');if(!obOpen||!OB){el.hidden=true;el.innerHTML='';if(S)applyUI();else applyUIDevice();return}
  applyUI();el.hidden=false;const stl=obSteps();const st=stl[OB.step],p=OB.profile;let b='';
  if(st==='lang')b=`${KBMARK}<div class="langs"><button class="btn${OB.lang==='fa'?' primary':''}" data-act="oblang" data-v="fa" data-l>فارسی</button><button class="btn${OB.lang==='en'?' primary':''}" data-act="oblang" data-v="en" data-l>English</button></div><div style="text-align:center;display:grid;gap:8px"><h1>${tr(['Iron Years','سال‌های آهنین'])}</h1><p class="lead">${tr(['Your personal home-training coach. Answer a few quick questions and get a plan made for you.','مربی شخصی تمرین در خانه. به چند سؤال کوتاه پاسخ دهید و برنامه‌ای مخصوص خودتان بگیرید.'])}</p></div>${isIOS()&&!isStandalone()?`<div class="note"><b>${ic('phone')} ${tr(['Tip: add the app to your Home Screen first','نکته: اول برنامه را به صفحه اصلی اضافه کنید'])}</b>${iosSteps()}</div>`:''}${!isIOS()&&!isStandalone()&&deferredPrompt?`<button class="btn huge good" data-act="install">${ic('download')} ${tr(['Install the app on this phone','نصب برنامه روی این گوشی'])}</button>`:''}`;
  else if(st==='name')b=`<h1>${tr(['What should we call you?','چه صدایتان کنیم؟'])}</h1><p class="lead">${tr(['Your coach will greet you by name.','مربی شما را با این نام صدا می‌زند.'])}</p><input type="text" id="obname" maxlength="24" autocomplete="nickname" value="${esc(p.name)}" placeholder="${tr(['Your name','نام شما'])}"><b>${tr(['Pick a colour','یک رنگ انتخاب کنید'])}</b><div class="row">${AVCOL.map(c=>`<button class="av" style="background:${c};border:${c===OB.color?'3px solid var(--text)':'0'}" data-act="obcolor" data-v="${c}" aria-label="${tr(['Colour','رنگ'])}"></button>`).join('')}</div>`;
  else if(st==='age')b=`<h1>${tr(['How old are you?','چند سال دارید؟'])}</h1><p class="lead">${tr(['This sets the effort, the rest times and how much balance work you get.','شدت، زمان استراحت و مقدار تمرین تعادل بر این اساس تنظیم می‌شود.'])}</p>${obOpt('age',AGES)}`;
  else if(st==='health'){const q=HQ[OB.hq];const ans=p.health.q[q[0]];
    b=`<span class="tag gold obqn" id="obqn">${tr([`Question ${OB.hq+1} of ${HQ.length}`,`پرسش ${OB.hq+1} از ${HQ.length}`])}</span><h1 class="obq">${tr(q[1])}</h1>${q[2]?`<p class="lead">${tr(q[2])}</p>`:''}
     <div class="ynbig"><button class="btn huge${ans===true?' primary':''}" data-act="obhq" data-k="${q[0]}" data-v="1" aria-pressed="${ans===true}">${tr(['Yes','بله'])}</button><button class="btn huge${ans===false?' primary':''}" data-act="obhq" data-k="${q[0]}" data-v="0" aria-pressed="${ans===false}">${tr(['No','نه'])}</button></div>
     <p class="tiny muted">${tr(['Based on the PAR-Q+ readiness questions. This is not a medical assessment.','بر پایه پرسش‌های آمادگی فعالیت بدنی. این یک ارزیابی پزشکی نیست.'])}</p>`}
  else if(st==='conds'){const red=p.health.q.chest||p.health.q.super||p.health.q.dizzy||p.health.cond.includes('surgery');const what=obWhatWeDo();
    b=`<h1>${tr(['Tell us a little more','کمی بیشتر بگویید'])}</h1><p class="lead">${tr(['Tap anything that applies. We adjust the exercises for each one.','هر کدام را که درباره شماست بزنید. حرکات را برای هر کدام تنظیم می‌کنیم.'])}</p><div class="opts">${CONDS.map(c=>`<button class="opt" data-act="obcond" data-v="${c[0]}" aria-pressed="${p.health.cond.includes(c[0])}"><b>${tr(c[1])}</b></button>`).join('')}</div>
    <label for="obother">${tr(['Anything else? Write it in a few words.','چیز دیگری هست؟ در چند کلمه بنویسید.'])}</label><input type="text" id="obother" maxlength="80" value="${esc(p.health.other)}">
    ${red?`<div class="warn"><b>${ic('shield')} ${tr(['Has a doctor cleared you to exercise?','آیا پزشک اجازه ورزش داده است؟'])}</b><div class="seg"><button data-act="obclear" data-v="1" aria-pressed="${p.health.cleared===true}">${tr(['Yes','بله'])}</button><button data-act="obclear" data-v="0" aria-pressed="${p.health.cleared!==true}">${tr(['Not yet','هنوز نه'])}</button></div></div>`:''}
    ${what.length?`<div class="note"><b>${ic('shield')} ${tr(['What we will do','کاری که انجام می‌دهیم'])}</b><ul style="margin:0;padding-inline-start:1.2em">${what.map(w=>`<li class="small">${esc(w)}</li>`).join('')}</ul><span class="small">${tr(['Please also talk to your doctor or physiotherapist before you start.','لطفاً پیش از شروع با پزشک یا فیزیوتراپ خود هم صحبت کنید.'])}</span></div>`:''}`}
  else if(st==='body')b=`<h1>${tr(['Any joints to look after?','مفصلی هست که باید مراقبش بود؟'])}</h1><p class="lead">${tr(['Even small aches count. We leave out moves that load these areas.','دردهای کوچک هم حساب است. حرکاتی که به این نواحی فشار می‌آورند حذف می‌شوند.'])}</p>${obOpt('lim',AREAS,true)}<button class="opt" data-act="obnone" aria-pressed="${!p.lim.length}"><b>${tr(['None, I feel good','هیچ، حالم خوب است'])}</b></button>`;
  else if(st==='exp')b=`<h1>${tr(['How much strength training have you done?','چقدر تمرین قدرتی کرده‌اید؟'])}</h1><p class="lead">${tr(['This sets your starting step on each ladder. You can change it any time.','پله شروع شما در هر نردبان بر این اساس است. هر وقت خواستید می‌توانید تغییرش دهید.'])}</p>${obOpt('exp',EXPS)}`;
  else if(st==='goal'){const g=GOALS.slice();const a=(AGES.find(x=>x[0]===p.age)||[0,0,40])[2];if(a<55)g.push(g.shift());const G=goalsOf(p);
    b=`<h1>${tr(['What do you want from training?','از تمرین چه می‌خواهید؟'])}</h1><p class="lead">${tr([`Pick up to ${GOALMAX}. Your first pick leads the plan.`,`تا ${GOALMAX} مورد انتخاب کنید. اولین انتخاب، اولویت اصلی برنامه است.`])}</p>
     <div class="opts" id="obgoals">${g.map(o=>{const i=G.indexOf(o[0]);return `<button class="opt hasic goalopt" data-act="obgoal" data-v="${o[0]}" aria-pressed="${i>=0}">${ic(o[3])}<b>${tr(o[1])}</b><span>${tr(o[2])}</span>${i>=0?`<em class="ord">${i===0?tr(['Main','اصلی']):i+1}</em>`:''}</button>`}).join('')}</div>
     ${G.length?`<div class="note" id="obmix"><b>${ic('list')} ${tr(['What this adds to your plan','این انتخاب‌ها با برنامه شما چه می‌کنند'])}</b>${goalFx(p).map(x=>`<div class="mixrow"><span class="small"><b>${esc(x.name)}:</b> ${esc(x.fx)}</span>${x.main?'':`<button class="btn sm" data-act="obgoalmain" data-v="${x.k}">${ic('up')} ${tr(['Make main','اصلی شود'])}</button>`}</div>`).join('')}</div>`:''}`}
  else if(st==='ms'){const V=withOB(OB,()=>{const all=MILESTONES.map(m=>({m,v:msProg(m)})).filter(x=>x.v!==null);const picked=p.ms.map(msById).filter(Boolean);
      const list=OB.msTab==='you'?picked.concat(msSuggest().filter(m=>!p.ms.includes(m[0]))):all.filter(x=>x.m[4].th===OB.msTab&&(x.v<1||p.ms.includes(x.m[0]))).map(x=>x.m).sort((x,y)=>x[4].lv[0]-y[4].lv[0]);
      return list.map(m=>{const on=p.ms.includes(m[0]);const n=msNum(m);const num=n?(on?msTarget(m):msDefault(m)):null;const pc=Math.round(100*(msProg(m)||0));return{m,on,n,num,pc}})});
    const tabs=[['you',['For you','برای شما']]].concat(Object.keys(MS_TH).map(k=>[k,MS_TH[k]]));
    b=`<h1>${tr(['Pick your targets','هدف‌هایتان را انتخاب کنید'])}</h1><p class="lead">${tr([`Pick up to ${MSMAX}. You can change them at any time.`,`تا ${MSMAX} هدف انتخاب کنید. هر وقت خواستید می‌توانید عوضشان کنید.`])}</p>
     <div class="chips mstabs" id="mstabs" role="group" aria-label="${tr(['Groups of targets','گروه‌های هدف'])}">${tabs.map(x=>`<button class="chip" data-act="obmstab" data-v="${x[0]}" aria-pressed="${OB.msTab===x[0]}">${tr(x[1])}</button>`).join('')}</div>
     <div class="opts mslist" id="mslist">${V.map(x=>{const m=x.m;return `<div class="mscard${x.on?' on':''}"><button class="opt hasic" data-act="obms" data-v="${m[0]}" aria-pressed="${x.on}">${ic(MS_ICON[m[4].th])}<b>${esc(msTitleN(m,x.num))}</b><span>${x.n?tr(['You choose the number','عدد را خودتان تعیین می‌کنید']):tr(MS_LV[m[4].lv[0]])}${x.pc>0&&x.pc<100?' · '+tr([`${x.pc}% there`,`${x.pc}٪ راه را رفته‌اید`]):''}</span></button>${x.on&&x.n?`<div class="msnum"><span class="small">${tr(['Your number','عدد شما'])}</span><div class="stepper sm"><button data-act="obmsn" data-v="${m[0]}" data-d="-1" aria-label="${tr(['Less','کمتر'])}"${x.num<=x.n.min?' disabled':''}>−</button><output aria-live="polite">${x.num}</output><button data-act="obmsn" data-v="${m[0]}" data-d="1" aria-label="${tr(['More','بیشتر'])}"${x.num>=x.n.max?' disabled':''}>+</button></div></div>`:''}</div>`}).join('')||`<p class="small muted">${tr(['Nothing left in this group for now. Try another group.','فعلاً در این گروه چیزی نمانده است. گروه دیگری را ببینید.'])}</p>`}</div>
     <p class="small muted" id="mscount">${tr([`${p.ms.length} of ${MSMAX} chosen`,`${p.ms.length} از ${MSMAX} انتخاب شده`])}</p>`}
  else if(st==='time')b=`<h1>${tr(['How much time can you give it?','چقدر وقت می‌گذارید؟'])}</h1><p class="lead">${tr(['Be realistic: regular beats ambitious. Two sessions a week already meets the health guidelines.','واقع‌بین باشید: منظم بودن از بلندپروازی بهتر است. دو جلسه در هفته برای توصیه‌های سلامت کافی است.'])}</p><div class="card"><b>${tr(['Sessions a week','جلسه در هفته'])}</b>${daysUI(p.days)}</div><div class="card"><b>${tr(['Minutes a session','دقیقه در هر جلسه'])}</b>${minsUI(p.mins)}<span class="small muted">${tr(['Including warm-up and cool-down','با احتساب گرم کردن و سرد کردن'])}</span></div>`;
  else if(st==='kit')b=`<h1>${tr(['What equipment do you have?','چه وسایلی دارید؟'])}</h1><p class="lead">${tr(['Tap everything you have. A chair and a wall are enough to start.','هر چه در خانه دارید را بزنید. برای شروع فقط یک صندلی و یک دیوار کافی است.'])}</p>${kitUI(p)}`;
  else if(st==='coach')b=`<h1>${tr(['Pick your coach','مربی خود را انتخاب کنید'])}</h1><p class="lead">${tr(['Sets the tone of greetings and cheers.','لحن خوش‌آمد و تشویق‌ها را تعیین می‌کند.'])}</p><div class="opts">${Object.keys(COACHES).map(k=>{const c=COACHES[k];return `<button class="opt hasic" data-act="obpick" data-f="coach" data-v="${k}" data-m="0" aria-pressed="${p.coach===k}">${ic({calm:'leaf',cheer:'happy',tough:'flame',science:'chart'}[k]||'coach')}<b>${tr(c.n)}</b><span>${tr(c.d)}</span><em>${tr(['“','«'])}${esc(c.hi[LI()][0].replace('{0}',p.name||tr(['friend','دوست من'])))}${tr(['”','»'])}</em></button>`}).join('')}</div><div class="card">${voiceUI(OB.voice,OB.lang)}</div>`;
  else if(st==='look')b=`<h1>${tr(['Make it yours','به سلیقه خودتان'])}</h1><p class="lead">${tr(['Changes show straight away. You can change them later.','تغییرات همین الان دیده می‌شوند. بعداً هم قابل تغییرند.'])}</p>${lookUI(OB.ui)}<div class="card" style="text-align:center"><span class="eyebrow">${tr(['Preview','پیش‌نمایش'])}</span><div class="giant" style="font-size:min(26vw,22vh)">45</div><button class="btn huge primary" tabindex="-1">${ic('check')} ${tr(['Done','انجام شد'])}</button></div>`;
  else if(st==='ready'){syncGoals(p);const keep=S.profile;S.profile=p;const T=targets();const first=(TPL[p.days]||TPL[3])[0];const gn=goalNames(p);const tn=p.ms.map(msById).filter(Boolean).map(m=>msTitle(m,p));S.profile=keep;
    b=`<h1>${tr([`Your plan is ready${p.name?', ':''}`,`برنامه شما آماده است${p.name?'، ':''}`])}${p.name?`<span data-raw>${esc(p.name)}</span>`:''}</h1>
    <div class="card"><ul class="facts"><li><span>${tr(['Goals','اولویت‌ها'])}</span><b>${esc(gn.join(sep()))||'–'}</b></li>${tn.length?`<li><span>${tr(['Targets','هدف‌ها'])}</span><b>${esc(tn.join(sep()))}</b></li>`:''}<li><span>${tr(['Each week','هر هفته'])}</span><b>${tr([`${p.days} sessions × ${p.mins} min`,`${p.days} جلسه × ${p.mins} دقیقه`])}</b></li><li><span>${tr(['First session','اولین جلسه'])}</span><b>${tr(first.n)}</b></li><li><span>${tr(['Coach','مربی'])}</span><b>${tr((COACHES[p.coach]||COACHES.calm).n)}</b></li></ul></div>
    <div class="card"><h3>${ic('target')} ${tr(['Your weekly targets','اهداف هفتگی شما'])}</h3><ul class="facts">${T.map(t=>`<li style="justify-content:flex-start">${t[0]}<span style="color:var(--text)">${esc(t[1])}</span></li>`).join('')}</ul></div>
    ${healthLevel(p.health)==='clearance'?`<div class="warn small">${ic('shield')} ${tr(['Remember: see your doctor before training harder. Sessions stay gentle until you tell the app you are cleared.','یادتان باشد: پیش از ورزش سخت‌تر به پزشک مراجعه کنید. تا وقتی به برنامه نگویید اجازه گرفته‌اید، جلسه‌ها ملایم می‌مانند.'])}</div>`:''}`}
  const pages=obPages(),pid=obPageId(),pi=Math.max(0,pages.indexOf(pid)),pct=Math.round(100*(pi+1)/pages.length),same=OB.page===pid;OB.page=pid;const keepTop=same?el.scrollTop:0;
  el.innerHTML=`<div class="layer-in">${OB.step>0?`<div class="obprog" id="obprog"><div class="spread small"><b>${tr(OBCHN[OBCH[st]||0])}</b>${OB.edit||D.profiles.length?`<button class="btn sm ghost" data-act="obclose">${tr(['Close','بستن'])}</button>`:`<span class="muted">${tr([`${pct}% done`,`${pct}٪ انجام شد`])}</span>`}</div><div class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${tr(['Setup progress','پیشرفت تنظیمات'])}"><i style="width:${pct}%"></i></div></div><div class="obstep${same?'':' slide'}"><span class="obicon">${ic(OBIC[st]||'sparkle')}</span>${b}</div>`:b}
   ${OB.step>0?`<div class="obnav"><button class="btn" data-act="obback">${ic('back')} ${tr(['Back','قبلی'])}</button>${st==='ready'?`<button class="btn primary" data-act="obdone">${tr(OB.edit?['Save my plan','ذخیره برنامه']:['Start training','شروع تمرین'])} ${ic('fwd')}</button>`:`<button class="btn primary" data-act="obnext" ${obCan()?'':'disabled'}>${tr(['Next','بعدی'])} ${ic('fwd')}</button>`}</div>`:''}</div>`;
  digitize(el);el.scrollTop=keepTop;
  /* a new page is announced to screen readers by moving focus to its heading */
  if(!same&&OB.step>0){const h=el.querySelector('.obstep h1');if(h){h.tabIndex=-1;try{h.focus({preventScroll:true})}catch(e){}}}}
function finishOB(){const first=!S.profile;const p=OB.profile;syncGoals(p);const had=(S.profile&&S.profile.ms)||[];
  if(S.profile&&S.profile.days!==p.days){const w=Math.floor(S.n/S.profile.days);S.n=w*p.days;S.cur=null}
  S.lang=OB.lang;S.color=OB.color;S.ui=OB.ui;S.voice=OB.voice;S.profile=p;if(!p.kbs.length)p.kbs=[8];
  /* targets: remember when each one was picked ("finish N workouts" counts from there) and give that one its number */
  if(!Array.isArray(p.ms))p.ms=[];if(!p.msT||typeof p.msT!=='object')p.msT={};if(!S.msAt||typeof S.msAt!=='object')S.msAt={};
  p.ms.forEach(id=>{const m=msById(id);if(!m)return;if(!S.msAt[id]||!had.includes(id))S.msAt[id]={d:today(),n:S.n};if(m[2].kind==='count'&&typeof p.msT[id]!=='number')p.msT[id]=msDefault(m,p)});
  if(first&&S.n===0){const a=ageN();const f=a>=70?0:({new:0,some:.2,exp:.4,vet:.5}[p.exp]||0);Object.keys(PN).forEach(k=>{const n=safeIds(k).length;S.lv[k]=Math.max(1,Math.min(n,1+Math.floor((n-1)*f)))})}
  if(!D.profiles.find(m=>m.id===S.id))D.profiles.push({id:S.id,name:p.name,color:S.color,lang:S.lang});D.last=S.id;
  obOpen=false;OB=null;save();$('ob').hidden=true;$('picker').hidden=true;view='today';pview='today';if(location.hash!=='#today')location.hash='#today';render();
  if(first){confetti();if(S.voice.on)speak(coachLine('hi'))}}
function obClose(){const wasNew=!S.profile;obOpen=false;OB=null;$('ob').hidden=true;if(wasNew){if(D.profiles.length)showPicker();else openOB(false)}else render()}

/* ============ events ============ */
const tgt=()=>obOpen&&OB?OB:S;
const tprof=()=>obOpen&&OB?OB.profile:S.profile;
function rerender(){if(obOpen)renderOB();else{save();render()}}
document.addEventListener('click',async e=>{
  const t=e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act;const v=t.dataset.v;
  /* layers that work without a profile */
  if(a==='pick'){openProfile(t.dataset.id);return}
  if(a==='newperson'){$('picker').hidden=true;newPerson();return}
  if(a==='dlang'){D.lang=v;saveDevice();showPicker();return}
  if(a==='pin'){pinPress(v);return}
  if(a==='pinback'){PIN.buf=PIN.buf.slice(0,-1);renderPin();return}
  if(a==='pincancel'){$('pinlayer').hidden=true;if(!S)showPicker();return}
  if(a==='sheetclose'){closeSheet();return}
  if(a==='restore'){restoreSheet();return}
  if(a==='rsgo'){const f=$('rsfile');if(f&&f.files&&f.files[0]){const txt=await f.files[0].text();restoreFrom(txt)}else restoreFrom(($('rscode')||{}).value);return}
  /* onboarding */
  if(a==='oblang'){OB.lang=v;obGo(1);return}
  if(a==='obnext'){if(!obCan())return;if(obSteps()[OB.step]==='health'&&OB.hq<HQ.length-1){OB.hq++;renderOB();return}obGo(OB.step+1);return}
  if(a==='obback'){if(obSteps()[OB.step]==='health'&&OB.hq>0){OB.hq--;renderOB();return}obGo(OB.step-1);return}
  if(a==='obclose'){obClose();return}
  if(a==='obdone'){finishOB();return}
  if(a==='obcolor'){OB.color=v;renderOB();return}
  if(a==='obhq'){OB.profile.health.q[t.dataset.k]=v==='1';if(t.dataset.k==='preg'){const c=OB.profile.health.cond;if(v==='1'&&!c.includes('preg'))c.push('preg');if(v==='0')OB.profile.health.cond=c.filter(x=>x!=='preg')}renderOB();
    /* the answer shows for a moment, then the next question (or the next step) opens */
    const at=OB.step,hq=OB.hq;setTimeout(()=>{if(!obOpen||!OB||OB.step!==at||OB.hq!==hq||obSteps()[at]!=='health')return;if(hq<HQ.length-1){OB.hq++;renderOB()}else obGo(at+1)},300);return}
  if(a==='obcond'){const c=OB.profile.health.cond;const i=c.indexOf(v);if(i>=0)c.splice(i,1);else c.push(v);renderOB();return}
  if(a==='obclear'){OB.profile.health.cleared=v==='1';renderOB();return}
  if(a==='obnone'){OB.profile.lim=[];renderOB();return}
  if(a==='obms'){const P=OB.profile;const i=P.ms.indexOf(v);if(i>=0)P.ms.splice(i,1);else{if(P.ms.length>=MSMAX){toast(tr([`${MSMAX} targets at most. Tap one to remove it first.`,`حداکثر ${MSMAX} هدف. اول یکی را با زدن روی آن بردارید.`]));return}obPickTarget(v)}renderOB();return}
  if(a==='obmsn'){const P=OB.profile;const m=msById(v);const n=m&&msNum(m);if(!n)return;const cur=withOB(OB,()=>msTarget(m));P.msT[v]=Math.max(n.min,Math.min(n.max,cur+(+t.dataset.d)*n.step));renderOB();return}
  if(a==='obmstab'){OB.msTab=v;renderOB();return}
  if(a==='obgoal'){const P=OB.profile;const G=goalsOf(P);const i=G.indexOf(v);if(i>=0)G.splice(i,1);else{if(G.length>=GOALMAX){toast(tr([`${GOALMAX} goals at most. Tap one to remove it first.`,`حداکثر ${GOALMAX} مورد. اول یکی را با زدن روی آن بردارید.`]));return}G.push(v)}P.goals=G;P.goal=G[0]||null;renderOB();return}
  if(a==='obgoalmain'){const P=OB.profile;const G=goalsOf(P).filter(x=>x!==v);G.unshift(v);P.goals=G;P.goal=v;renderOB();return}
  if(a==='obpick'){const f=t.dataset.f;if(t.dataset.m==='1'){const L=OB.profile[f]=OB.profile[f]||[];const i=L.indexOf(v);if(i>=0)L.splice(i,1);else L.push(v);renderOB();return}
    OB.profile[f]=v;renderOB();const at=OB.step;setTimeout(()=>{if(obOpen&&OB&&OB.step===at&&f!=='coach')obGo(at+1)},330);return}
  if(a==='obedit'){if(!S)return;openOB(true,false,t.dataset.step);return}
  /* shared settings (onboarding or Me tab) */
  if(a==='ui'){const T=tgt();const k=t.dataset.k;T.ui[k]=v==null?!T.ui[k]:v;if(obOpen)OB.uiTouched=true;rerender();return}
  if(a==='acc'){const T=tgt();const k=t.dataset.k;if(k==='reset')T.ui.accent=null;else if(okHex(v)){const cur=accentOf(T.ui);cur[k]=cur[k]===v.toLowerCase()?null:v.toLowerCase();T.ui.accent=cur.a||cur.b?cur:null}if(obOpen)OB.uiTouched=true;rerender();return}
  if(a==='vo'){const T=tgt();const k=t.dataset.k;T.voice[k]=k==='rate'?parseFloat(v):!T.voice[k];rerender();if(k==='on'&&T.voice.on)speak(tr(['Voice coach on.','مربی صوتی روشن شد.']),{vs:T.voice,lang:obOpen?OB.lang:S.lang,force:true});return}
  if(a==='votest'){const T=tgt();ensureAudio();speak(tr(['Hello! I will read your tips and count down your rest.','سلام! نکات را برایتان می‌خوانم و زمان استراحت را می‌شمارم.']),{vs:T.voice,lang:obOpen?OB.lang:S.lang,force:true});return}
  if(a==='days'){const P=tprof();const nd=+v;if(!obOpen&&P.days!==nd){const w=Math.floor(S.n/P.days);S.n=w*nd;S.cur=null}P.days=nd;rerender();return}
  if(a==='mins'){tprof().mins=+v;rerender();return}
  if(a==='eq'){const P=tprof();P.eq[v]=!P.eq[v];if(v==='kb'&&P.eq.kb&&!(P.kbs||[]).length)P.kbs=[8,12];rerender();return}
  if(a==='ownkb'){const P=tprof();const k=+v;P.kbs=(P.kbs||[]).includes(k)?P.kbs.filter(x=>x!==k):[...(P.kbs||[]),k].sort((x,y)=>x-y);if(!P.kbs.length)P.kbs=[k];rerender();return}
  if(a==='install'){if(deferredPrompt){deferredPrompt.prompt();try{await deferredPrompt.userChoice}catch(x){}deferredPrompt=null;if(obOpen)renderOB();else if(S)render()}return}
  if(!S)return;
  if(viewAct(a,t,v))return;
  if(a==='switch'){save();if(PL.open)closePlayer();showPicker();return}
  if(a==='lang'){S.lang=v;save();render();return}
  if(a==='color'){S.color=v;save();render();return}
  if(a==='hideinstall'){D.hideInstall=true;saveDevice();render();return}
  if(a==='cleared'){S.profile.health=Object.assign(health(),{cleared:true});save();render();toast(tr(['Great. Your full plan is now on.','عالی. برنامه کامل شما حالا فعال است.']));return}
  if(a==='say'){ensureAudio();if(!speak(t.dataset.t,{force:true}))toast(tr(['No voice for this language on this device.','صدایی برای این زبان روی این دستگاه نیست.']));return}
  if(a==='lib'){libTab=v;render();return}
  if(a==='setlv'){S.lv[t.dataset.p]=+v;save();render();toast(tr(['Level set','سطح تنظیم شد']));return}
  if(a==='mod'){const c=cur();c.mod[t.dataset.k]=!c.mod[t.dataset.k];save();render();return}
  if(a==='light'){const c=cur();c.light=!c.light;save();render();return}
  if(a==='sore'){soreSheet();return}
  if(a==='soreset'){const c=cur();const s=c.mod.sore=c.mod.sore||[];const i=s.indexOf(v);if(i>=0)s.splice(i,1);else s.push(v);save();soreSheet();render();return}
  if(a==='activity'){ACT_PICK={type:'walk',min:30};activitySheet();return}
  if(a==='actt'){ACT_PICK.type=v;activitySheet();return}
  if(a==='actm'){ACT_PICK.min=+v;activitySheet();return}
  if(a==='actsave'){S.acts.push({d:today(),type:ACT_PICK.type,min:ACT_PICK.min});const got=checkMilestones();save();closeSheet();render();toast(tr([`+${ACT_PICK.min} points. Nice work!`,`+${ACT_PICK.min} امتیاز. آفرین!`]));ensureAudio();ding('win');if(got.length)confetti();return}
  if(a==='test'){testSheet(t.dataset.k);return}
  if(a==='teststart'){const k=t.dataset.k;ensureAudio();const chair=k==='chair30';let n=chair?30:0;t.hidden=true;if(SHEET_TEST)clearInterval(SHEET_TEST.t);
    if(!chair){const stop=document.createElement('button');stop.className='btn huge primary';stop.dataset.act='teststop';stop.innerHTML=ic('pause')+' '+tr(['Stop','توقف']);t.after(stop)}
    chime();SHEET_TEST={k,n,t:setInterval(()=>{SHEET_TEST.n+=chair?-1:1;const el=$('testnum');if(el)el.textContent=nf(SHEET_TEST.n);if(chair&&SHEET_TEST.n<=3&&SHEET_TEST.n>0)beep();if((chair&&SHEET_TEST.n<=0)||(!chair&&SHEET_TEST.n>=60)){endTest()}},1000)};return}
  if(a==='teststop'){endTest();return}
  if(a==='testsave'){const val=parseFloat(($('testval')||{}).value);if(!isNaN(val)&&val>=0){S.tests.push({d:today(),k:t.dataset.k,v:val});const got=checkMilestones();save();closeSheet();render();toast(tr(['Saved. +20 points','ثبت شد. +۲۰ امتیاز']));if(got.length)confetti()}return}
  if(a==='addtest'){const k=$('tk').value,val=parseFloat($('tv').value);if(!isNaN(val)&&val>=0){S.tests.push({d:today(),k,v:val});const got=checkMilestones();save();render();toast(tr(['Saved. +20 points','ثبت شد. +۲۰ امتیاز']));if(got.length)confetti()}return}
  if(a==='pinset'){pinPad(S.id,'set1');return}
  if(a==='pinoff'){const m=D.profiles.find(p=>p.id===S.id);if(m){delete m.pin;saveDevice()}render();toast(tr(['PIN removed','رمز حذف شد']));return}
  if(a==='backup'){backupSheet();return}
  if(a==='bkcopy'){try{await navigator.clipboard.writeText(backupCode());toast(tr(['Copied','کپی شد']))}catch(x){const ta=$('bkcode');if(ta){ta.select();document.execCommand&&document.execCommand('copy')}toast(tr(['Copied','کپی شد']))}return}
  if(a==='bkfile'||a==='bkshare'){const name='iron-years-backup-'+today()+'.txt';const blob=new Blob([backupCode()],{type:'text/plain'});
    if(a==='bkshare'&&navigator.canShare){try{const file=new File([blob],name,{type:'text/plain'});if(navigator.canShare({files:[file]})){await navigator.share({files:[file],title:tr(['Iron Years backup','پشتیبان سال‌های آهنین'])});return}}catch(x){if(x&&x.name==='AbortError')return}}
    const u=URL.createObjectURL(blob);const l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);return}
  if(a==='delprofile'){const id=S.id;try{localStorage.removeItem(pkey(id))}catch(x){}D.profiles=D.profiles.filter(p=>p.id!==id);if(D.last===id)D.last=null;saveDevice();S=null;if(D.profiles.length)showPicker();else{newPerson()}return}
  if(a==='shareapp'){const url=appUrl();const text=tr(['Train with me! A free home workout app made for you: answer a few questions and get your own plan.','با من تمرین کن! یک برنامه رایگان ورزش در خانه: به چند سؤال پاسخ بده و برنامه خودت را بگیر.']);try{if(navigator.share){await navigator.share({title:tr(['Iron Years','سال‌های آهنین']),text,url});return}}catch(x){if(x&&x.name==='AbortError')return}try{await navigator.clipboard.writeText(url);toast(tr(['Link copied','لینک کپی شد']))}catch(x){}return}
  if(a==='sharewin'){const l=S.log[S.log.length-1];const text=tr([`I just finished ${l?l.sets:''} sets with Iron Years! ${weekStreak()} week streak.`,`همین الان ${l?l.sets:''} ست با سال‌های آهنین تمام کردم! ${weekStreak()} هفته پیاپی.`]);try{if(navigator.share){await navigator.share({text:isFa()?fa(text):text,url:appUrl()});return}}catch(x){if(x&&x.name==='AbortError')return}try{await navigator.clipboard.writeText(text);toast(tr(['Copied','کپی شد']))}catch(x){}return}
  /* offline exercise coach */
  if(a==='coach'){ensureAudio();openCoach(t.dataset.id,t.dataset.k);return}
  if(a==='coclose'){closeCoach();return}
  if(a==='coview'){CO.all=v==='all';renderCoach();return}
  if(a==='costep'){const n=coachPages(coachEntry(CO.id,S.lang,prof().coach)).length;CO.idx=Math.max(0,Math.min(n-1,CO.idx+(+v)));if(CO.playing)coachSayPage();else coachStop();renderCoach();return}
  if(a==='coplay'){if(CO.playing)coachStop();else{ensureAudio();coachSayPage()}renderCoach();return}
  if(a==='corepeat'){ensureAudio();coachSayPage();renderCoach();return}
  if(a==='corate'){S.voice.rate=parseFloat(v);save();if(CO.playing)coachSayPage();renderCoach();return}
  if(a==='cohelp'){CO.help=CO.help===v?null:v;renderCoach();const an=$('coanswer');if(an&&an.scrollIntoView)an.scrollIntoView({block:'nearest'});return}
  if(a==='colevel'){const X=coachCtx();const id=+v<0?X.prev:X.next;if(!id||(+v>0&&healthLevel()==='clearance'))return;S.lv[X.p]=X.L.indexOf(id)+1;if(CO.key){const c=cur();delete c.swap[CO.key]}save();closeCoach();if(PL.open){renderPlayer();announce()}else render();toast(tr(+v<0?['Easier version for this exercise from now on','از این به بعد نسخه آسان‌تر این حرکت']:['Harder version from now on. You have got this!','از این به بعد نسخه سخت‌تر. از پسش برمی‌آیید!']));return}
  if(a==='coswap'){const k=CO.key;closeCoach();if(k)swapSheet(k);return}
  if(a==='conoeq'){const c=cur();c.mod.noEq=true;save();closeCoach();closePreview();if(PL.vis)hidePlayer();go('today');toast(tr(['Today uses no equipment','امروز بدون وسیله تمرین می‌کنید']));return}
  if(a==='newsok'||a==='newsweek'||a==='newsshow'){if(S.news)S.news='';['4.0','4.2'].forEach(v=>{if(!S.seen.includes(v))S.seen.push(v)});save();if(a==='newsweek'){go('week');return}render();if(a==='newsshow'){const x=plan().secs.flatMap(z=>z.ex||[])[0];if(x)openCoach(x.e.id,x.key)}return}
  /* daily habit and targets (4.1) */
  if(a==='windone'){ensureAudio();if(doWin(t.dataset.k)){const got=checkMilestones();save();cheer('win');render();toast(tr([`+${WINPTS} points. Today counts!`,`+${WINPTS} امتیاز. امروز حساب شد!`]));if(got.length)confetti()}return}
  if(a==='winnext'){WINOFF++;render();return}
  if(a==='msmore'){if(msMore(t.dataset.id)){save();render();toast(tr(['New target set. Go for it!','هدف تازه ثبت شد. موفق باشید!']))}return}
  if(a==='news41ok'||a==='news41goals'){['4.1','4.2'].forEach(v=>{if(!S.seen.includes(v))S.seen.push(v)});save();if(a==='news41goals'){openOB(true,false,'goal');return}render();return}
  if(a==='news42ok'){if(!S.seen.includes('4.2'))S.seen.push('4.2');save();render();return}
  if(a==='news43ok'){if(!S.seen.includes('4.3'))S.seen.push('4.3');save();render();return}
  if(a==='news44ok'||a==='news44try'){if(!S.seen.includes('4.4'))S.seen.push('4.4');if(a==='news44try'){S.ui.look='fabric';applyUI()}save();render();return}
  /* workout player */
  if(a==='play'){openPlayer();return}
  if(a==='playkey'){openPlayer(t.dataset.k);return}
  if(a==='pclose'){if(PL.end){PL.end=null;closePlayer();return}closePlayer();return}
  if(a==='pfinish'){finishWorkout();return}
  if(a==='restskip'){PL.rest=0;PL.effKey=null;advance();return}
  /* 4.3 */
  if(a==='rtimer'){S.ui.rtimer=!S.ui.rtimer;if(PL.resting){if(S.ui.rtimer){const el=PL.restT0?Math.round((Date.now()-PL.restT0)/1000):0;PL.rest=Math.max(0,(PL.restPlan||0)-el);PL.restTotal=PL.restPlan||PL.rest||1;PL.restOver=PL.rest===0;ensureTick()}else{PL.rest=0;PL.restOver=false}}save();renderPlayer();return}
  if(a==='ptab'){PL.tab=PL.tab===v?null:v;renderPlayer();const pn=$('pp-'+v);if(PL.tab&&pn&&pn.scrollIntoView)try{pn.scrollIntoView({block:'nearest'})}catch(e){}return}
  if(a==='xlog'){const id=t.dataset.id;if(!AREST[id])return;logExtra(id,+v);ensureAudio();ding('tick');toast(tr(['Logged','ثبت شد'])+': '+extraText({id,v:+v}));renderPlayer();return}
  if(a==='xadj'){const id=t.dataset.id;const e=(cur().extras||[]).find(x=>x.id===id&&x.at===PL.idx);if(e&&AREST[id]){const stp=AREST[id][1]==='s'?5:1;logExtra(id,Math.max(stp,e.v+(+v)*stp));renderPlayer()}return}
  if(a==='xdrop'){dropExtra(t.dataset.id);renderPlayer();return}
  if(a==='restadj'){PL.rest=Math.max(1,PL.rest+(+v));PL.restTotal=Math.max(PL.restTotal,PL.rest);PL.restOver=false;updRest();return}
  if(a==='eff'){setEntry(t.dataset.k).eff=v;save();renderPlayer();return}
  if(a==='chk'){const c=cur();const L=c.checks[t.dataset.s]=c.checks[t.dataset.s]||[];L[+t.dataset.i]=!L[+t.dataset.i];save();if(L[+t.dataset.i]){ensureAudio();ding('tick')}renderPlayer();return}
  if(a==='secok'){const c=cur();c.secDone[t.dataset.s]=true;PL.timerOn=false;save();ensureAudio();cheer('set');advance();return}
  if(a==='timer'){ensureAudio();PL.timerOn=!PL.timerOn;ensureTick();renderPlayer();return}
  const {s}=PL.open?curStep():{s:null};
  if(a==='pdone'&&s&&s.t==='set'){const st=setEntry(s.x.key);if(st.reps[s.i]!=null){st.reps[s.i]=null;save();renderPlayer();return}PL.holdOn=false;const val=st.pend[s.i]!=null?st.pend[s.i]:suggest(s.x,s.i);ensureAudio();logSet(s,val);return}
  if((a==='pinc'||a==='pdec')&&s&&s.t==='set'){const st=setEntry(s.x.key);const step=s.x.e.unit==='s'?5:1;const base=st.reps[s.i]!=null?st.reps[s.i]:(st.pend[s.i]!=null?st.pend[s.i]:suggest(s.x,s.i));const nv=Math.max(0,base+(a==='pinc'?step:-step));if(st.reps[s.i]!=null)st.reps[s.i]=nv;else st.pend[s.i]=nv;save();renderPlayer();return}
  if(a==='hold'&&s&&s.t==='set'){ensureAudio();if(PL.holdOn){const done=Math.max(0,(+v)-PL.hold);PL.holdOn=false;logSet(s,done||(+v));return}PL.hold=+v;PL.holdTarget=+v;PL.holdOn=true;ensureTick();chime();renderPlayer();return}
  if(a==='ptip'&&s&&s.t==='set'){ensureAudio();if(!speak(s.x.e.n+'. '+s.x.e.cues.join('. '),{force:true}))toast(tr(['Read the tips below. No voice for this language on this device.','نکات پایین را بخوانید. صدایی برای این زبان روی این دستگاه نیست.']));return}
  if(a==='pmore'){moreSheet(t.dataset.k);return}
  if(a==='easier'||a==='harder'){const st=PL.open?s:null;const x=st&&st.t==='set'?st.x:null;if(!x){closeSheet();return}const p=x.pat;const L=safeIds(p);const pos=L.indexOf(x.e.id);const ni=a==='easier'?pos-1:pos+1;if(pos<0||!L[ni])return;S.lv[p]=ni+1;const c=cur();delete c.swap[x.key];save();closeSheet();renderPlayer();toast(tr(a==='easier'?['Easier version for this exercise from now on','از این به بعد نسخه آسان‌تر این حرکت']:['Harder version from now on. You have got this!','از این به بعد نسخه سخت‌تر. از پسش برمی‌آیید!']));announce();return}
  if(a==='swap'){swapSheet(t.dataset.k);return}
  if(a==='doswap'){const c=cur();const id=t.dataset.id;if(id)c.swap[t.dataset.k]=id;else delete c.swap[t.dataset.k];save();closeSheet();if(PL.open){renderPlayer();announce()}else render();toast(tr(['Swapped for today','برای امروز عوض شد']));return}
  if(a==='adj'){const c=cur();const k=t.dataset.k;const A=c.adj[k]=c.adj[k]||{};A[t.dataset.f]=(A[t.dataset.f]||0)+(+v);save();moreSheet(k);if(PL.open)renderPlayer();return}
  if(a==='skipex'){const k=t.dataset.k;const x=findX(k);const st=setEntry(k);for(let i=0;i<x.p.s;i++)if(st.reps[i]==null)st.skip[i]=true;save();closeSheet();if(PL.open)advance();else render();return}
  if(a==='kg'){const st=setEntry(t.dataset.k);st.kg=+v;S.load[t.dataset.id]=st.kg;save();renderPlayer();return}
});
document.addEventListener('input',e=>{if(!OB)return;if(e.target.id==='obname')OB.profile.name=e.target.value.slice(0,24);if(e.target.id==='obother')OB.profile.health.other=e.target.value.slice(0,80)});
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.acc;if(!k||!okHex(e.target.value))return;const T=tgt();if(!T)return;const cur=accentOf(T.ui);cur[k]=e.target.value.toLowerCase();T.ui.accent=cur;applyUI()});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.acc){if(obOpen)OB.uiTouched=true;rerender();return}if(e.target.id==='vosel'){const T=tgt();T.voice.uri=e.target.value;if(!obOpen)save();speak(tr(['This is my voice.','این صدای من است.']),{vs:T.voice,lang:obOpen?OB.lang:S.lang,force:true})}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&CO.open)closeCoach();else if(e.key==='Escape'&&PV.open)closePreview();else if(e.key==='Escape'&&!$('sheetbg').hidden)closeSheet();if(e.key==='Enter'&&e.target.id==='obname'&&OB)obGo(OB.step+1)});
$('sheetbg').addEventListener('click',e=>{if(e.target.id==='sheetbg')closeSheet()});
function endTest(){if(!SHEET_TEST)return;clearInterval(SHEET_TEST.t);chime();const k=SHEET_TEST.k;const n=SHEET_TEST.n;SHEET_TEST=null;const r=$('testres');if(r)r.hidden=false;const stop=document.querySelector('[data-act=teststop]');if(stop)stop.remove();if(k==='oneleg'){const v=$('testval');if(v)v.value=n}}

/* ============ offline exercise coach ============
   Text comes from js/coach.js and js/coach-steps.js. Nothing is fetched: the coach works with no connection.
   openCoach(id,key) shows any exercise; key is the workout slot when it is opened from a workout.
   The panel is its own layer above the player, so the rest timer and the current set carry on underneath. */
const CO={open:false,id:null,key:null,idx:0,all:false,playing:false,help:null,tok:0};
function coachLadder(id){for(const p in ALT){if(ALT[p].includes(id))return ALT[p]}for(const p in FULL){if(FULL[p].includes(id))return FULL[p]}return NOBAR.includes(id)?NOBAR:[]}
/* The complete coach entry for one exercise, language ('en' or 'fa') and coach style. Same facts in every style; only the wording around them changes. */
function coachEntry(id,lang,style){const d=COACH_EX[id],x=EXD[id];if(!d||!x)return null;const li=lang==='fa'?1:0;const fam=COACH_FAM[d[0]];const sk=COACH_STYLE[style]?style:'calm';const st=COACH_STYLE[sk];
  const parts=d[1+li].split('|');const f=fam.t[li].split('|');const L=coachLadder(id);const pos=L.indexOf(id);const nm=k=>EXD[k][2+li];
  return{id,lang:li?'fa':'en',style:sk,group:fam.g,name:x[2+li],open:st.open[li].replace('{0}',x[2+li]),setup:parts[0],steps:parts.slice(1),breath:f[0],mistakes:[[f[1],f[2]],[f[3],f[4]]],safety:f[5],stop:COACH_GEN.stop[li],
    easier:pos>0?nm(L[pos-1]):COACH_GEN.easier[li],harder:pos>=0&&L[pos+1]?nm(L[pos+1]):COACH_GEN.harder[li],close:st.close[li],
    label:{ready:st.ready[li],breath:st.breath[li],mist:st.mist[li],fix:st.fix[li],safe:st.safe[li],easier:st.easier[li],harder:st.harder[li]}}}
const coachPages=E=>[E.setup].concat(E.steps);
/* Where this exercise sits on this person's own ladder (their equipment and health answers already applied). */
function coachCtx(){const x=CO.key?findX(CO.key):null;const p=x?x.pat:patOf(CO.id);const L=safeIds(p);const pos=L.indexOf(CO.id);return{x,p,L,pos,prev:pos>0?L[pos-1]:null,next:pos>=0&&L[pos+1]?L[pos+1]:null}}
/* One extra line per reported condition, from answers already stored on this phone. */
function coachCautions(group){const out=[];if(healthLevel()==='clearance')out.push(tr(COACH_GEN.gentle));conds().forEach(c=>{const t=COACH_CAUTION[c];if(!t)return;const l=t[group]||t.all;if(l)out.push(tr(l))});return out}
function coachVoice(){try{return ('speechSynthesis' in window)?pickVoice(S.voice,S.lang):null}catch(e){return null}}
function coachStop(){CO.tok++;CO.playing=false;try{speechSynthesis.cancel()}catch(e){}}
/* Reads the current step, then moves on to the next one by itself until the last step or until Pause. */
function coachSayPage(){const E=coachEntry(CO.id,S.lang,prof().coach);const P=coachPages(E);const v=coachVoice();if(!E||!v){CO.playing=false;return}
  const tok=++CO.tok;CO.playing=true;const i=Math.min(CO.idx,P.length-1);
  const text=(i===0?E.open+' ':tr(['Step','گام'])+' '+i+'. ')+P[i]+(i===P.length-1?' '+E.breath+' '+E.close:'');
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(isFa()?fa(text):text);u.voice=v;u.lang=v.lang;u.rate=S.voice.rate||.95;
    u.onend=()=>{if(tok!==CO.tok||!CO.open)return;if(i<P.length-1){CO.idx=i+1;renderCoach();coachSayPage()}else{CO.playing=false;renderCoach()}};
    u.onerror=()=>{if(tok!==CO.tok)return;CO.playing=false;if(CO.open)renderCoach()};
    speechSynthesis.speak(u)}catch(e){CO.playing=false}}
function coachTimerText(){if(!PL.open)return '';if(PL.rest>0)return tr(['Rest','استراحت'])+' '+fmt(PL.rest);if(PL.resting)return tr(['Rest','استراحت']);if(PL.holdOn)return tr(['Hold','نگه دارید'])+' '+fmt(PL.hold);if(PL.timerOn)return fmt(PL.timer);return ''}
function coachTick(){const el=$('cotimer');if(!el)return;const t=coachTimerText();el.textContent=nf(t);el.hidden=!t}
function openCoach(id,key){if(!S||!S.profile||!COACH_EX[id])return;CO.open=true;CO.id=id;CO.key=key||null;CO.idx=0;CO.all=false;CO.help=null;CO.playing=false;
  const el=$('coach');el.hidden=false;if(S.voice.auto&&coachVoice())coachSayPage();renderCoach();el.scrollTop=0}
function closeCoach(){if(!CO.open)return;coachStop();CO.open=false;const el=$('coach');el.hidden=true;el.innerHTML=''}
function coachHelpAnswer(E,X,lv){const k=CO.help;const st=COACH_STYLE[E.style];let fact=tr(COACH_HELP[k].t);if(k==='easy'&&lv==='clearance')fact=tr(COACH_GEN.stay);
  const eas=X.prev?`<button class="btn" data-act="colevel" data-v="-1">${ic('down')} ${tr(['Easier version','نسخه آسان‌تر'])}: ${esc(exOf(X.prev).n)}</button>`:'';
  const har=X.next&&lv!=='clearance'?`<button class="btn" data-act="colevel" data-v="1">${ic('up')} ${tr(['Harder version','نسخه سخت‌تر'])}: ${esc(exOf(X.next).n)}</button>`:'';
  const sw=CO.key&&X.x?`<button class="btn" data-act="coswap">${ic('swap')} ${tr(['Swap this exercise','عوض کردن این حرکت'])}</button>`:'';
  const noeq=sw||`<button class="btn" data-act="conoeq">${ic('noeq')} ${tr(['Train with no equipment today','امروز بدون وسیله تمرین کن'])}</button>`;
  const B=k==='hurt'?eas+sw:k==='hard'?eas:k==='easy'?har:noeq;
  return `<div class="${k==='hurt'?'warn':'coans'}" id="coanswer" aria-live="polite"><p><b>${esc(tr(st.help[k]))}</b> ${esc(fact)}</p>${B?`<div class="row">${B}</div>`:''}</div>`}
function renderCoach(){const el=$('coach');if(!CO.open||!S){el.hidden=true;return}
  const E=coachEntry(CO.id,S.lang,prof().coach);if(!E){closeCoach();return}
  const P=coachPages(E);const n=E.steps.length;const i=CO.idx=Math.max(0,Math.min(CO.idx,P.length-1));const last=i===P.length-1;
  const X=coachCtx();const lv=healthLevel();const vOK=!!coachVoice();const rate=S.voice.rate||.95;const tt=coachTimerText();const cautions=coachCautions(E.group);
  const stepLabel=k=>k===0?E.label.ready:tr([`Step ${k} of ${n}`,`گام ${k} از ${n}`]);
  const top=`<div class="ptop"><button class="btn" data-act="coclose">${ic('close')} ${tr(['Close','بستن'])}</button><span class="grow small muted cotag">${ic('coach')} ${tr(['Coach','مربی'])}</span><span class="tag good cotimer" id="cotimer" ${tt?'':'hidden'}>${tt}</span></div><h1 class="cohead">${esc(E.name)}</h1>`;
  const caut=cautions.length?`<div class="cocaution" id="cocaution"><b>${ic('shield')} ${tr(['For you','برای شما'])}</b>${cautions.map(c=>`<p>${esc(c)}</p>`).join('')}</div>`:'';
  const seg=`<div class="seg coseg"><button data-act="coview" data-v="one" aria-pressed="${!CO.all}">${tr(['One step at a time','گام‌به‌گام'])}</button><button data-act="coview" data-v="all" aria-pressed="${CO.all}">${tr(['All steps','همه گام‌ها'])}</button></div>`;
  const nav=`<div class="conav"><button class="btn" data-act="costep" data-v="-1" ${i===0?'disabled':''}>${ic('back','flip')} ${tr(['Step back','گام قبلی'])}</button>${last?`<button class="btn primary" data-act="coclose">${ic('check')} ${tr(['Got it','فهمیدم'])}</button>`:`<button class="btn primary" data-act="costep" data-v="1">${tr(['Next step','گام بعدی'])} ${ic('fwd','flip')}</button>`}</div>`;
  const steps=CO.all
    ?`<div class="colist" id="colist">${P.map((t,k)=>`<div class="corow${k===i?' on':''}"><span class="conum">${k===0?ic('check'):k}</span><span>${k===0?`<b>${esc(E.label.ready)}:</b> `:''}${esc(t)}</span></div>`).join('')}</div>`
    :`<div class="costep" id="costep" aria-live="polite"><span class="tag gold">${esc(stepLabel(i))}</span><p class="cobig">${esc(P[i])}</p></div>`;
  const voice=vOK?`<div class="covoice" id="covoice"><div class="conav"><button class="btn" data-act="coplay" aria-pressed="${CO.playing}">${ic(CO.playing?'pause':'play')} ${tr(CO.playing?['Pause','مکث']:['Read aloud','بلند بخوان'])}</button><button class="btn" data-act="corepeat">${ic('speaker')} ${tr(['Repeat step','تکرار این گام'])}</button></div>
    <div class="spread"><b>${tr(['Reading speed','سرعت خواندن'])}</b><div class="seg">${[[.8,['Slow','آهسته']],[.95,['Normal','معمولی']],[1.1,['Fast','تند']]].map(o=>`<button data-act="corate" data-v="${o[0]}" aria-pressed="${Math.abs(rate-o[0])<.01}">${tr(o[1])}</button>`).join('')}</div></div></div>`
    :`<p class="small muted" id="conovoice">${ic('mute')} ${tr(['This phone has no English voice installed, so the coach shows the steps as text.','روی این گوشی صدای فارسی نصب نیست، پس مربی گام‌ها را به‌صورت متن نشان می‌دهد.'])}</p>`;
  const info=`<div class="card"><h3>${ic('leaf')} ${esc(E.label.breath)}</h3><p>${esc(E.breath)}</p></div>
   <div class="card" id="comist"><h3>${ic('target')} ${esc(E.label.mist)}</h3>${E.mistakes.map(m=>`<div class="comist"><p><b>${esc(m[0])}</b></p><p><span class="tag good">${esc(E.label.fix)}</span> ${esc(m[1])}</p></div>`).join('')}</div>
   <div class="card" id="cosafe"><h3>${ic('shield')} ${esc(E.label.safe)}</h3><p>${esc(E.safety)}</p><p class="small muted">${esc(E.stop)}</p></div>
   <div class="card" id="coopts"><h3>${ic('down')} ${esc(E.label.easier)}</h3><p>${esc(X.prev?exOf(X.prev).n:tr(COACH_GEN.easier))}</p><h3>${ic('up')} ${esc(E.label.harder)}</h3><p>${esc(lv==='clearance'?tr(COACH_GEN.stay):X.next?exOf(X.next).n:tr(COACH_GEN.harder))}</p></div>`;
  const help=`<div class="card" id="cohelp"><h3>${ic('info')} ${tr(['Quick help','کمک سریع'])}</h3><div class="cohelp">${['hurt','hard','easy','noeq'].map(k=>`<button class="btn" data-act="cohelp" data-v="${k}" aria-pressed="${CO.help===k}">${ic({hurt:'hurt',hard:'down',easy:'up',noeq:'noeq'}[k])} ${tr(COACH_HELP[k].n)}</button>`).join('')}</div>${CO.help?coachHelpAnswer(E,X,lv):''}</div>`;
  const keep=el.scrollTop;
  el.innerHTML=`<div class="layer-in">${top}<p class="coopen">${esc(E.open)}</p>${caut}${seg}${steps}${nav}${voice}${info}${help}<p class="small muted coclose">${esc(E.close)}</p></div>`;digitize(el);el.scrollTop=keep}
try{if('speechSynthesis' in window)speechSynthesis.addEventListener('voiceschanged',()=>{if(CO.open)renderCoach()})}catch(e){}

/* ============ routing, install, offline ============ */
/* Reads the address into the tab and the programme view. On a fresh start "Now" becomes "Today": a workout is only resumed by a tap. */
function hashView(){route();if(pview==='now'&&!PL.open){pview='today';setHashQuiet('today')}return view}
window.addEventListener('hashchange',applyRoute);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;if(obOpen)renderOB();else if(S)render()});
window.addEventListener('appinstalled',()=>{deferredPrompt=null;if(obOpen)renderOB();else if(S)render()});
function busy(){return PL.open||obOpen||CO.open||PV.open||!$('sheetbg').hidden||!$('pinlayer').hidden}
function registerSW(){if(!('serviceWorker' in navigator)||location.protocol==='file:')return;
  /* A new version installs in the background. If nobody is in the middle of something it switches over at once; otherwise it asks first. */
  const offer=nw=>{if(!nw||!navigator.serviceWorker.controller)return;if(busy())toast(tr(['A new version is ready','نسخه جدید آماده است']),tr(['Update','به‌روزرسانی']),()=>nw.postMessage('skip'));else nw.postMessage('skip')};
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
    if(reg.waiting)offer(reg.waiting);
    reg.addEventListener('updatefound',()=>{const nw=reg.installing;if(!nw)return;nw.addEventListener('statechange',()=>{if(nw.state==='installed')offer(nw)})});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){try{reg.update().catch(()=>{})}catch(e){}if(reg.waiting)offer(reg.waiting)}})}).catch(()=>{});
  /* Reload only when a newer version takes over, not when the app is saved for offline use on the very first visit. */
  const had=!!navigator.serviceWorker.controller;let reloading=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading||!had)return;reloading=true;location.reload()})}
function boot(){registerSW();view=hashView();if(D.ver!==VERSION){D.ver=VERSION;if(D.profiles.length)saveDevice()}
  if(!D.profiles.length){newPerson();return}
  const last=D.profiles.find(p=>p.id===D.last);
  if(D.profiles.length===1&&!D.profiles[0].pin){openProfile(D.profiles[0].id);return}
  if(last&&!last.pin&&D.profiles.length===1){openProfile(last.id);return}
  showPicker()}
boot();
