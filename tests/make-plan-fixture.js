/* Saves a fingerprint of the plans a given version builds for every single goal, so later versions can prove
   that a person with one goal still gets the same plan. Used by v41.js.
   Usage: node make-plan-fixture.js <folder with that version of the app> <output.json>
   Example: git worktree add /tmp/iy400 v4.0.0 && node make-plan-fixture.js /tmp/iy400 fixtures/plans-v4.0.0.json */
'use strict';
const fs=require('fs'),crypto=require('crypto');
const {loadApp}=require('./harness');
const GOALS=['independent','health','muscle','strength','lean','power','mobility'];
const CASES=[];for(const goal of GOALS)for(const mins of [20,30,45,60,75])for(const days of [3,4])for(const who of [['30','exp'],['60','new']])CASES.push({goal,mins,days,age:who[0],exp:who[1]});
const SESSIONS=[0,1,2,3,11,23];
function planHash(root,c){const a=loadApp({root,lang:'en',now:'2026-12-16T10:00:00'});a.w.__c=c;
  a.ev(`(function(c){OB.lang='en';Object.assign(OB.profile,{name:'T',age:c.age,exp:c.exp,goal:c.goal,days:c.days,mins:c.mins,coach:'calm'});OB.profile.eq={band:true,kb:true,trx:true,bar:true};OB.profile.kbs=[8,12,16];finishOB()})(window.__c)`);
  const s=a.ev(`JSON.stringify(${JSON.stringify(SESSIONS)}.map(i=>plan(i).secs.map(s=>[s.id,s.min,(s.ex||[]).map(x=>[x.key,x.pat,x.e.id,x.p.s,x.p.lo,x.p.hi,x.p.rir,x.p.rest]),s.fin?s.fin.n[0]:0])))`);
  const err=a.errors.slice();a.close();if(err.length)throw new Error(err[0]);return crypto.createHash('sha1').update(s).digest('hex').slice(0,16)}
module.exports={CASES,planHash};
if(require.main===module){const [root,out]=process.argv.slice(2);if(!root||!out){console.error('usage: node make-plan-fixture.js <app folder> <output.json>');process.exit(1)}
  const a=loadApp({root,lang:'en'});const version=a.ev('VERSION');a.close();
  fs.writeFileSync(out,JSON.stringify({version,made:new Date().toISOString().slice(0,10),sessions:SESSIONS,plans:CASES.map(c=>Object.assign({},c,{hash:planHash(root,c)}))},null,0));
  console.log('saved',out,'from version',version,'-',CASES.length,'plans');process.exit(0)}
