/* Saves what a given version of the app stores on a phone, so later versions can prove they upgrade it safely.
   Usage: node make-fixture.js <folder with that version of the app> <output.json>
   Example for the next release:  git worktree add /tmp/iy310 v3.1.0 && node make-fixture.js /tmp/iy310 fixtures/v3.1.0.json */
'use strict';
const fs=require('fs');
const {loadApp}=require('./harness');
const [root,out]=process.argv.slice(2);
if(!root||!out){console.error('usage: node make-fixture.js <app folder> <output.json>');process.exit(1)}

const a=loadApp({root,lang:'en'});
const version=a.ev('VERSION');
const workout=`(function(n){openPlayer();let logged=0;
  for(let i=0;i<400&&PL.open&&!PL.end;i++){const {s}=curStep();
    if((typeof inRest==='function'?inRest():PL.rest>0||PL.effOnly)){PL.rest=0;PL.effKey=null;PL.effOnly=false;advance();continue}
    if(s.t==='set'){if(n&&logged>=n)break;logSet(s,suggest(s.x,s.i));logged++}
    else{cur().secDone[s.sec.id]=true;save();advance()}}
  if(!n&&!PL.end)finishWorkout();closePlayer()})`;

/* Person 1: English, older, health answers, tough coach, large text, a PIN, two targets (one reached), one finished workout and one half done.
   From 4.1 also three goals and a small win. */
a.ev(`OB.lang='en';Object.assign(OB.profile,{name:'Maryam',age:'60',exp:'new',goal:GOALS[0][0],ms:['chair','oneleg'],days:3,mins:30,coach:'tough',lim:['knees']});
  OB.profile.health.q={heart:true,joint:true};OB.profile.health.cond=['bp','arthritis'];OB.profile.eq.band=true;
  OB.ui.skin='ocean';OB.ui.size='l';OB.ui.tap='big';OB.ui.gym=true;OB.voice.on=true;OB.voice.rate=0.8;OB.voice.uri='Test English Voice';
  finishOB();`);
a.ev(workout+'(0)');
a.ev(`S.tests.push({d:today(),k:'chair30',v:15});S.acts.push({d:today(),type:'walk',min:30});checkMilestones();save();`);
a.ev(workout+'(3)');
/* from 4.1: a second and a third goal, and today's small win */
a.ev(`if(typeof goalsOf==='function'){S.profile.goals=[S.profile.goal,'mobility','health'];syncGoals(S.profile);const w=winToday();if(w)doWin(w[0]);save()}`);
a.ev(`D.profiles.find(p=>p.id===S.id).pin=hashPin('1234',S.id);saveDevice();`);
const backup=a.ev('backupCode()');
const first=a.ev('S.id');

/* Person 2: Farsi, younger, more equipment, cheerful coach, two targets. From 4.1 also two goals and a target with his own number. */
a.ev(`save();newPerson();OB.lang='fa';Object.assign(OB.profile,{name:'رضا',age:'30',exp:'exp',goal:GOALS[1][0],ms:['pushup20','weeks12'],days:4,mins:45,coach:'cheer'});
  OB.profile.eq.kb=true;OB.profile.eq.trx=true;OB.profile.eq.bar=true;OB.profile.kbs=[8,12,16];OB.ui.skin='day';OB.voice.on=false;
  finishOB();`);
a.ev(workout+'(0)');
/* from 4.1: two goals, and a target with a number of his own */
a.ev(`if(typeof goalsOf==='function'){S.profile.goals=[S.profile.goal,'strength'];syncGoals(S.profile);S.profile.ms=['pushup20','pullupsN'];S.profile.msT=Object.assign({},S.profile.msT,{pullupsN:12});S.msAt=Object.assign({},S.msAt,{pullupsN:{d:today(),n:S.n}});checkMilestones()}`);
a.ev('save()');

if(a.errors.length){console.error(a.errors.join('\n'));process.exit(1)}
fs.writeFileSync(out,JSON.stringify({version,made:new Date().toISOString().slice(0,10),people:{first,second:a.ev('S.id')},pin:'1234',backup,storage:a.storage()},null,1));
console.log('saved',out,'from version',version,'-',Object.keys(a.storage()).length,'stored items');
a.close();
