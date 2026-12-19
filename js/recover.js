/* Iron Years: the cooldown that follows today's workout, and things to do while resting (4.3).
   Data and the rules that choose from it. Nothing here draws a screen.
   Rule for all texts: [English, Farsi]; Farsi strings contain no Latin letters, English strings no Persian letters. */
'use strict';

/* ---------- cooldown stretches ----------
   id: [name, muscle groups it stretches (the first is its main target), seconds, 2 = each side | 1 = once, sore areas that rule it out]
   The muscle names are the 15 groups of js/muscles.js. Every group has at least two stretches, so the cooldown can change
   from one session to the next. Everything is done with a chair, a wall, a step or a door frame: no equipment. */
const STRETCHES={
 chest_door:[['Chest stretch in a door frame','کشش سینه در چارچوب در'],['chest','shoulders','biceps'],30,2,['shoulders']],
 chest_clasp:[['Hands clasped behind your back, lift them gently','دست‌ها را پشت کمر قلاب کنید و آرام بالا ببرید'],['chest','shoulders','biceps'],30,1,['shoulders']],
 biceps_wall:[['Palm on a wall behind you, turn your body away','کف دست روی دیوار پشت سر، بدن را به سمت مخالف بچرخانید'],['biceps','chest','forearms'],30,2,['shoulders']],
 tri_over:[['Triceps stretch, elbow behind your head','کشش پشت بازو، آرنج پشت سر'],['triceps','lats'],30,2,['shoulders']],
 cross_arm:[['Arm across your chest, hug it in','یک دست را جلوی سینه بیاورید و با دست دیگر نزدیک کنید'],['shoulders','upperback','triceps'],30,2,[]],
 upper_hug:[['Upper back stretch, hugging yourself','کشش بالای پشت با بغل کردن خود'],['upperback','shoulders'],30,1,[]],
 neck_side:[['Neck side stretch, ear towards the shoulder','کشش کناری گردن، گوش به سمت شانه'],['upperback'],20,2,[]],
 lat_reach:[['Hold a door frame and lean your hips away','چارچوب در را بگیرید و لگن را به سمت مخالف ببرید'],['lats','obliques','shoulders'],30,2,['shoulders']],
 child:[['Kneel, sit back on your heels and reach your arms long','زانو بزنید، روی پاشنه‌ها بنشینید و دست‌ها را به جلو بکشید'],['lats','lowerback','shoulders'],40,1,['knees']],
 forearm_up:[['Arm straight, palm up, ease the fingers back','دست صاف، کف دست رو به بالا، انگشتان را آرام به عقب بکشید'],['forearms','biceps'],20,2,['wrists']],
 forearm_down:[['Arm straight, palm down, ease the hand towards you','دست صاف، کف دست رو به پایین، دست را آرام به سمت خود بکشید'],['forearms'],20,2,['wrists']],
 quad_chair:[['Front of thigh stretch holding a chair','کشش جلوی ران با گرفتن صندلی'],['quads','hips'],30,2,['knees']],
 hip_kneel:[['Half-kneeling hip stretch, hips forward','کشش لگن با یک زانو روی زمین، لگن به جلو'],['quads','hips'],30,2,['knees']],
 hip_stand:[['Step one foot back, tuck your hips under, hold a chair','یک پا را عقب بگذارید، لگن را زیر بدن جمع کنید و صندلی را بگیرید'],['hips','quads','calves'],30,2,[]],
 ham_step:[['Back of thigh stretch with a heel on a step','کشش پشت ران با پاشنه روی پله'],['hamstrings','calves'],30,2,[]],
 ham_chair:[['Sit on a chair, one leg straight, lean forward with a long back','روی صندلی بنشینید، یک پا صاف، با کمر کشیده به جلو خم شوید'],['hamstrings','lowerback'],30,2,[]],
 calf_wall:[['Calf stretch against a wall','کشش ساق کنار دیوار'],['calves'],30,2,[]],
 calf_step:[['Heel hanging off a step, holding the rail','پاشنه بیرون از پله، نرده را بگیرید'],['calves'],30,2,[]],
 glute_four:[['Sit on a chair, ankle on the other knee, lean forward','روی صندلی بنشینید، مچ پا روی زانوی دیگر، به جلو خم شوید'],['glutes','hips'],30,2,['hips']],
 knee_hug:[['Lie on your back and hug one knee to your chest','به پشت دراز بکشید و یک زانو را به سینه نزدیک کنید'],['glutes','lowerback','hips'],30,2,[]],
 cat_cow:[['On hands and knees, round and arch your back slowly','چهار دست و پا، کمر را آرام گرد و گود کنید'],['lowerback','abs'],40,1,['wrists','knees']],
 sphinx:[['Lie face down and rest up on your forearms','رو به زمین دراز بکشید و روی ساعدها بالا بیایید'],['abs','hips'],30,1,['back']],
 tall_reach:[['Stand tall, reach both arms up and lean back a little','صاف بایستید، هر دو دست را بالا بکشید و کمی به عقب متمایل شوید'],['abs','lats'],20,1,['back']],
 side_bend:[['Standing side bend, one arm overhead','خم شدن به پهلو در حالت ایستاده، یک دست بالای سر'],['obliques','lats'],20,2,[]],
 twist_chair:[['Sit on a chair and turn to look behind you','روی صندلی بنشینید و بچرخید تا پشت سر را ببینید'],['obliques','lowerback'],20,2,[]]
};
const COOL_BREATH=['1 minute slow breathing: in for 4, out for 6','۱ دقیقه تنفس آرام: دم ۴ شماره، بازدم ۶ شماره'];
/* How many stretches a cooldown has, by its minutes. Up to three more are added, only if a trained muscle would otherwise be left out. */
const coolBase=min=>min<=3?3:min<=5?4:5;
const COOL_MAX=8;
const coolMax=base=>Math.min(COOL_MAX,base+3);
function stretchText(id,hold){const s=STRETCHES[id];const h=hold||s[2];return [s[0][0]+', '+h+' seconds'+(s[3]===2?' each side':''),s[0][1]+'، '+h+' ثانیه'+(s[3]===2?' هر سمت':'')]}

/* The muscle groups a session trains: main muscles (with how often), then supporting ones.
   Once sets have been logged, only the exercises that were really done count. */
function trainedGroups(pl,c){let xs=pl.secs.flatMap(s=>s.ex||[]);
  if(c&&c.sets){const done=xs.filter(x=>{const st=c.sets[x.key];return st&&(st.reps||[]).some(v=>v!=null&&v>0)});if(done.length)xs=done}
  const main={},sup={};xs.forEach(x=>{const m=musclesOf(x.e.id);m.main.forEach(k=>main[k]=(main[k]||0)+(x.p&&x.p.s||1));m.sup.forEach(k=>sup[k]=(sup[k]||0)+1)});
  Object.keys(main).forEach(k=>delete sup[k]);
  return{main:Object.keys(main).sort((a,b)=>main[b]-main[a]),sup:Object.keys(sup).sort((a,b)=>sup[b]-sup[a]),w:main}}
/* Chooses the stretches. groups: from trainedGroups. o: {n: how many, recent: [ids of the last session, ids of the one before],
   no: sore areas, seed: session number}. Every main muscle gets a stretch before any muscle gets a second one,
   stretches used in the last two sessions are avoided where another one does the same job, and no stretch is chosen
   whose main target was not trained. The same input always gives the same list. */
const COOL_MEMO=new Map();
function chooseStretches(groups,o){o=o||{};const key=JSON.stringify([groups.main,groups.sup,o.n,o.recent,o.no,o.seed]);let v=COOL_MEMO.get(key);if(!v){if(COOL_MEMO.size>200)COOL_MEMO.clear();v=chooseStretches0(groups,o);COOL_MEMO.set(key,v)}return v.slice()}
function chooseStretches0(groups,o){const recent=o.recent||[];const no=o.no||[];const seed=o.seed||0;
  const ok=Object.keys(STRETCHES).filter(id=>!STRETCHES[id][4].some(a=>no.includes(a)));
  const trained=new Set(groups.main.concat(groups.sup));const base=Math.max(1,o.n||4);const max=coolMax(base);
  const turn=id=>{let h=seed*7+3;for(let i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))%9973;return h/9973};
  /* Variety must never cost a muscle its stretch: if avoiding recent stretches leaves a main muscle out, the choice is made again
     with less weight on variety, and at last with none. */
  let res=null;for(const ps of [1,0.6,0.3,0]){res=pickRun(ps);if(res.all)break}
  /* Picking one good stretch at a time can still miss a muscle when a long session trains nearly all of them.
     Then the smallest set of stretches that reaches every main muscle is searched for, the least recently used one among equals. */
  if(!res.all){const c=smallestCover();if(c)res={picked:c,all:true}}
  /* upper body first, then down the body: an order that is easy to follow */
  const ORD=['upperback','shoulders','chest','biceps','triceps','forearms','lats','obliques','abs','lowerback','hips','glutes','quads','hamstrings','calves'];
  return res.picked.sort((a,b)=>ORD.indexOf(STRETCHES[a][1][0])-ORD.indexOf(STRETCHES[b][1][0]));
  function smallestCover(){const penOf=id=>((recent[0]||[]).includes(id)?2:0)+((recent[1]||[]).includes(id)?1:0);const mainSet=new Set(groups.main);
    const cand=ok.filter(id=>STRETCHES[id][1].some(g=>mainSet.has(g))&&trained.has(STRETCHES[id][1][0]));let best=null,bestCost=1e9,steps=0;
    (function go(need,chosen,cost){if(++steps>60000)return;if(!need.length){if(chosen.length*100+cost<bestCost){bestCost=chosen.length*100+cost;best=chosen.slice()}return}
      if(chosen.length>=max||(chosen.length+1)*100+cost>=bestCost)return;
      /* branch on the waiting muscle that the fewest stretches reach */
      let g=null,opts=null;need.forEach(x=>{const o=cand.filter(id=>!chosen.includes(id)&&STRETCHES[id][1].includes(x));if(!opts||o.length<opts.length){g=x;opts=o}});
      opts.sort((a,b)=>STRETCHES[b][1].filter(x=>need.includes(x)).length-STRETCHES[a][1].filter(x=>need.includes(x)).length||penOf(a)-penOf(b)||turn(b)-turn(a));
      opts.forEach(id=>{chosen.push(id);go(need.filter(x=>!STRETCHES[id][1].includes(x)),chosen,cost+penOf(id));chosen.pop()})})(groups.main.slice(),[],0);
    return best}
  function pickRun(ps){const need=new Set(groups.main);const picked=[];let all=true;
  const pen=id=>ps*(((recent[0]||[]).includes(id)?2.5:0)+((recent[1]||[]).includes(id)?1.25:0));
  /* three points for every muscle still waiting that the stretch reaches, one more if it is the stretch's own main target */
  const score=id=>{const t=STRETCHES[id][1];let v=0;t.forEach((g,i)=>{if(need.has(g))v+=i===0?4:3});return v};
  while(picked.length<max){
    const open=ok.filter(id=>!picked.includes(id)&&groups.main.includes(STRETCHES[id][1][0]));
    let best=null,bv=-1e9;open.forEach(id=>{const sc=score(id);if(need.size&&sc<=0)return;const v=sc-pen(id)+turn(id)*0.5;if(v>bv){bv=v;best=id}});
    if(need.size&&best){picked.push(best);STRETCHES[best][1].forEach(g=>need.delete(g));continue}
    if(need.size){/* a main muscle whose own stretches are all ruled out: take any allowed stretch that reaches it */
      const any=ok.filter(id=>!picked.includes(id)&&STRETCHES[id][1].some(g=>need.has(g))).sort((a,b)=>pen(a)-pen(b)||turn(b)-turn(a))[0];
      if(any){picked.push(any);STRETCHES[any][1].forEach(g=>need.delete(g));continue}
      all=false;need.clear();continue}
    if(picked.length>=base)break;
    /* every main muscle is covered: fill up with a second stretch for the most-worked muscles, then the supporting ones */
    const order=groups.main.concat(groups.sup);const rest=ok.filter(id=>!picked.includes(id)&&trained.has(STRETCHES[id][1][0]));
    if(!rest.length){/* nothing left that is made for a trained muscle: any allowed stretch that still reaches one */
      const far=ok.filter(id=>!picked.includes(id)&&STRETCHES[id][1].some(g=>trained.has(g))).sort((a,b)=>pen(a)-pen(b)||turn(b)-turn(a))[0];
      if(!far)break;picked.push(far);continue}
    rest.sort((a,b)=>(order.indexOf(STRETCHES[a][1][0])+pen(a)*2)-(order.indexOf(STRETCHES[b][1][0])+pen(b)*2)||turn(b)-turn(a));picked.push(rest[0])}
  if(need.size)all=false;return{picked,all}}}
/* The cooldown of a session: slow breathing, then the stretches. Returns {list: texts for the checklist, items: one entry per
   line with the stretch id and the muscles it is for (null for the breathing), ids}. A cooldown that needed extra stretches
   to reach every muscle uses shorter holds, so it stays within its minutes. */
function coolList(ids,min){const base=coolBase(min);const cap=ids.length>base?(min<=3||ids.length>base+1?15:20):60;const hold=id=>Math.min(STRETCHES[id][2],cap);
  return{ids,list:[COOL_BREATH].concat(ids.map(id=>stretchText(id,hold(id)))),items:[null].concat(ids.map(id=>({id,m:STRETCHES[id][1].slice()})))}}
function coolFor(pl,c,min,i){
  if(c&&Array.isArray(c.cool)&&c.cool.every(id=>STRETCHES[id]))return coolList(c.cool,min);
  const ids=chooseStretches(trainedGroups(pl,c),{n:coolBase(min),recent:S.coolLast||[],no:areas(),seed:i==null?S.n:i});
  return coolList(ids,min)}
/* the muscles one cooldown line is for, in words */
function stretchFor(it){return it?it.m.map(k=>MUSCLES[k][LI()]).join(sep()):''}

/* ---------- active rest: something useful to do between exercises ----------
   id: [exercise it is (an id of EXD, so it has a name, a figure, muscles and health rules), unit 's' or 'reps',
        suggested amount for a newcomer / some experience / experienced, uses the grip, steadies only (balance, allowed during medical clearance)]
   dead_hang is not a workout exercise, so its texts are here. */
const AREST={
 plank:['plank','s',[20,30,45],false,false],
 dead_hang:[null,'s',[10,20,30],true,false],
 sideplank:['sideplank','s',[15,20,30],false,false],
 wall_sit:['wall_sit','s',[20,30,45],false,false],
 hip_bridge:['hip_bridge','reps',[8,10,12],false,false],
 calf2:['calf2','reps',[8,12,15],false,false],
 bird_dog:['bird_dog','reps',[5,6,8],false,false],
 hollow:['hollow','s',[15,20,30],false,false],
 suitcase:['suitcase','s',[20,30,40],true,false],
 sl_stand:['sl_stand','s',[15,20,30],false,true],
 sl_stand_sup:['sl_stand_sup','s',[15,20,30],false,true],
 tandem_stand:['tandem_stand','s',[15,20,30],false,true]
};
const AREST_OWN={dead_hang:{n:['Hang from the bar','آویزان شدن از میله'],eq:'bar',no:['shoulders'],
  tip:['Step down before your grip gives out.','پیش از آنکه دست‌ها رها شوند پایین بیایید.']}};
const arName=id=>{const o=AREST_OWN[id];if(o)return o.n[LI()];const e=EXD[AREST[id][0]];return e?e[2+LI()]:id};
const arUnit=id=>AREST[id][1]==='s'?tr(['seconds','ثانیه']):tr(['reps','تکرار']);
const arMuscles=id=>musclesOf(AREST[id][0]||id);
/* the id whose figure is shown for an option */
const arFig=id=>AREST[id][0]||id;
const arEq=id=>{const o=AREST_OWN[id];return o?o.eq:EXD[AREST[id][0]][0]};
/* the last amount this person logged for an option, or the suggestion for their experience */
function arAmount(id){const h=(S.xlast||{})[id];if(h>0)return h;return AREST[id][2][Math.min(2,expIx())]}
/* does an exercise need a firm grip (hanging, rows, carries, swings)? */
function needsGrip(e){if(!e)return false;const m=musclesOf(e.id);return m.main.includes('forearms')||m.sup.includes('forearms')||['bar','barkb'].includes(e.eq)}
/* One to three options for the rest before the next exercise (nx) and after the one just done (prev), or none.
   Never one that works the next exercise's main muscles, or the grip if the next exercise needs it; only with equipment
   the person has; never one their health answers rule out. While a doctor's clearance is pending, only steadying holds. */
function restOptions(nx,prev,turn){if(!S||!S.ui||S.ui.arest===false||!nx)return [];
  const X=excluded();const sore=areas();const gentle=healthLevel()==='clearance';const nm=musclesOf(nx.id);const pm=prev?musclesOf(prev.id).main:[];const grip=needsGrip(nx);
  const unsteady=hasCond('balance');
  const ok=Object.keys(AREST).filter(id=>{const a=AREST[id];const own=AREST_OWN[id];
    if(a[0]&&(!EXD[a[0]]||X.has(a[0])))return false;if(a[0]===nx.id||(prev&&a[0]===prev.id))return false;
    if(own&&own.no.some(z=>sore.includes(z)))return false;if(!has(arEq(id)))return false;
    if(gentle&&!a[4])return false;if(id==='sl_stand'&&unsteady)return false;if(id==='sl_stand_sup'&&!unsteady&&!gentle)return false;
    if(id==='suitcase'&&mods().noEq)return false;
    const m=arMuscles(id).main;if(m.some(k=>nm.main.includes(k)))return false;if(a[3]&&grip)return false;return true});
  const used=(S.xcount||{});const t=turn||0;
  const val=id=>{const m=arMuscles(id).main;return (m.some(k=>pm.includes(k))?-3:0)+(m.some(k=>nm.sup.includes(k))?-1.5:0)+Math.min(2,used[id]||0)+(id==='plank'||id==='dead_hang'?1:0)+(((t*5+id.length*3)%7)/7)};
  const out=ok.sort((a,b)=>val(b)-val(a));
  /* a varied choice: at most one steadying hold among the three, and not two options for the same muscle while another kind is left */
  const res=[];let steady=0;const first=id=>arMuscles(id).main[0];
  out.forEach(id=>{if(res.length>=3)return;if(res.some(r=>first(r)===first(id)))return;if(AREST[id][4]){if(steady&&!gentle)return;steady++}res.push(id)});
  out.forEach(id=>{if(res.length>=3||res.includes(id))return;if(AREST[id][4]&&steady&&!gentle)return;if(AREST[id][4])steady++;res.push(id)});return res}
/* Writes an extra to today's session. Tapping the same option again in the same rest changes its amount. */
function logExtra(id,v,at){const c=cur();c.extras=c.extras||[];const k=at==null?PL.idx:at;const e=c.extras.find(x=>x.id===id&&x.at===k);
  if(e)e.v=v;else c.extras.push({id,v,at:k});S.xlast=S.xlast||{};S.xlast[id]=v;save();return e||c.extras[c.extras.length-1]}
function dropExtra(id,at){const c=cur();c.extras=(c.extras||[]).filter(x=>!(x.id===id&&x.at===(at==null?PL.idx:at)));save()}
/* "Plank 30 seconds" for the summary and the history */
function extraText(x){if(!AREST[x.id])return '';return arName(x.id)+' '+x.v+' '+(AREST[x.id][1]==='s'?tr(['seconds','ثانیه']):tr(['reps','تکرار']))}
/* the extras of one finished session, added up per option */
function sumExtras(list){const o={};(list||[]).forEach(x=>{if(AREST[x.id]&&x.v>0)o[x.id]=(o[x.id]||0)+(+x.v)});return Object.keys(o).map(id=>({id,v:o[id]}))}
if(typeof module!=='undefined'&&module.exports)module.exports={STRETCHES,AREST,AREST_OWN,chooseStretches,coolBase,coolMax,COOL_MAX};
