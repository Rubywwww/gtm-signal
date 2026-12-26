// Read-only projection. HubSpot would own all persistent activity.
function portfolioView(products, rows, events, selected, stage, esc) {
  const steps = [
    ['Find','Build the market','ICP search','Customer lookalike','Signal discovery'],
    ['Enrich','Verify the buyer','Account & role','Relationship','Latest evidence'],
    ['Transform','Decide who qualifies','Tier & fit','Readiness','Routing decision'],
    ['Create','Prepare the play','Owner & audience','Sample copy or internal instruction','Success event'],
    ['Learn','Review outcomes','Discovery','Evaluation','Pilot','Won']
  ];
  const streams = products.map((product,i)=>({product,i,plans:planWeek(product,rows,events)}))
    .filter(x=>selected===-1 || selected===x.i);
  const active = streams.flatMap(x=>x.plans);
  const stats = [
    active.length,
    active.reduce((n,p)=>n+p.acc.contacts,0),
    active.filter(p=>['Sales','Marketing'].includes(p.task.owner)).length,
    new Set(streams.flatMap(({product,plans})=>plans.filter(p=>['Sales','Marketing'].includes(p.task.owner))
      .map(p=>product.id+'/'+(p.task.owner==='Marketing'?p.task.id:p.acc.id)))).size,
    streams.reduce((n,x)=>n+(CRM_SAMPLE[x.product.id]||[]).length,0)
  ];
  const units=['accounts','contacts','routed accounts','proposed actions','past opportunities'];
  function cells(p,product) {
    const signal = p.evidence[0];
    if(stage===0) return [steps[0][2+p.profile.source],p.acc.segment,p.acc.list];
    if(stage===1) return [p.profile.contact+' · '+p.acc.contacts+' contacts',p.profile.relationship,
      signal ? signal.text+' · '+signal.age+'d ago':'No evidence'];
    if(stage===2) return ['Tier '+p.profile.tier+' · '+p.fit,p.readiness.toFixed(1)+' · '+p.timing,
      p.task.owner+' · '+(p.profile.hold || p.gaps.join(', ') || p.task.title)];
    return [p.task.owner+' · '+(p.task.buyer||p.profile.contact),product.drafts?.[p.task.id] || p.task.action,p.task.outcome||p.task.due];
  }
  function detail({product:p,plans,i}) {
    const history=CRM_SAMPLE[p.id]||[];
    const totals=steps[4].slice(2).map((label,k)=>history.filter(level=>level>=k).length);
    const info=[
      p.discovery.join(' · '),
      p.audience,
      'Check the buying entity, apply eligibility and respect holds. Readiness measures timing only.',
      p.positioning,
      'Prior demo cohort · cumulative milestones, separate from the current shortlist. '+p.experiment
    ];
    const labels=[['Discovery route','Segment','Market'],...steps.slice(1,4).map(s=>s.slice(2))];
    const grid = stage===4 ?
      '<div class="milestones">'+totals.map((n,k)=>'<span>'+steps[4][k+2]+' <b>'+n+'</b></span>').join('')+'</div>' :
      '<div class="flowrow headings"><span>Account</span>'+labels[stage].map(s=>'<span>'+s+'</span>').join('')+'</div>'+
      plans.map(plan=>`<div class="flowrow"><button data-acc="${esc(plan.acc.id)}">${esc(plan.acc.name)} ↗</button>
        ${cells(plan,p).map((v,k)=>'<span><small>'+labels[stage][k]+'</small>'+esc(v)+'</span>').join('')}</div>`).join('');
    return `<section class="flowdetail"><h3>${esc(p.name)} · ${steps[stage][1]}</h3>
      <p>${esc(info[stage])}</p>${grid}</section>`;
  }
  return `<div class="portfolio">
    <div class="lead"><div><strong>Close / GTM overview</strong>
    <h2>Turn outbound into repeatable revenue</h2>
    <p>Compare workstreams, follow accounts through FETC and decide what Sales and Marketing should do next.</p></div>
    <select aria-label="Filter workstreams" id="scope"><option value="-1">All workstreams</option>
    ${products.map((p,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+esc(p.name)+'</option>').join('')}</select></div>
    <div class="streams">${streams.map(({product:p,plans,i})=>`<article>
      <strong>${esc(p.audienceShort)}</strong><h3>${esc(p.name)}</h3><p>${esc(p.objective)}</p>
      <div>${plans.length} accounts · ${plans.filter(x=>x.task.owner==='Sales').length} Sales actions · ${plans.filter(x=>x.task.owner==='Hold').length} on hold</div>
      <button data-plan="${i}">Weekly plan →</button></article>`).join('')}</div>
    <h3>Acquisition workflow</h3>
    <div class="stages">${steps.map(([name],k)=>`<button data-step="${k}" aria-pressed="${stage===k}"><strong>0${k+1} / ${name}</strong><b>${stats[k]}</b> ${units[k]}</button>`).join('')}</div>
    <p class="stagehint">${[
      'Clay · Combine three discovery routes. Match existing companies in HubSpot before adding new records.',
      'Clay + HubSpot · Verify contacts and source dates. Treat buying roles as hypotheses until confirmed.',
      'Decision rules · Deduplicate by buying entity. Resolve missing evidence before activating a play.',
      'Marketing prepares assets. Sales reviews personal outreach. Approved tasks belong in HubSpot. Shared campaigns count once.',
      'HubSpot · Feed objections, conversion and lost deals back into the next ICP search and campaign review.'
    ][stage]}</p>
    ${streams.map(detail).join('')}
    <details class="systems"><summary>Proposed architecture · How data moves</summary>
    <p><b>Notion → Clay</b> · Product positioning and ICP guide account searches, contact enrichment and trigger monitoring.</p>
    <p><b>Clay + HubSpot → Decision engine</b> · Match account and product IDs. Apply CRM ownership, holds and qualification before drafting any play.</p>
    <p><b>Decision engine → Close</b> · Compare the workstreams and review recommended activity here. A human approves the next step.</p>
    <p><b>HubSpot → Next cycle</b> · Sales manages tasks, deals and outcomes in HubSpot. Marketing reviews results and revises the product brief.</p>
    <p>Simulated with local data. No connected services, writes or sends.</p></details></div>`;
}

// Highest milestone reached per historic demo opportunity: 0 discovery ... 3 won.
const CRM_SAMPLE={uncheck:[0,0,1,1,2,3],platform:[0,0,0,1,2,2,3,3]};
