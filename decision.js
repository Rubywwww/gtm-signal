const stages = ['Targeted','Engaged','Meeting held','Evaluation','Won'];
const metrics = ['Meetings held','Evaluations started','Deals won'];

// One opportunity per account per stream. All milestones occurred this quarter.
function snapshot(products) {
  const accounts = [], prospects = [], keys = new Set();
  for (const product of products) {
    function identity(id, name, owner) {
      const key = product.id + '/' + id;
      if (keys.has(key)) throw Error('Duplicate account: ' + key);
      keys.add(key);
      return {key, product, name, owner};
    }
    for (const [id,name,owner,tier,stage,done,age,next] of product.accounts) {
      accounts.push({...identity(id,name,owner),tier,stage,done,age,next});
    }
    for (const [id,name,owner,source,reason,task] of product.prospects) {
      prospects.push({...identity(id,name,owner),source,reason,task,status:'Pending'});
    }
  }
  return {accounts,prospects};
}

// Simulated HubSpot decision event. Only acceptance with a tier starts a play.
function applyReview(model, key, status, tier) {
  const item = model.prospects.find(p=>p.key===key);
  if (!item || item.status !== 'Pending' || !['Accepted','Declined'].includes(status)) return false;
  if (status==='Accepted') {
    if (![1,2,3].includes(tier) || !item.product.plays[tier] ||
        model.accounts.some(a=>a.key===key)) return false;
    const {product,name,owner} = item;
    model.accounts.push({key,product,name,owner,tier,stage:0,done:0,age:0,
      next:product.plays[tier][1]});
    item.tier=tier;
  }
  item.status=status;
  return true;
}

function report(products,accounts) {
  return metrics.map((label,i)=>({
    label,
    actual:accounts.filter(a=>products.includes(a.product) && a.stage>=i+2).length,
    target:products.reduce((n,p)=>n+p.targets[i],0)
  }));
}
if (typeof module !== 'undefined') module.exports={snapshot,applyReview,report,stages};
