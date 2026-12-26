const $ = id=>document.getElementById(id);
const safe = value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const model=snapshot(streams);
let reviewing=false;
for(const product of streams) $('scope').add(new Option(product.name,product.id));

function switchTab(next) {
  reviewing=next;
  $('query').value='';
  $('tier').hidden=next;
  $('tier').value='';
  $('filter').replaceChildren(new Option(next?'All decisions':'All stages',''));
  for(const label of next?['Pending','Accepted','Declined']:stages) $('filter').add(new Option(label,label));
  render();
}

function accountCells(a) {
  const [play,...steps]=a.product.plays[a.tier];
  const age=a.age?a.age+'d ago':'Today';
  return [safe(a.product.name), 'Tier '+a.tier,
    `<span class="status stage${a.stage}">${stages[a.stage]}</span>`,
    `<div>${safe(play)}</div><div class="progress"><progress value="${a.done}" max="${steps.length}" aria-label="Play steps completed"></progress>${a.done}/${steps.length} steps</div>`,
    safe(a.owner),age];
}

function reviewCells(a) {
  return [safe(a.product.name),safe(a.source),safe(a.reason),safe(a.owner),
    safe(a.task),`<span class="status ${a.status}">${a.status}</span>`];
}

function render() {
  $('feedback').textContent='';
  const products=streams.filter(p=>!$('scope').value||p.id===$('scope').value);
  const inScope=a=>products.includes(a.product);
  const accounts=model.accounts.filter(inScope);
  const prospects=model.prospects.filter(inScope);
  const pending=prospects.filter(p=>p.status==='Pending').length;
  $('caption').textContent='Q2 2026 · Demo snapshot as of 30 June · '+products.length+' workstream'+(products.length===1?'':'s');
  $('metrics').innerHTML=report(products,accounts).map(({label,actual,target})=>
    `<article><div>${label}</div><strong>${actual}</strong> / ${target}
    <span class="delta ${actual>=target?'met':''}">${actual>=target?'✓ Target met':(target-actual)+' to go'}</span>
    <progress aria-label="${label}" max="${target}" value="${actual}"></progress></article>`).join('');
  $('current').innerHTML='Existing accounts <small>'+accounts.length+'</small>';
  $('new').innerHTML='Recommendations <small>'+pending+' pending</small>';
  $('current').setAttribute('aria-pressed',!reviewing);
  $('new').setAttribute('aria-pressed',reviewing);
  const rows=(reviewing?prospects:accounts).filter(a=>
    a.name.toLowerCase().includes($('query').value.trim().toLowerCase()) &&
    (!$('tier').value || a.tier===Number($('tier').value)) &&
    (!$('filter').value || $('filter').value===(reviewing?a.status:stages[a.stage])));
  rows.sort((a,b)=>reviewing?Number(b.status==='Pending')-Number(a.status==='Pending'):Number(a.stage===4)-Number(b.stage===4)||a.tier-b.tier||b.age-a.age);
  const labels=reviewing?['Account','Workstream','Source','Why this firm','Rep','HubSpot task','Decision']:
    ['Account','Workstream','Priority','Deal stage','Current play','Owner','Last activity'];
  const hint=reviewing?'<p class="hint">Signal and lookalike matches route to rep tasks in HubSpot. Select an account to preview the decision.</p>':'';
  $('rows').innerHTML=hint+(rows.length?`<table><thead><tr>${labels.map(l=>'<th>'+l+'</th>').join('')}</tr></thead>
    <tbody>${rows.map((a,i)=>`<tr data-index="${i}"><td><button>${safe(a.name)} ↗</button></td>
      ${(reviewing?reviewCells(a):accountCells(a)).map((v,k)=>'<td data-label="'+labels[k+1]+'">'+v+'</td>').join('')}</tr>`).join('')}</tbody></table>`:'<p class="hint">No matching accounts. Try another filter.</p>');
  $('rows').onclick=e=>{
    const row=e.target.closest('[data-index]');
    if(row)openDetail(rows[Number(row.dataset.index)]);
  };
  $('note').textContent='Quarterly totals count accounts reaching each milestone. Workstream selection updates targets. List filters affect rows only.';
}
$('current').onclick=()=>switchTab(false);
$('new').onclick=()=>switchTab(true);
for(const id of ['scope','query','tier','filter']) $(id).oninput=render;
switchTab(false);
