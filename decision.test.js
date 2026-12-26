const test = require('node:test');
const assert = require('node:assert/strict');
const planWeek = require('./decision');
const [base] = require('./products');

function choose(changes={}, events=[], days=0) {
  const profile={...base.accounts.qa,...changes};
  const p={...base,accounts:{qa:profile}};
  return planWeek(p,[{acc:{id:'qa'},s:{total:42,tier:'Act now'}}],
    events.map(([code,ago])=>({code,ago,acc:'qa'})),days)[0];
}
test('urgent signals cannot override restrictions',()=>{
  for(const flag of [{hold:'Wait'},{suppressed:true},{workflow:false}])
    assert.equal(choose(flag,[['S2',0]]).task.id,'hold');
});
test('missing evidence routes to research even for strong signals',()=>{
  for(const flag of [{team:null},{revenueGBP:1000},{ukAudit:undefined}])
    assert.equal(choose(flag,[['S1',0]]).task.id,'review');
});
test('current relationships go to owner',()=>assert.equal(choose({existing:true}).task.id,'existing'));
test('requests override routine tier plays',()=>assert.equal(choose({tier:3},[['S2',1]]).task.id,'request'));
test('time travel excludes future events and expires old triggers',()=>{
  const signals=[['S1',4],['S3',20]];
  assert.equal(choose({},signals).task.id,'filing');
  const past=choose({},signals,5);
  assert.equal(past.task.id,'executive');
  assert.equal(past.evidence.length,1);
});
test('tier selects the campaign independently of readiness',()=>{
  assert.equal(choose({tier:2}).task.id,'clinic');
  assert.equal(choose({tier:3}).task.id,'education');
});
test('another product can change audience, rules and play without engine changes',()=>{
  const p={id:'sandbox',accounts:{dev:{tier:1,api:true}},requirements:{api:'Uses an API'},
    plays:[{id:'trial',owner:'Marketing',tiers:[1]}]};
  const plans=planWeek(p,['qa','dev'].map(id=>({acc:{id},s:{total:0}})),[]);
  assert.deepEqual(plans.map(d=>d.task.id),['trial']);
});
