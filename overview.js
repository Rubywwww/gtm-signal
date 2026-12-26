const $=id=>document.getElementById(id);
const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const model=snapshot(streams);
const storageKey='gtm-demo-v4';
let saved={reviews:[],edits:{}};
try{
  const data=JSON.parse(localStorage.getItem(storageKey));
  if(data&&Array.isArray(data.reviews)&&data.edits){
    saved=data;
    for(const r of saved.reviews)applyReview(model,r.key,r.status,r.tier,r.reason,r.selected);
  }
}catch{}
function notify(message){
  $('feedback').textContent=message;
  clearTimeout(notify.timer);
  notify.timer=setTimeout(()=>$('feedback').textContent='',3500);
}
function persist(message){
  try{localStorage.setItem(storageKey,JSON.stringify(saved));notify(message)}
  catch{notify(message+' · This session only')}
}
saved.history ||= {};
saved.deals ||= [];
for(const key of saved.deals)handoff(model,key);
function play(product,tier,segment){
  const legacy=saved.edits[product.id+'/'+tier];
  const variant=product.segments[segment].variants?.[tier];
  const [name,...waves]=variant||product.plays[tier];
  const key=product.id+'/'+segment+'/'+tier;
  const steps=waves.map(([team,title,action],i)=>({id:'wave'+i,team,title,action}));
  return {key,product,tier,segment,name,steps,...(variant?{}:legacy),...saved.edits[key]};
}
function sequence(a){
  return sequenceFor(a,play(a.product,a.tier,a.segment).steps,saved.history[a.key]);
}
function stateText(a){
  const {completed,total,current}=sequence(a);
  return current ? 'Wave '+(completed.length+1)+' of '+total+' · '+current.team :
    completed.length+'/'+total+' done · No steps left';
}
const views=['Accounts','People','Plays','Review','Overview'];
let view=0;
const products=()=>streams.filter(p=>!$('scope').value||p.id===$('scope').value);
const segmentName=a=>a.product.segments[a.segment].name;
const scoped=rows=>rows.filter(a=>products().includes(a.product)&&(!$('segment').value||a.segment===$('segment').value));
function segments(){
  $('segment').replaceChildren(new Option('All segments',''));
  for(const p of products())for(const [id,seg] of Object.entries(p.segments))$('segment').add(new Option(seg.name,id));
}
const tierText=t=>'T'+t;
const stageLabel=a=>'<span class="dot s'+a.stage+'">'+engagement[a.stage]+'</span>';
const primary=(label,sub)=>'<button class="rowname">'+safe(label)+'</button><small>'+safe(sub)+'</small>';
const progress=a=>{
  const p=play(a.product,a.tier,a.segment);
  const {current}=sequence(a);
  return '<span class="playname">'+safe(current?.title||p.name)+'</span><small>'+safe(stateText(a))+'</small>';
};
const productName=a=>safe(a.product.name);
const owner=a=>safe(a.tier===3?'Clay':a.owner);
const age=a=>a.age?a.age+'d':'Today';
const salesStatuses=['Pending','Research','Accepted','Declined'];
function selectView(i){
  view=i;
  $('query').value='';
  if(i===4){$('segment').value='';render();return}
  $('query').placeholder=['Search accounts','Search people or firms','Search plays','Search suggestions'][i];
  const opts=[engagement,stages,[],salesStatuses][i];
  $('threads').hidden=i!==0;
  $('filter').hidden=i===2;
  $('filter').replaceChildren(new Option(i===0?'All engagement':i===1?'ABM stage':'All decisions',''),...opts.map(s=>new Option(s,s)));
  if(i===3)$('filter').value='Pending';
  $('tier').replaceChildren(new Option('All tiers',''),...(i===3?[1,2]:[1,2,3]).map(t=>new Option('Tier '+t,t)));
  render();
}
function render(){
  const accounts=scoped(model.accounts), reviews=scoped(model.prospects);
  const pending=reviews.filter(r=>r.status==='Pending').length;
  document.querySelector('nav').innerHTML=views.map((v,i)=>`<button data-page="${i}" aria-pressed="${view===i}">${v}${i===3?' <em>'+pending+'</em>':''}</button>`).join('');
  document.querySelector('.filters').hidden=view===4;
  if(view===4)return home(accounts,pending);
  const people=stakeholders(accounts);
  const plays=scoped(products().flatMap(product=>Object.keys(product.segments).flatMap(seg=>[1,2,3].map(tier=>play(product,tier,seg)))));
  const items=[accounts,people,plays,reviews][view];
  const text=$('query').value.trim().toLowerCase();
  const matching=items.filter(row=>{
    const a=row.account||row;
    return (!$('tier').value||Number($('tier').value)===(a.tier||a.suggested)) &&
      (view!==0||!$('threads').value||breadth(a).label===$('threads').value) &&
      (!$('filter').value||$('filter').value===(view===1?row.abm:view===0?engagement[a.stage]:row.status)) &&
      [row.name,a.name,row.role,a.owner,a.product.name,a.reason].join(' ').toLowerCase().includes(text);
  });
  const filtered=matching;
  if(view===3)filtered.sort((a,b)=>b.score.total-a.score.total);
  if(view===0)filtered.sort((a,b)=>a.tier-b.tier||b.age-a.age);
  if(view===2)filtered.sort((a,b)=>a.tier-b.tier);
  $('title').innerHTML=views[view]+' <span>'+filtered.length+'</span>';
  let labels,cells;
  if(view===0){
    labels=['Account','Engagement','Play progress','Owner','Threading','Last touch'];
    cells=a=>[primary(a.name, tierText(a.tier)+' · '+a.product.name+' · '+segmentName(a)),stageLabel(a),progress(a),owner(a),breadth(a).label,age(a)];
  }else if(view===1){
    labels=['Stakeholder','ABM stage','Account','Last interaction','Owner'];
    cells=p=>[primary(p.name,p.role),safe(p.abm||'—'),safe(p.account.name)+'<small>'+tierText(p.account.tier)+' · '+productName(p.account)+'</small>',safe(p.last),owner(p.account)];
  }else if(view===2){
    labels=['Play','Running','Wave sequence'];
    cells=p=>[primary(p.name,'Tier '+p.tier+' · '+p.product.name+' · '+segmentName(p)),active(p).length+' active',
      '<div class="chain">'+p.steps.map((w,i)=>'<span><small>'+ (i+1)+' · '+w.team+'</small>'+safe(w.title)+'</span>').join('')+'</div>'];
  }else{
    labels=['Account','Score','Contact','Rep','Decision'];
    cells=p=>[primary(p.name,'T'+p.suggested+' · '+p.product.name+' · '+segmentName(p)), '<b>'+p.score.total+'/100</b><small>'+p.score.fit+' fit + '+p.score.timing+' signals</small>',safe(p.people[0]?.name||'Research needed')+'<small>'+safe(p.people[0]?.role||'')+'</small>',safe(p.owner),safe(p.status)+(p.tier?' · T'+p.tier:'')];
  }
  $('rows').innerHTML=filtered.length?`<table class="v${view}"><thead><tr>${labels.map(l=>'<th>'+l+'</th>').join('')}</tr></thead><tbody>${filtered.map((row,i)=>`<tr data-index="${i}">${cells(row).map(v=>'<td>'+v+'</td>').join('')}</tr>`).join('')}</tbody></table>`:'<p class="empty">No matches in this view. Try another status or tier.</p>';
  $('rows').onclick=e=>{
    const tr=e.target.closest('tr[data-index]');
    if(tr)[accountDetail,personDetail,playDetail,reviewDetail][view](filtered[Number(tr.dataset.index)]);
  };
}
function active(p){return model.accounts.filter(a=>a.product===p.product&&a.tier===p.tier&&a.segment===p.segment&&sequence(a).current)}
for(const p of streams)$('scope').add(new Option(p.name,p.id));
for(const id of ['scope','tier','query','filter','threads'])$(id).oninput=render;
document.querySelector('nav').onclick=e=>{
  const button=e.target.closest('[data-page]');
  if(button)selectView(Number(button.dataset.page));
};
$('digest').onclick=digest;
$('reset').onclick=()=>{
  if(confirm('Clear saved play edits and simulated decisions on this device?')){
    try{localStorage.removeItem(storageKey)}catch{}
    location.reload();
  }
};
$('scope').oninput=()=>{segments();render()};
segments();
function home(accounts,pending){
  const signals=recentSignals(accounts);
  $('title').textContent='From target accounts to opportunities';
  $('rows').innerHTML=`
    <p class="intro">Separate product lists make follow-up easy to miss. Give Sales and Marketing one view of who needs attention and which play comes next.</p>
    <section class="flow" aria-label="Proposed workflow">
      <article><b>01 · Clay</b>Find and enrich buyers by ICP. Score fit and signals, then draft outreach by buying role.</article>
      <article><b>02 · HubSpot</b>Route SDR reviews, run campaigns and sequences, and track engagement through to deals.</article>
      <article><b>03 · Claude</b>Coordinate plays and owners across products and segments in one workspace.</article>
      <article><b>04 · Slack</b>Prompt weekly decisions on tiers, new signals and outreach drafts.</article>
    </section>
    <div class="brief"><section><h2>Plays by tier</h2>
    <button data-tier="1">Tier 1 · Personal ↗<small>SDR approval → targeted mailer → personal sales briefing</small></button>
    <button data-tier="2">Tier 2 · Hybrid ↗<small>SDR approval → webinar or roundtable → individual follow-up</small></button>
    <button data-tier="3">Tier 3 · Automated ↗<small>Role-based outbound → content nurture → intent review</small></button>
    </section><section><h2>This week</h2>
    <button id="queue">${pending} awaiting SDR review ↗<small>Confirm the tier, stakeholders and Clay draft.</small></button>
    ${signals.map((a,i)=>`<button data-signal="${i}">${safe(a.name)} · ${safe(a.product.name)} ↗<small>${safe(a.next)}</small></button>`).join('')}
    </section></div>
    <p class="intro">Aim for faster follow-up and more qualified opportunities. Review conversion by product and segment in HubSpot.</p>`;
    <details><summary>How engagement changes the next step</summary><p><b>Sales replies</b> pause the sequence for review. Confirm intent and a next step before opening a deal.</p><p><b>Marketing engagement</b> stays in nurture until fit and repeated interest justify MQL review. Route explicit demo requests promptly.</p></details>
  $('rows').onclick=e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.id==='queue')selectView(3);
    else if(b.dataset.tier){selectView(2);$('tier').value=b.dataset.tier;render()}
    else accountDetail(signals[b.dataset.signal]);
  };
}
selectView(4);
