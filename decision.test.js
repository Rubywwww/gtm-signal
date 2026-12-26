const test=require('node:test');
const assert=require('node:assert/strict');
const products=require('./products');
const {snapshot,applyReview,report}=require('./decision');
test('combined and workstream milestones use distinct goals',()=>{
  const {accounts}=snapshot(products);
  assert.deepEqual(report(products,accounts).map(m=>[m.actual,m.target]),[[7,9],[4,6],[2,2]]);
  assert.deepEqual(report([products[0]],accounts).map(m=>m.actual),[4,2,1]);
  assert.deepEqual(report([products[1]],accounts).map(m=>m.actual),[3,2,1]);
});
test('enrolment needs an accepted decision with a valid tier and happens once',()=>{
  const model=snapshot(products),key=model.prospects[0].key;
  for(const tier of [null,undefined,0,4])assert.equal(applyReview(model,key,'Accepted',tier),false);
  assert.ok(applyReview(model,key,'Accepted',2));
  assert.equal(applyReview(model,key,'Accepted',1),false);
  assert.equal(model.accounts.length,15);
  assert.equal(model.accounts.at(-1).product.plays[model.accounts.at(-1).tier][1],products[0].plays[2][1]);
});
test('a decline never enrols',()=>{
  const model=snapshot(products),key=model.prospects[2].key;
  assert.ok(applyReview(model,key,'Declined'));
  assert.equal(applyReview(model,key,'Accepted',3),false);
  assert.equal(model.accounts.length,14);
});
test('duplicate records within a workstream are rejected',()=>{
  assert.throws(()=>snapshot([products[0],products[0]]),/Duplicate/);
});
test('all play progress is within bounds',()=>{
  for(const a of snapshot(products).accounts)assert(a.done>=0 && a.done<a.product.plays[a.tier].length);
});
test('tier three goes directly to nurture and never issues a rep task',()=>{
  const data=snapshot(products);
  assert.equal(data.accounts.filter(a=>a.via==='Clay').length,2);
  assert.equal(data.prospects.length,4);
  assert(data.prospects.every(p=>p.suggested<3 && p.task));
  assert.equal(applyReview(data,data.prospects[0].key,'Accepted',3),false);
});
test('accepted stakeholders join the account directory',()=>{
  const data=snapshot(products);
  const {stakeholders}=require('./decision');
  const before=stakeholders(data.accounts).length;
  assert(applyReview(data,data.prospects[0].key,'Accepted',2,'Better for a clinic'));
  assert.equal(stakeholders(data.accounts).length,before+1);
  assert.equal(data.prospects[0].feedback,'Better for a clinic');
});
const {sequenceFor}=require('./decision');
test('wave history retains the action and owner after template edits',()=>{
  const a={done:1,stage:2};
  const history=sequenceFor(a,[{id:'mail',team:'Marketing'},{id:'email'}]).completed;
  const revised=sequenceFor(a,[{id:'email'},{id:'mail',team:'Sales'},{id:'call'}],history);
  assert.equal(revised.completed[0].team,'Marketing');
  assert.equal(revised.current.id,'email');
  assert.equal(revised.total,3);
});
test('finished open accounts receive new waves while won deals stay closed',()=>{
  const a={done:2,stage:3}, steps=[{id:1},{id:2}];
  const initial=sequenceFor(a,steps);
  assert.equal(initial.current,undefined);
  assert.equal(a.stage,3);
  steps.push({id:3});
  assert.equal(sequenceFor(a,steps,initial.completed).current.id,3);
  assert.equal(sequenceFor({...a,stage:4},steps,initial.completed).current,undefined);
});
