// Zero indicates missing engagement evidence. Only 1–3 map to CRM ABM values.
const stages=['Unassigned','Aware','Interested','Evaluating'];
const accountKey=(product,id)=>product.id+'/'+id;

function snapshot(products){
  const accounts=[], prospects=[], keys=new Set();
  const deals=new Set(products.flatMap(p=>(p.dealIds||[]).map(id=>accountKey(p,id))));
  for(const product of products){
    function identity(id,name,owner){
      const key=accountKey(product,id);
      if(keys.has(key))throw Error('Duplicate account: '+key);
      keys.add(key);
      return {key,product,name,owner,people:product.people[id]||[],url:product.records?.[id]};
    }
    for(const [id,name,owner,tier,stage,done,age,next] of product.accounts){
      if(deals.has(accountKey(product,id)))continue;
      accounts.push({...identity(id,name,owner),tier,stage,done,age,next});
    }
    for(const [id,name,owner,source,reason,suggested,task] of product.prospects){
      if(deals.has(accountKey(product,id)))continue;
      const firm=identity(id,name,owner);
      if(suggested===3){
        accounts.push({...firm,tier:3,stage:0,done:0,age:0,source,reason,via:'Clay'});
      }else if([1,2].includes(suggested)&&task){
        prospects.push({...firm,source,reason,suggested,task,status:'Pending'});
      }else throw Error('Invalid routing for '+id);
    }
  }
  return {accounts,prospects,deals};
}

function applyReview(model,key,status,tier,reason=''){
  const p=model.prospects.find(r=>r.key===key);
  if(model.deals.has(key)||!p||p.status!=='Pending'||!['Accepted','Declined'].includes(status))return false;
  if(status==='Accepted'){
    if(![1,2].includes(tier)||model.accounts.some(a=>a.key===key))return false;
    const {product,name,owner,people,url,source}=p;
    model.accounts.push({key,product,name,owner,people,url,source,tier,stage:0,done:0,age:0,via:'HubSpot'});
    p.tier=tier;
  }
  p.status=status;
  p.feedback=reason;
  return true;
}

// A deal in this workstream ends standard ABM, regardless of deal stage.
function handoff(model,key){
  const account=model.accounts.find(a=>a.key===key);
  if(!account||model.deals.has(key))return false;
  account.hasDeal=true;
  model.deals.add(key);
  model.accounts=model.accounts.filter(a=>a.key!==key);
  model.prospects=model.prospects.filter(p=>p.key!==key);
  return true;
}
function report(products,accounts){
  const rows=accounts.filter(a=>products.includes(a.product));
  return stages.map((label,i)=>({label,actual:rows.filter(a=>a.stage===i).length}));
}
function stakeholders(accounts){
  return accounts.flatMap(account=>account.people.map(([name,role,status,last])=>({account,name,role,status,last})));
}
if(typeof module!=='undefined')module.exports={snapshot,applyReview,report,stages,stakeholders,handoff};

// Keep finished work as snapshots. Template edits can only change future steps.
function sequenceFor(account,template,history){
  const completed=history || template.slice(0,account.done);
  const ids=new Set(completed.map(w=>w.id));
  const pending=account.hasDeal?[]:template.filter(w=>!ids.has(w.id));
  return {completed,pending,total:completed.length+pending.length,current:pending[0]};
}
if(typeof module!=='undefined')module.exports.sequenceFor=sequenceFor;
