const test=require('node:test');
const assert=require('node:assert/strict');
const products=require('./products');
const {snapshot,applyReview,report}=require('./decision');
test('ABM counts include only pre-deal accounts and stay scoped',()=>{
  const {accounts}=snapshot(products);
  assert.deepEqual(report(products,accounts).map(m=>m.actual),[7,4,2]);
  assert.deepEqual(report([products[0]],accounts).map(m=>m.actual),[4,2,1]);
  assert.deepEqual(report([products[1]],accounts).map(m=>m.actual),[3,2,1]);
});
test('enrolment needs an accepted decision with a valid tier and happens once',()=>{
  const model=snapshot(products),key=model.prospects[0].key;
  for(const tier of [null,undefined,0,4])assert.equal(applyReview(model,key,'Accepted',tier),false);
  assert.ok(applyReview(model,key,'Accepted',2));
  assert.equal(applyReview(model,key,'Accepted',1),false);
  assert.equal(model.accounts.length,14);
  assert.equal(model.accounts.at(-1).product.plays[model.accounts.at(-1).tier][1],products[0].plays[2][1]);
});
test('a decline never enrols',()=>{
  const model=snapshot(products),key=model.prospects[2].key;
  assert.ok(applyReview(model,key,'Declined'));
  assert.equal(applyReview(model,key,'Accepted',3),false);
  assert.equal(model.accounts.length,13);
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
  assert(applyReview(data,data.prospects[0].key,'Accepted',2,'Better for a clinic',['p1-0']));
  assert.equal(stakeholders(data.accounts).length,before+2);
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
test('finished open accounts receive new waves while converted accounts stay closed',()=>{
  const a={done:2,stage:2}, steps=[{id:1},{id:2}];
  const initial=sequenceFor(a,steps);
  assert.equal(initial.current,undefined);
  assert.equal(a.stage,2);
  steps.push({id:3});
  assert.equal(sequenceFor(a,steps,initial.completed).current.id,3);
  assert.equal(sequenceFor({...a,hasDeal:true},steps,initial.completed).current,undefined);
});

test('deal creation removes active ABM and people without waiting for a win',()=>{
  const {handoff,stakeholders}=require('./decision');
  const model=snapshot(products);
  const a=model.accounts.find(a=>a.key==='cove/b1');
  assert.equal(a.stage,2);
  assert(handoff(model,a.key));
  assert(!model.accounts.includes(a));
  assert(!stakeholders(model.accounts).some(p=>p.account===a));
  assert(!sequenceFor(a,[1,2,3,4]).current);
  assert(!handoff(model,a.key));
});
test('CRM deal suppresses both rep review and direct nurture',()=>{
  const p={...products[0],dealIds:['p1','p3']};
  const m=snapshot([p]);
  assert(!m.accounts.some(a=>a.key==='loom/p3'));
  assert(!m.prospects.some(a=>a.key==='loom/p1'));
  assert(!applyReview(m,'loom/p1','Accepted',1));
});
const {scoreFit,engagementOf}=require('./decision');
test('suggested tier derives from fit and distinct recent signals only',()=>{
 const segment=products[0].segments.regional;
 const facts={fit:[true,true,true],signals:[['Intent',0,'Request'],['Intent',1,'Duplicate'],['Change',91,'Expired']]};
 assert.equal(scoreFit(segment,facts).total,75);
 assert.equal(scoreFit(segment,facts).tier,2);
 facts.signals.push(['Growth',7,'Hiring']);
 assert.equal(scoreFit(segment,facts).tier,1);
 facts.fit[0]=null;
 assert.equal(scoreFit(segment,facts).tier,null);
});
test('multiple roles can be engaged before a deal',()=>{
 const people=[{role:'Director',abm:'Interested'},{role:'Planner',abm:'Interested'}];
 assert.equal(engagementOf(people),1);
 people[1].abm='Evaluating';
 assert.equal(engagementOf(people),2);
});
test('a rep must select contacts and only those are enrolled',()=>{
 const m=snapshot(products),k=m.prospects[0].key;
 assert(!applyReview(m,k,'Accepted',1,'',[]));
 assert(applyReview(m,k,'Accepted',1,'',['p1-0']));
 assert.deepEqual(m.accounts.at(-1).enrolled,['p1-0']);
 assert.equal(m.accounts.at(-1).people.length,2);
});

const {breadth,handoff}=require('./decision');
test('threading requires distinct people and buying roles independently of evaluation',()=>{
 const product=products[0], people=[];
 const label=()=>breadth({product,people}).label;
 assert.equal(label(),'None');
 people.push({id:'1',abm:'Evaluating',buyingRole:'Champion'});
 assert.equal(label(),'Single-threaded');
 people.push({id:'2',abm:'Interested',buyingRole:'Champion'});
 assert.equal(label(),'Limited roles');
 people[1].buyingRole='Economic buyer';
 assert.equal(label(),'Multi-threaded');
 assert.equal(engagementOf(people),2);
 assert.deepEqual(breadth({product,people}).missing,['Technical evaluator']);
});
test('same contact across products retains separate evidence and deal exits',()=>{
 const model=snapshot(products);
 const lin=()=>model.accounts.flatMap(a=>a.people).filter(p=>p.id==='b4-1');
 assert.deepEqual(lin().map(p=>p.abm),['Aware','']);
 assert(handoff(model,'loom/b4'));
 assert.deepEqual(lin().map(p=>p.key),['cove/b4-1']);
});
