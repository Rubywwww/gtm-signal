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
  assert.equal(model.accounts.length,13);
  assert.equal(model.accounts.at(-1).next,products[0].plays[2][1]);
});
test('a decline never enrols',()=>{
  const model=snapshot(products),key=model.prospects[2].key;
  assert.ok(applyReview(model,key,'Declined'));
  assert.equal(applyReview(model,key,'Accepted',3),false);
  assert.equal(model.accounts.length,12);
});
test('duplicate records within a workstream are rejected',()=>{
  assert.throws(()=>snapshot([products[0],products[0]]),/Duplicate/);
});
test('all play progress is within bounds',()=>{
  for(const a of snapshot(products).accounts)assert(a.done>=0 && a.done<a.product.plays[a.tier].length);
});
