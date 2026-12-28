/* Iron Years: the daily habit and the feeling of achievement (version 4.1).
   Day streak, small wins, earned badges, and the feedback after a finished set.
   Loaded before app.js. Nothing here runs until the app has started, so it can use everything app.js defines. */
'use strict';

/* ---------- day streak ----------
   A day counts when a workout was finished, an activity was logged or the small win was done.
   One inactive day in a week (Monday to Sunday) is forgiven; a second one ends the streak.
   A day that is not over yet is never a missed day: until something is done today, the streak is counted up to yesterday. */
function activeDays(){const A=new Set();if(!S)return A;(S.log||[]).forEach(l=>{if(l&&l.d)A.add(l.d)});(S.acts||[]).forEach(a=>{if(a&&a.d)A.add(a.d)});(S.wins||[]).forEach(w=>{if(w&&w.d)A.add(w.d)});return A}
function streakTo(end,A){let first=null;A.forEach(x=>{if(first===null||x<first)first=x});if(first===null)return 0;
  let n=0,d=end;const used={};
  while(d>=first){if(A.has(d))n++;else{const w=weekKey(d);if(used[w])break;used[w]=1}d=addDays(d,-1)}
  return n}
function dayStreak(){if(!S)return 0;const A=activeDays();const t=today();return streakTo(A.has(t)?t:addDays(t,-1),A)}
function longestStreak(){const A=activeDays();let best=0;A.forEach(d=>{const n=streakTo(d,A);if(n>best)best=n});return best}
const todayCounts=()=>activeDays().has(today());
/* What today is in the plan: 'plan' (a workout is due), 'done' (trained today) or 'rest'. */
function todayKind(){try{const t=today();return schedule(t,t)[t].kind}catch(e){return 'plan'}}

/* Keeps the longest streak and the earned badges. Called on every save: a badge that was earned stays earned. */
function habitSync(){if(!S||!S.profile)return;
  try{const n=dayStreak();if(!(S.bestDays>0))S.bestDays=Math.max(n,longestStreak());else if(n>S.bestDays)S.bestDays=n}catch(e){}
  if(!S.badges||typeof S.badges!=='object')S.badges={};
  BADGES.forEach(b=>{try{if(!S.badges[b[0]]&&b[4](S))S.badges[b[0]]=today()}catch(e){}})}
function badgeOn(b){if(S.badges&&S.badges[b[0]])return true;try{return !!b[4](S)}catch(e){return false}}

/* ---------- the day strip at the top of Today: streak, best streak, this week's seven days ---------- */
function weekDots(){const t=today(),wk=weekKey(t),A=activeDays();let on=0;
  const cells=[0,1,2,3,4,5,6].map(k=>{const d=addDays(wk,k);const a=A.has(d);if(a)on++;return `<span class="wd ${a?'on':d===t?'now':d<t?'off':'next'}"><i>${a?ic('check'):''}</i><em>${esc(weekdayName(d,'narrow'))}</em></span>`}).join('');
  return `<div class="wdots" role="img" aria-label="${tr([`${on} of 7 days active this week`,`${nf(on)} روز فعال از ۷ روز این هفته`])}">${cells}</div>`}
function dayStrip(){const n=dayStreak(),best=Math.max(S.bestDays||0,n),on=todayCounts(),kind=todayKind();
  const what=kind==='rest'?tr(['Rest day: a walk or a small win','روز استراحت: یک پیاده‌روی یا قدم کوچک']):tr(['A workout, a walk or a small win','یک تمرین، پیاده‌روی یا قدم کوچک']);
  const line=on?tr(['Today counts. Well done.','امروز حساب شد. آفرین.'])
    :n>0?what+' '+tr(['keeps your streak going.','روزهای پیاپی شما را ادامه می‌دهد.'])
    :best>0?what+' '+tr(['starts a new streak today.','امروز شروع تازه‌ای است.'])
    :what+' '+tr(['starts your streak today.','شروع روزهای پیاپی شماست.']);
  return `<section class="card daystrip" id="daystrip" data-kind="${on?'counted':kind}"><div class="dayrow1"><div class="streak${n>0?' lit':''}"><span class="flamebox">${ic('flame')}</span><div><b id="streaknum">${n}</b><span>${tr(n===1?['day in a row','روز پیاپی']:['days in a row','روز پیاپی'])}</span></div></div>${weekDots()}</div>
   <div class="spread small muted"><span id="streakline">${on?ic('check')+' ':''}${line}</span><span class="tiny" id="streakbest">${tr(['Best','بهترین'])}: ${best}</span></div></section>`}

/* ---------- small wins: one tiny task a day ---------- */
let WINOFF=0;
function winsAllowed(){const A=areas(),C=conds(),gentle=healthLevel()==='clearance';
  return WINS.filter(w=>{const r=w[4]||{};if(gentle&&!r.gentle)return false;if(r.no&&r.no.some(a=>A.includes(a)))return false;if(r.cond&&r.cond.some(c=>C.includes(c)))return false;return true})}
function winToday(){const L=winsAllowed();if(!L.length)return null;const day=Math.floor(parse(today())/864e5);return L[(day+WINOFF)%L.length]}
const winDone=()=>(S.wins||[]).some(w=>w&&w.d===today());
function winCard(){if(!S||!S.profile||todayCounts())return '';const w=winToday();if(!w)return '';
  return `<section class="card win" id="wincard"><div class="eyebrow">${ic('sparkle')} ${tr(["Today's small win",'قدم کوچک امروز'])} · ${tr([`about ${w[3]} min`,`حدود ${w[3]} دقیقه`])}</div>
   <div class="winrow"><span class="picbox">${ic(w[1])}</span><h3>${esc(tr(w[2]))}</h3></div>
   <div class="row"><button class="btn good" data-act="windone" data-k="${w[0]}">${ic('check')} ${tr(['I did it','انجام دادم'])}</button><button class="btn" data-act="winnext">${ic('shuffle')} ${tr(['Another idea','پیشنهاد دیگر'])}</button></div></section>`}
/* One small win a day. A walking or balance task is also written to the activity log, so it shows in the weekly rings. */
function doWin(k){if(!S||winDone())return false;const w=WINS.find(x=>x[0]===k);if(!w)return false;if(!Array.isArray(S.wins))S.wins=[];
  S.wins.push({d:today(),k});const r=w[4]||{};if(r.act)S.acts.push({d:today(),type:r.act[0],min:r.act[1],win:1});return true}

/* ---------- feedback after a finished set: a burst where the finger was, a short sound, a short vibration ---------- */
let TAPXY=null;
document.addEventListener('pointerdown',e=>{TAPXY={x:e.clientX,y:e.clientY,at:Date.now()}},true);
function motionOK(){try{return !!(S&&S.ui&&S.ui.motion)&&!matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}
function burst(big){if(!motionOK())return;const p=TAPXY&&Date.now()-TAPXY.at<1500?TAPXY:{x:innerWidth/2,y:innerHeight*.6};const n=big?16:10;
  const el=document.createElement('div');el.className='burst'+(big?' big':'');el.setAttribute('aria-hidden','true');el.style.left=p.x+'px';el.style.top=p.y+'px';
  el.innerHTML='<b></b>'+Array.from({length:n},(_,i)=>`<i style="transform:rotate(${Math.round(360*i/n+(i%2?9:-9))}deg)"><u style="background:var(${['--gold','--good','--accent','--accent2'][i%4]})"></u></i>`).join('');
  document.body.appendChild(el);setTimeout(()=>el.remove(),900)}
const DING={set:[784,1175],ex:[659,880,1319],win:[880,1319],tick:[988]};
function ding(kind){try{if(S.ui.sound&&AC)(DING[kind]||DING.tick).forEach((f,i)=>tone(f,i*.09,.24,.2))}catch(e){}
  try{if(S.ui.vibe&&navigator.vibrate)navigator.vibrate(kind==='ex'?[40,50,40]:30)}catch(e){}}
function cheer(kind){ding(kind);if(kind!=='tick')burst(kind==='ex')}

/* Set pips: one dot per set of the exercise. on = done, cur = the set being done now. */
function pips(total,isOn,cur){return `<span class="pips" aria-hidden="true">${Array.from({length:total},(_,i)=>`<i class="${isOn(i)?'on':i===cur?'cur':''}"></i>`).join('')}</span>`}
/* The top of the rest screen: a tick, which set was finished, and the coach's praise. */
function setDoneBanner(){const L=PL.last;if(!L)return `<div class="encour pop">${esc(PL.enc||'')}</div>`;
  const head=L.exDone?tr(['Exercise complete!','این حرکت تمام شد!']):tr([`Set ${L.i+1} of ${L.total} done`,`ست ${L.i+1} از ${L.total} انجام شد`]);
  return `<div class="setdone pop${L.exDone?' big':''}" id="setdone"><span class="tickring">${ic('check')}</span><div class="setdonetext"><b>${head}</b><span class="encour">${esc(PL.enc||'')}</span></div></div>${pips(L.total,i=>i<=L.i||L.exDone,-1)}`}
/* The streak on the finish screen. */
function finishStreak(){const n=dayStreak();return `<div class="card finstreak" id="finstreak"><div class="streak lit"><span class="flamebox">${ic('flame')}</span><div><b>${n}</b><span>${tr(n===1?['day in a row','روز پیاپی']:['days in a row','روز پیاپی'])}</span></div></div>${weekDots()}</div>`}
