/* Iron Years: programme views (version 4.0). Now, Today, Week and Month, the Next strip and the exercise preview.
   Loaded before app.js. Nothing here runs until the app has started, so it can use everything app.js defines.
   Now is the workout player. Today, Week and Month are drawn in the Today tab. One switcher sits in the same place on all four. */
'use strict';
const PVIEWS=['now','today','week','month'];
const PVN={now:['Now','الان'],today:['Today','امروز'],week:['Week','هفته'],month:['Month','ماه']};
const PVI={now:'now',today:'today',week:'week',month:'month'};
let pview='today',monthAt=null;
const PV={open:false,id:null,key:null,i:null};

/* ---------- addresses: each view has its own, so the phone's back action returns to the previous view ---------- */
function route(){const h=(location.hash||'').slice(1);
  if(PVIEWS.includes(h)){view='today';pview=h}else if(['progress','library','plan'].includes(h)){view=h}else{view='today';pview='today'}}
function setHashQuiet(h){try{history.replaceState(null,'','#'+h)}catch(e){}}
function leaveNow(){if(pview==='now'||location.hash==='#now'){pview='today';if(location.hash==='#now')setHashQuiet('today')}}
function applyRoute(){route();if(!S||obOpen||!S.profile)return;
  if(view==='today'&&pview==='now'){if(PL.open&&!PL.end)showPlayer();else if(!PL.vis)openPlayer();return}
  if(PL.vis){if(PL.end){PL.end=null;PL.open=false}hidePlayer()}
  render();$('scroller').scrollTop=0}
function go(h){if((location.hash||'').slice(1)!==h)location.hash='#'+h;applyRoute()}
function showPlayer(){PL.vis=true;$('player').hidden=false;renderPlayer()}
function hidePlayer(){PL.vis=false;$('player').hidden=true}

/* ---------- the switcher: the same four labelled options, in the same place, on every programme view ---------- */
function nowBadge(){if(!PL.open||PL.end)return '';if(PL.rest>0)return fmt(PL.rest);if(PL.resting&&PL.restT0)return fmt(Math.round((Date.now()-PL.restT0)/1000));if(PL.holdOn)return fmt(PL.hold);if(PL.timerOn)return fmt(PL.timer);return ''}
function vsw(cur){const t=nowBadge();const live=PL.open&&!PL.end;
  return `<nav class="vsw" aria-label="${tr(['Programme views','نماهای برنامه'])}">${PVIEWS.map(v=>`<button data-act="pv" data-v="${v}" aria-pressed="${cur===v}"${v==='now'&&live?' class="live"':''}>${ic(PVI[v])}<span>${tr(PVN[v])}</span>${v==='now'?`<b class="vswt" data-vswt${t?'':' hidden'}>${t}</b>`:''}</button>`).join('')}</nav>`}
function vswTick(){const t=nowBadge();document.querySelectorAll('[data-vswt]').forEach(e=>{e.textContent=nf(t);e.hidden=!t});
  const p=$('pvtimer');if(p){const c=coachTimerText();p.textContent=nf(c);p.hidden=!c}}

/* ---------- swipe left or right to the neighbouring view (mirrored in Farsi) ---------- */
let SWP=null;
function swipeStart(e){const t=e.changedTouches&&e.changedTouches[0];SWP=t&&!(e.touches&&e.touches.length>1)?{x:t.clientX,y:t.clientY,at:Date.now()}:null}
function swipeEnd(e){const s=SWP;SWP=null;const t=e.changedTouches&&e.changedTouches[0];
  if(!s||!t||!S||!S.profile||obOpen||CO.open||PV.open||!$('sheetbg').hidden||view!=='today'||(PL.vis&&PL.end))return;
  if(e.target&&e.target.closest&&e.target.closest('input,select,textarea,[data-noswipe]'))return;
  const dx=t.clientX-s.x,dy=t.clientY-s.y;if(Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*2||Date.now()-s.at>700)return;
  const k=PVIEWS.indexOf(PL.vis?'now':pview)+(dx<0?1:-1)*(isFa()?-1:1);if(k<0||k>=PVIEWS.length)return;go(PVIEWS[k])}
['scroller','player'].forEach(id=>{const el=document.getElementById(id);if(el){el.addEventListener('touchstart',swipeStart,{passive:true});el.addEventListener('touchend',swipeEnd,{passive:true})}});

/* ---------- dates ---------- */
const dowOf=d=>(new Date(parse(d)).getUTCDay()+6)%7;              /* Monday = 0 */
const lname=l=>Array.isArray(l.n)?tr(l.n):String(l.n||'');
function dfmt(d,o){try{return new Intl.DateTimeFormat(isFa()?'fa-IR':'en-GB',Object.assign({timeZone:'UTC'},o)).format(new Date(parse(d)))}catch(e){return d}}
const weekdayName=(d,w)=>dfmt(d,{weekday:w||'long'});
const dayMonth=d=>dfmt(d,{day:'numeric',month:isFa()?'long':'short'});
/* 4.3: a span of days in both calendars: '14 Dec – 20 Dec (23 Azar – 29 Azar)' */
function dualRange(a,b){const li=LI();const [x,y]=calOrder(li);const o={year:false};return calDate(a,x,li,o)+' – '+calDate(b,x,li,o)+' ('+calDate(a,y,li,o)+' – '+calDate(b,y,li,o)+')'}
/* Day, month and year in the calendar this person reads: the Persian calendar in Farsi, otherwise Gregorian. */
function calParts(d){const g={y:+d.slice(0,4),m:+d.slice(5,7),day:+d.slice(8,10)};if(!isFa())return g;
  try{const p=new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{timeZone:'UTC',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date(parse(d)));
    const v=k=>+((p.find(x=>x.type===k)||{}).value);const o={y:v('year'),m:v('month'),day:v('day')};if(o.m>=1&&o.day>=1)return o}catch(e){}
  return g}
function monthSpan(a){const p=calParts(a);const first=addDays(a,-(p.day-1));let len=28;while(len<32&&calParts(addDays(first,len)).m===p.m)len++;return{first,len,last:addDays(first,len-1)}}

/* ---------- which day gets which session ----------
   Sessions are counted, not dated. For the Week and Month views they are laid onto the days this person usually trains:
   their own habit once there are two weeks of history, otherwise an even spread. Past days show what was really done. */
const WDAYS={2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,4,5]};
function trainDays(){const n=Math.min(5,Math.max(2,prof().days||3));const def=WDAYS[n];const wk=weekKey(today());const from=addDays(wk,-28);const cnt=[0,0,0,0,0,0,0];let tot=0;
  S.log.forEach(l=>{if(l.d>=from&&l.d<wk){cnt[dowOf(l.d)]++;tot++}});
  if(tot<n*2)return def;
  return [0,1,2,3,4,5,6].sort((a,b)=>(cnt[b]-cnt[a])||((def.includes(b)?1:0)-(def.includes(a)?1:0))||(a-b)).slice(0,n).sort((a,b)=>a-b)}
function schedule(from,to){const t=today();const pref=trainDays();const n=prof().days||3;const wk=weekKey(t);const out={};
  const logs={},acts={};S.log.forEach(l=>{(logs[l.d]=logs[l.d]||[]).push(l)});S.acts.forEach(a=>{(acts[a.d]=acts[a.d]||[]).push(a)});
  const planned={};let i=S.n;
  /* this week: the usual days still to come, and today as well when that is needed to fit the week in */
  const rem=Math.max(0,n-S.log.filter(l=>weekKey(l.d)===wk).length);const left=[];
  for(let k=dowOf(t);k<7;k++){const d=addDays(wk,k);if(!(d===t&&logs[t]))left.push(d)}
  let pick=left.filter(d=>pref.includes(dowOf(d))).slice(0,rem);
  if(pick.length<rem&&left[0]===t&&!pick.includes(t))pick=[t].concat(pick);
  pick.sort().forEach(d=>{planned[d]=i++});
  /* later weeks: the usual days */
  for(let w=addDays(wk,7);w<=to;w=addDays(w,7))pref.forEach(k=>{planned[addDays(w,k)]=i++});
  for(let d=from;d<=to;d=addDays(d,1)){const o={d,today:d===t,acts:acts[d]||[]};
    if(logs[d]){o.kind='done';o.logs=logs[d]}else if(planned[d]!=null){o.kind='plan';o.i=planned[d]}else o.kind='rest';
    out[d]=o}
  return out}
const planMin=i=>plan(i).secs.reduce((a,s)=>a+s.min,0);
const actMin=o=>o.acts.reduce((a,x)=>a+(x.min||0),0);
const KIND={done:['Completed','انجام شد'],plan:['Planned','در برنامه'],rest:['Rest day','روز استراحت']};
function kindTag(k){return k==='done'?`<span class="tag good">${ic('check')} ${tr(KIND.done)}</span>`:k==='plan'?`<span class="tag plan">${ic('kb')} ${tr(KIND.plan)}</span>`:`<span class="tag">${ic('leaf')} ${tr(KIND.rest)}</span>`}

/* ---------- Today: every part of today's workout, in order, with its status ---------- */
function exProgress(x,c){const st=c.sets[x.key]||{};let d=0;for(let i=0;i<x.p.s;i++)if((st.reps||[])[i]!=null||(st.skip||[])[i])d++;return d}
function exMeta(x){const [lo,hi]=range(x.e,x.p);return `${x.p.s} × ${lo}–${hi} ${unitLabel(x.e)} · ${esc(tr(EQL[x.e.eq]))}`}
function statusTag(k,started){return k==='done'?`<span class="tag good">${ic('check')} ${tr(['Done','انجام شد'])}</span>`:k==='cur'?`<span class="tag now">${ic('play')} ${tr(started?['Now','الان']:['First','اول'])}</span>`:`<span class="tag">${ic('clock')} ${tr(['Upcoming','بعداً'])}</span>`}
function todayList(pl,c){const steps=buildSteps(pl);const all=steps.every(s=>stepDone(s,c));const cs=all?null:steps[PL.open&&!PL.end?Math.min(PL.idx,steps.length-1):firstOpen(steps)];const started=!!c.t0;
  return `<div class="secs" id="daylist">${pl.secs.map(s=>{
    if(!s.ex){const k=c.secDone[s.id]?'done':cs&&cs.sec===s?'cur':'up';
      return `<section class="sec st-${k}${k==='done'?' done':''}"><div class="sh"><h3>${tr(s.name)}</h3><span class="row">${statusTag(k,started)}<span class="tag">${s.min} ${tr(['min','دقیقه'])}</span></span></div>${s.fin?`<p class="small">${esc(tr(s.fin.t))}</p>`:`<p class="small muted">${s.list.slice(0,3).map(tr).map(esc).join(' · ')}</p>`}</section>`}
    const sd=s.ex.every(x=>exProgress(x,c)>=x.p.s);
    return `<section class="sec${sd?' done':''}"><div class="sh"><h3>${tr(s.name)}</h3><span class="tag">${s.min} ${tr(['min','دقیقه'])}</span></div>${s.ex.map(x=>{const d=exProgress(x,c);const k=d>=x.p.s?'done':cs&&cs.t==='set'&&cs.x.key===x.key?'cur':'up';
      return `<div class="exrow st-${k}"><button class="exmain" data-act="preview" data-id="${x.e.id}" data-k="${x.key}">${exFig(x.e.id)}<span class="grow"><b>${esc(x.e.n)}</b><span class="small muted">${exMeta(x)}${x.e.swapped?' · '+tr(['swapped today','امروز عوض شده']):''}</span><span class="row">${statusTag(k,started)}${d&&k!=='done'?`<span class="tag">${d}/${x.p.s} ${tr(['sets','ست'])}</span>`:''}</span></span></button><button class="btn sm swapbtn" data-act="swap" data-k="${x.key}">${ic('swap')}<span>${tr(['Swap','عوض کردن'])}</span></button></div>`}).join('')}</section>`}).join('')}</div>`}

/* ---------- Week: seven days, what is planned, what is done ---------- */
function weekRings(){const wk=weekCounts()[weekKey(today())]||0;const act=weekActive();const n=prof().days||3;
  return `<div class="rings"><div class="ring">${ringSvg(wk,n,'var(--accent)')}<div><b>${wk}/${n}</b><span>${tr(['strength sessions','جلسه قدرتی'])}</span></div></div>
   <div class="ring">${ringSvg(act,150,'var(--good)')}<div><b>${act}/150</b><span>${tr(['active minutes','دقیقه تحرک'])}</span></div></div>
   ${needBal()?`<div class="ring">${ringSvg(weekBalance(),3,'var(--gold)')}<div><b>${weekBalance()}/3</b><span>${tr(['balance days','روز تعادل'])}</span></div></div>`:''}</div>`}
function dayRow(o){let main;
  if(o.kind==='done'){const sets=o.logs.reduce((a,l)=>a+(l.sets||0),0),dur=o.logs.reduce((a,l)=>a+(l.dur||0),0);main=`<b>${esc(lname(o.logs[0]))}</b><span class="small muted">${dur} ${tr(['min','دقیقه'])} · ${sets} ${tr(['sets','ست'])}</span>`}
  else if(o.kind==='plan'){const P=prog(o.i);main=`<b>${esc(tr(P.tpl.n))}</b><span class="small muted">${tr([`About ${planMin(o.i)} minutes`,`حدود ${planMin(o.i)} دقیقه`])}${P.deload?' · '+tr(['lighter week','هفته سبک']):''}</span>`}
  else main=`<b>${tr(KIND.rest)}</b>${o.acts.length?`<span class="small muted">${tr([`${actMin(o)} minutes of activity`,`${actMin(o)} دقیقه تحرک`])}</span>`:''}`;
  return `<button class="dayrow ${o.kind}${o.today?' today':''}" data-act="day" data-d="${o.d}"><span class="dayname"><b>${esc(weekdayName(o.d))}</b><span class="small muted">${dualHtml(o.d,{year:false})}</span>${o.today?`<span class="tag now">${tr(['Today','امروز'])}</span>`:''}</span><span class="daymain">${main}${o.kind==='rest'?'':kindTag(o.kind)}</span>${ic('fwd','flip')}</button>`}
function renderWeek(){const t=today();const wk=weekKey(t);const sch=schedule(wk,addDays(wk,6));const P=prog();
  return `<section class="card" id="weekhead"><div class="spread"><h1>${tr(['This week','این هفته'])}</h1><span class="tag gold">${tr(PHASES[P.phase].n)} · ${tr(['week','هفته'])} ${P.wib+1}/4</span></div>
   <p class="small muted" id="weekrange">${esc(dualRange(wk,addDays(wk,6)))}${P.deload?' · '+tr(['lighter week','هفته سبک']):''}</p>${weekRings()}
   <button class="btn" data-act="activity">${ic('plus')} ${tr(['Log a walk or activity','ثبت پیاده‌روی یا فعالیت'])}</button></section>
  <div class="days" id="weekdays">${[0,1,2,3,4,5,6].map(k=>dayRow(sch[addDays(wk,k)])).join('')}</div>
  ${typeof weekMap==='function'?weekMap():''}
  <p class="small muted">${tr(['Sessions are counted, not dated. Train on any day and the plan moves with you.','جلسه‌ها به ترتیب شمرده می‌شوند و به تاریخ بسته نیستند. هر روزی تمرین کنید، برنامه با شما جلو می‌آید.'])}</p>`}

/* ---------- Month: a calendar of completed, planned and rest days, with the training phase ---------- */
function renderMonth(){const t=today();const M=monthSpan(monthAt||t);const sch=schedule(M.first,M.last);const P=prog();const start=isFa()?5:0;const lead=(dowOf(M.first)-start+7)%7;
  const heads=[0,1,2,3,4,5,6].map(k=>`<span class="mhead">${esc(weekdayName(addDays('2024-01-01',(start+k)%7),isFa()?'narrow':'short'))}</span>`).join('');
  const n={done:0,plan:0};let cells='';for(let k=0;k<lead;k++)cells+='<span class="mcell empty"></span>';
  for(let k=0;k<M.len;k++){const d=addDays(M.first,k);const o=sch[d];if(o.kind!=='rest')n[o.kind]++;
    cells+=`<button class="mcell ${o.kind}${o.today?' today':''}" data-act="day" data-d="${d}" aria-label="${esc(dualDate(d,{year:false,long:true}))}: ${tr(KIND[o.kind])}${o.today?sep()+tr(['today','امروز']):''}"><b>${calParts(d).day}</b><small class="d2">${otherDay(d)}</small>${o.kind==='done'?ic('check'):o.kind==='plan'?ic('kb'):'<i></i>'}</button>`}
  const canNext=M.first<addDays(t,75);const MH=dualMonth(M.first,M.last);
  return `<section class="card" id="monthhead"><div class="spread"><h1>${esc(MH.main)}<span class="small muted d2" id="month2">${esc(MH.other)}</span></h1><span class="small muted">${tr([`${n.done} completed · ${n.plan} planned`,`${n.done} انجام‌شده · ${n.plan} در برنامه`])}</span></div>
    <div class="mnav"><button class="btn sm" data-act="mnav" data-v="-1">${ic('back','flip')} ${tr(['Earlier','قبل‌تر'])}</button>${monthAt?`<button class="btn sm" data-act="mnav" data-v="0">${tr(['This month','این ماه'])}</button>`:'<span></span>'}<button class="btn sm" data-act="mnav" data-v="1"${canNext?'':' disabled'}>${tr(['Later','بعدتر'])} ${ic('fwd','flip')}</button></div></section>
   <div class="card" id="phase"><div class="eyebrow">${ic('mountain')} ${tr(['Training phase','مرحله تمرین'])}</div><div class="spread"><h2>${tr(PHASES[P.phase].n)}</h2><span class="tag gold">${tr(['week','هفته'])} ${P.wib+1}/4${P.deload?' · '+tr(['lighter week','هفته سبک']):''}</span></div>
    <div class="dots">${[0,1,2,3].map(k=>`<i class="${k<=P.wib?'on':''}"></i>`).join('')}</div><p class="small muted">${tr(['Each phase lasts 4 weeks. The fourth week is lighter, so your body can recover.','هر مرحله ۴ هفته طول می‌کشد. هفته چهارم سبک‌تر است تا بدن فرصت بازیابی داشته باشد.'])}</p></div>
   <div class="card"><div class="mgrid" id="mgrid">${heads}${cells}</div>
    <div class="legend"><span>${ic('check')} ${tr(KIND.done)}</span><span>${ic('kb')} ${tr(KIND.plan)}</span><span><i class="lgrest"></i> ${tr(KIND.rest)}</span><span><i class="lgtoday"></i> ${tr(['Today','امروز'])}</span></div>
    <p class="small muted">${tr(['Future sessions are planned, not fixed: the plan adapts to your progress.','جلسه‌های آینده پیشنهادی‌اند، نه قطعی: برنامه با پیشرفت شما تنظیم می‌شود.'])}</p></div>`}

/* ---------- one day's programme, opened from the Week or Month view ---------- */
function daySheet(d){const o=schedule(d,d)[d];const t=today();let b=`<h2>${esc(weekdayName(d))}${sep()}${dualHtml(d,{long:true})}</h2>`;
  if(o.kind==='done')b+=`<p>${kindTag('done')}</p>`+o.logs.map(l=>`<div class="exrow"><span class="picbox">${ic('trophy')}</span><div class="grow"><b>${esc(lname(l))}</b><br><span class="small muted">${l.dur||0} ${tr(['min','دقیقه'])} · ${l.sets||0} ${tr(['sets','ست'])}${l.light?' · '+tr(['lighter session','جلسه سبک']):''}</span>${l.x&&l.x.length?`<br><span class="small muted logx">${ic('bolt')} ${esc(l.x.map(extraText).filter(Boolean).join(sep()))}</span>`:''}</div></div>`).join('');
  else if(o.kind==='plan'){const pl=plan(o.i);const tot=pl.secs.reduce((a,s)=>a+s.min,0);const mine=d===t;const c=mine?cur():null;const any=c&&buildSteps(pl).some(s=>stepDone(s,c));
    b+=`<p class="row">${kindTag('plan')}<b>${esc(tr(pl.T.n))}</b><span class="small muted">${tr([`About ${tot} minutes`,`حدود ${tot} دقیقه`])}${pl.P.deload?' · '+tr(['lighter week','هفته سبک']):''}</span></p>
     ${mine?'':`<p class="small muted">${tr(['Planned, not fixed: the plan adapts to your progress, so exercises can change before this day.','پیشنهادی، نه قطعی: برنامه با پیشرفت شما تنظیم می‌شود و حرکات تا آن روز ممکن است عوض شوند.'])}</p>`}
     <div class="list" id="dayplan">${pl.secs.map(s=>s.ex?s.ex.map(x=>`<button class="alt" data-act="preview" data-id="${x.e.id}" data-k="${x.key}" data-i="${o.i}">${exFig(x.e.id)}<span class="grow"><b>${esc(x.e.n)}</b><br><span class="small muted">${exMeta(x)}</span></span>${ic('fwd','flip')}</button>`).join(''):`<div class="exrow"><span class="picbox">${ic(s.id==='warm'?'sun':s.id==='cool'?'leaf':'bolt')}</span><div class="grow"><b>${tr(s.name)}</b><br><span class="small muted">${s.min} ${tr(['min','دقیقه'])}</span></div></div>`).join('')}</div>
     ${mine?`<button class="btn huge primary" data-act="dayplay">${ic('play')} ${tr(PL.open&&!PL.end?['Back to my workout','برگشت به تمرین']:any?['Continue workout','ادامه تمرین']:['Start workout','شروع تمرین'])}</button>`:''}`}
  else b+=`<p>${kindTag('rest')}</p><p class="small">${tr(['Rest is part of training. A walk still counts towards your active minutes.','استراحت بخشی از تمرین است. پیاده‌روی همچنان در دقیقه‌های تحرک شما حساب می‌شود.'])}</p>${d===t?`<button class="btn" data-act="go" data-v="today">${ic('list')} ${tr(['See your next workout','دیدن تمرین بعدی'])}</button>`:''}`;
  if(o.acts.length)b+=`<h3>${ic('walk')} ${tr(['Activity','فعالیت'])}</h3><ul class="facts">${o.acts.map(a=>`<li><span>${esc(a.type==='balance'?tr(['Balance practice','تمرین تعادل']):tr((ACTS.find(x=>x[0]===a.type)||ACTS[0])[1]))}</span><b>${a.min} ${tr(['min','دقیقه'])}</b></li>`).join('')}</ul>`;
  sheet(b)}

/* ---------- the Next strip: what comes after this, so the equipment can be got ready ---------- */
function nextInfo(st,idx,c,same){const k=st[idx]&&st[idx].t==='set'?st[idx].x.key:null;
  for(let j=idx+1;j<st.length;j++){const s=st[j];if(s.t==='set'&&!stepDone(s,c)&&(same||s.x.key!==k))return{s}}
  return{end:true,sec:st.slice(idx+1).find(s=>s.t!=='set'&&!stepDone(s,c))||null}}
function nextStrip(st,idx,c,same){const n=nextInfo(st,idx,c,same);
  if(n.s){const x=n.s.x;return `<button class="nextup" id="nextstrip" data-act="preview" data-id="${x.e.id}" data-k="${x.key}">${exFig(x.e.id)}<span class="grow"><b><span class="nxlab">${tr(['Next','بعدی'])}:</span> ${esc(x.e.n)}</b><span class="small muted">${exMeta(x)}</span></span><span class="nxgo">${ic('fwd','flip')}<span class="tiny">${tr(['Preview','پیش‌نمایش'])}</span></span></button>`}
  return `<div class="nextup end" id="nextstrip"><span class="picbox">${ic('trophy')}</span><span class="grow"><b><span class="nxlab">${tr(['Next','بعدی'])}:</span> ${tr(['your workout is nearly finished','تمرین شما تقریباً تمام شده است'])}</b><span class="small muted">${n.sec&&n.sec!==st[idx].sec?tr(['Then: ','سپس: '])+esc(tr(n.sec.name)):tr(['This is the last part.','این آخرین بخش است.'])}</span></span></div>`}

/* ---------- exercise preview: read-only, its own layer above the player, so the set and the timer carry on underneath ---------- */
function previewX(){if(!PV.key)return null;const pl=PV.i!=null&&PV.i!==S.n?plan(PV.i):plan();const x=pl.secs.flatMap(s=>s.ex||[]).find(z=>z.key===PV.key);return x&&x.e.id===PV.id?x:null}
function openPreview(id,key,i){if(!S||!S.profile||!EXD[id])return;closeSheet();PV.open=true;PV.id=id;PV.key=key||null;PV.i=i==null||i===''?null:+i;const el=$('preview');el.hidden=false;renderPreview();el.scrollTop=0}
function closePreview(){if(!PV.open)return;PV.open=false;const el=$('preview');el.hidden=true;el.innerHTML=''}
function renderPreview(){const el=$('preview');if(!PV.open||!S){el.hidden=true;return}
  const e=exOf(PV.id);const x=previewX();const tt=coachTimerText();const live=PL.open&&!PL.end;const mine=x&&(PV.i==null||PV.i===S.n);
  const facts=[];if(x){const [lo,hi]=range(x.e,x.p);facts.push([`${x.p.s} × ${lo}–${hi}`,tr(['sets','ست'])+' × '+unitLabel(x.e),1])}
  facts.push([esc(tr(EQL[e.eq])),tr(['equipment','وسیله'])]);if(x&&x.e.lv)facts.push([`${x.e.lv}/${x.e.max}`,tr(['level','سطح']),1]);
  el.innerHTML=`<div class="layer-in"><div class="ptop"><button class="btn" data-act="pvclose">${ic('close')} ${tr(['Close','بستن'])}</button><span class="grow small muted cotag">${ic('expand')} ${tr(['Preview','پیش‌نمایش'])}</span><span class="tag good cotimer" id="pvtimer" ${tt?'':'hidden'}>${tt}</span></div>
   <h1 class="cohead">${esc(e.n)}</h1>${vidBtn(e,'btn wide vidbtn')}${exFigBig(PV.id)}
   <div class="pvfacts" id="pvfacts">${facts.map(f=>`<div class="stat${f[2]?' num':''}"><b>${f[0]}</b><span>${f[1]}</span></div>`).join('')}</div>
   ${COACH_EX[PV.id]?`<button class="btn huge primary" data-act="coach" data-id="${PV.id}"${mine?` data-k="${PV.key}"`:''}>${ic('coach')} ${tr(['Coach: show me how','مربی: نشانم بده چطور'])}</button>`:''}
   <div class="cues"><b>${tr(['How to do it','روش انجام'])}</b><ul>${e.cues.map(cu=>`<li>${esc(cu)}</li>`).join('')}</ul></div>
   ${mine&&!live?`<button class="btn wide" data-act="pvstart" data-k="${PV.key}">${ic('play')} ${tr(['Do this exercise now','همین حالا این حرکت را انجام بده'])}</button>`:''}
   <p class="small muted" style="text-align:center">${live?tr(['This is only a preview. Your current set and timer carry on.','این فقط پیش‌نمایش است. ست فعلی و زمان‌سنج شما ادامه دارد.']):tr(['This is only a preview. Nothing is changed.','این فقط پیش‌نمایش است. چیزی تغییر نمی‌کند.'])}</p></div>`;
  digitize(el)}

/* ---------- taps that belong to the programme views; returns true when it handled the tap ---------- */
function viewAct(a,t,v){
  if(a==='pv'||a==='go'){closeSheet();go(v);return true}
  if(a==='day'){if(t.dataset.d===today()&&pview!=='today'&&schedule(today(),today())[today()].kind==='plan'){go('today');return true}daySheet(t.dataset.d);return true}
  if(a==='mnav'){const M=monthSpan(monthAt||today());monthAt=v==='0'?null:v==='1'?addDays(M.first,M.len):addDays(M.first,-1);if(monthAt){const N=monthSpan(monthAt);if(today()>=N.first&&today()<=N.last)monthAt=null}render();return true}
  if(a==='preview'){openPreview(t.dataset.id,t.dataset.k,t.dataset.i);return true}
  if(a==='pvclose'){closePreview();return true}
  if(a==='pvstart'){const k=t.dataset.k;closePreview();openPlayer(k);return true}
  if(a==='dayplay'){closeSheet();openPlayer();return true}
  return false}
