const stages=['Aware','Interested','Evaluating'];
const engagement=['Targeted','Engaged','Evaluating'];
const weights={Intent:15,Growth:8,Change:10,Distress:7};
function scoreFit(segment,facts){
  const criteria=segment.criteria.map((label,i)=>({label,value:facts.fit[i],points:facts.fit[i]===true?[30,20,10][i]:0}));
  const fit=criteria.reduce((n,c)=>n+c.points,0);
  const seen=new Set();
  const signals=[...facts.signals].sort((a,b)=>a[1]-b[1]).map(([kind,age,label])=>{
    const fresh=age>=0&&age<=90&&!seen.has(kind);
    if(fresh)seen.add(kind);
    return {kind,age,label,points:fresh?Math.round((weights[kind]||0)*(age<=30?1:0.5)):0};
  });
  const timing=signals.reduce((n,s)=>n+s.points,0),total=fit+timing;
  const tier=criteria[0].value!==true||fit<40?null:fit>=50&&total>=80?1:total>=60?2:3;
  return {criteria,signals,fit,timing,total,tier};
}
function engagementOf(people){
  if(people.some(p=>p.abm==='Evaluating'))return 2;
  return people.some(p=>p.abm==='Interested')?1:0;
}
function breadth({people,product}){
  const active=people.filter(p=>['Interested','Evaluating'].includes(p.abm));
  const count=new Set(active.map(p=>p.id)).size;
  const roles=new Set(active.map(p=>p.buyingRole).filter(Boolean));
  const missing=product.requiredRoles.filter(r=>!people.some(p=>p.buyingRole===r));
  const label=!count?'None':count===1?'Single-threaded':roles.size>=2?'Multi-threaded':'Limited roles';
  return {count,label,missing,covered:product.requiredRoles.length-missing.length};
}
const accountKey=(product,id)=>product.id+'/'+id;

function snapshot(products){
  const accounts=[], prospects=[], keys=new Set();
  const deals=new Set(products.flatMap(p=>(p.dealIds||[]).map(id=>accountKey(p,id))));
  for(const product of products){
    function identity(id,name,owner){
      const key=accountKey(product,id);
      if(keys.has(key))throw Error('Duplicate account: '+key);
      keys.add(key);
      const segment=product.membership[id];
      const people=(product.people[id]||[]).map((row,i)=>{
        const [name,role,status,last,cid=id+'-'+i]=row;
        return {
        id:cid,key:product.id+'/'+cid,name,role,status,last,
        abm:product.contactABM[cid]?.[0]||'',buyingRole:product.contactABM[cid]?.[1]||'',
        url:product.contactLinks?.[cid],linkedin:product.linkedin?.[cid]
        };
      });
      return {key,product,segment,name,owner,people,stage:engagementOf(people),url:product.records?.[id]};
    }
    for(const [id,name,owner,tier,done,age,next] of product.accounts){
      if(deals.has(accountKey(product,id)))continue;
      accounts.push({...identity(id,name,owner),tier,done,age,next});
    }
    for(const [id,name,owner,source,reason,task] of product.prospects){
      if(deals.has(accountKey(product,id)))continue;
      const firm=identity(id,name,owner);
      const score=scoreFit(product.segments[firm.segment],product.facts[id]);
      const suggested=score.tier;
      if(!suggested)continue;
      if(suggested===3){
        accounts.push({...firm,tier:3,score,done:0,age:0,source,reason,via:'Clay'});
      }else if([1,2].includes(suggested)&&task){
        prospects.push({...firm,score,suggested,source,reason,task,status:'Pending'});
      }else throw Error('Invalid routing for '+id);
    }
  }
  return {accounts,prospects,deals};
}

function applyReview(model,key,status,tier,reason='',selected){
  const p=model.prospects.find(r=>r.key===key);
  if(model.deals.has(key)||!p||p.status!=='Pending'||!['Accepted','Declined','Research'].includes(status))return false;
  if(status==='Accepted'){
    if(![1,2].includes(tier)||model.accounts.some(a=>a.key===key))return false;
    const {product,name,owner,people,url,source,segment,stage,score}=p;
    const enrolled=selected??people.map(person=>person.id);
    if(!enrolled.length||enrolled.some(id=>!people.some(person=>person.id===id)))return false;
    model.accounts.push({key,product,name,owner,people,url,source,tier,stage,segment,score,enrolled,done:0,age:0,via:'HubSpot'});
    p.tier=tier;
    p.selection=enrolled;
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
  return engagement.map((label,i)=>({label,actual:rows.filter(a=>a.stage===i).length}));
}
function stakeholders(accounts){
  return accounts.flatMap(account=>account.people.map(person=>({...person,account})));
}
if(typeof module!=='undefined')module.exports={snapshot,applyReview,report,stages,stakeholders,handoff,scoreFit,engagementOf,breadth};

// Keep finished work as snapshots. Template edits can only change future steps.
function sequenceFor(account,template,history){
  const completed=history || template.slice(0,account.done);
  const ids=new Set(completed.map(w=>w.id));
  const pending=account.hasDeal?[]:template.filter(w=>!ids.has(w.id));
  return {completed,pending,total:completed.length+pending.length,current:pending[0]};
}
if(typeof module!=='undefined')module.exports.sequenceFor=sequenceFor;
