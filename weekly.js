function weeklyView(product, plans, esc, dateOf) {
  const roles = ['Sales','Marketing','Research','Hold'];
  const groups = new Map();
  for (const plan of plans) {
    const key = plan.task.owner === 'Marketing' ? plan.task.id : plan.acc.id;
    const id = plan.task.owner + '/' + key;
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(plan);
  }

  function company(p) {
    const latest = p.evidence[0];
    return `<div class="firm">
      <button data-acc="${esc(p.acc.id)}">${esc(p.acc.name)} ↗</button>
      <span>Tier ${p.profile.tier} · ${esc(p.fit)} fit · ${esc(p.profile.relationship)}</span>
      <div>${latest ? esc(latest.text) + ' · ' + dateOf(latest.ago) : 'No recorded activity'}</div>
      <details><summary>Readiness ${Number(p.readiness.toFixed(2))} · ${esc(p.timing)} · Evidence</summary>
      <p>Signal scores measure timing only. Account restrictions take precedence.</p>
      ${p.evidence.map(e=>'<div>'+dateOf(e.ago)+' · '+esc(e.text)+'</div>').join('')}
      ${p.gaps.map(g=>'<div>Check · '+esc(g)+'</div>').join('')}</details>
    </div>`;
  }

  function lane(role) {
    const tasks = [...groups.values()].filter(group=>group[0].task.owner===role);
    return `<section class="lane"><h2>${role} <small>${tasks.length}</small></h2>
      ${tasks.map(group=>{
        const t=group[0].task;
        return `<article><strong>${esc(t.due)}</strong>
          <h3>${esc(t.title)}</h3>
          ${t.buyer ? '<b>'+esc(t.buyer)+'</b>' : ''}
          <p>${esc(t.action)}</p>
          ${group.map(company).join('')}
          ${t.outcome ? '<div class="result">Goal · '+esc(t.outcome)+'</div>' : ''}
        </article>`;
      }).join('') || '<p>No actions this week.</p>'}</section>`;
  }

  const size = Object.entries(product.size || {}).map(([key,value])=>
    (key==='revenueGBP'?'£'+value.toLocaleString('en-GB')+' revenue':value.toLocaleString('en-GB')+' '+esc(key))).join(' or ');
  return `<div class="weekly">
    <div class="wkIntro"><div><strong>${esc(product.name)} / ${dateOf(0)} / ${plans.length} accounts</strong>
    <h2>This week</h2>${esc(product.objective)}</div>
    ${PRODUCTS.length>1 ? '<select id="workspace" aria-label="Product">'+PRODUCTS.map((p,i)=>'<option value="'+i+'" '+(p===product?'selected':'')+'>'+esc(p.name)+'</option>').join('')+'</select>':''}</div>
    <details class="guide"><summary>Product brief &amp; play library · ${product.plays.length} plays</summary>
      <p>${esc(product.positioning)}</p><b>Ideal customer</b>
      <p>${esc(product.audience)} ${size ? 'Size guide · '+size+'.' : ''}</p>
      <p>${product.tiers.map((t,i)=>'T'+(i+1)+' '+esc(t)).join(' / ')}</p>
      ${product.plays.map(p=>`<div class="library"><b>${esc(p.title)}</b> · ${esc(p.owner)} · ${p.tiers?'Tier '+p.tiers.join(', '):'All tiers'}
        <div>${esc(p.action)}</div><small>${esc(p.buyer)} → ${esc(p.outcome)}</small></div>`).join('')}
    </details>
    <div class="lanes">${roles.map(lane).join('')}</div>
    <p>One task per account or shared campaign. Review evidence before outreach. Open a firm to inspect its signal history.</p>
  </div>`;
}
