const stages=['Targeted','Engaged','Meeting held','Evaluation','Won'];
const metrics=['Meetings','Evaluations','Wins'];

function snapshot(products){
  const accounts=[], prospects=[], keys=new Set();
  for(const product of products){
    function identity(id,name,owner){
      const key=product.id+'/'+id;
      if(keys.has(key))throw Error('Duplicate account: '+key);
      keys.add(key);
      return {key,product,name,owner,people:product.people[id]||[],url:product.records?.[id]};
    }
    for(const [id,name,owner,tier,stage,done,age,next] of product.accounts){
      accounts.push({...identity(id,name,owner),tier,stage,done,age,next});
    }
    for(const [id,name,owner,source,reason,suggested,task] of product.prospects){
      const firm=identity(id,name,owner);
      if(suggested===3){
        accounts.push({...firm,tier:3,stage:0,done:0,age:0,source,reason,via:'Clay'});
      }else if([1,2].includes(suggested)&&task){
        prospects.push({...firm,source,reason,suggested,task,status:'Pending'});
      }else throw Error('Invalid routing for '+id);
    }
  }
  return {accounts,prospects};
}

function applyReview(model,key,status,tier,reason=''){
  const p=model.prospects.find(r=>r.key===key);
  if(!p||p.status!=='Pending'||!['Accepted','Declined'].includes(status))return false;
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

function report(products,accounts){
  return metrics.map((label,i)=>({label,
    actual:accounts.filter(a=>products.includes(a.product)&&a.stage>=i+2).length,
    target:products.reduce((n,p)=>n+p.targets[i],0)
  }));
}
function stakeholders(accounts){
  return accounts.flatMap(account=>account.people.map(([name,role,status,last])=>({account,name,role,status,last})));
}
if(typeof module!=='undefined')module.exports={snapshot,applyReview,report,stages,stakeholders};

// Keep finished work as snapshots. Template edits can only change future steps.
function sequenceFor(account,template,history){
  const completed=history || template.slice(0,account.done);
  const ids=new Set(completed.map(w=>w.id));
  const pending=account.stage===4?[]:template.filter(w=>!ids.has(w.id));
  return {completed,pending,total:completed.length+pending.length,current:pending[0]};
}
if(typeof module!=='undefined')module.exports.sequenceFor=sequenceFor;
