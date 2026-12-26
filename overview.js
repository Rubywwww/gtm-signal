const $=id=>document.getElementById(id);
const safe=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const model=snapshot(streams);
const storageKey='gtm-demo-v4';
let saved={reviews:[],edits:{}};
try{
  const data=JSON.parse(localStorage.getItem(storageKey));
  if(data&&Array.isArray(data.reviews)&&data.edits){
    saved=data;
    for(const r of saved.reviews)applyReview(model,r.key,r.status,r.tier,r.reason);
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
function play(product,tier){
  const [name,...waves]=product.plays[tier];
  const key=product.id+'/'+tier;
  const steps=waves.map(([team,title,action],i)=>({id:'wave'+i,team,title,action}));
  return {key,product,tier,name,steps,...saved.edits[key]};
}
function sequence(a){
  return sequenceFor(a,play(a.product,a.tier).steps,saved.history[a.key]);
}
function stateText(a){
  const {completed,total,current}=sequence(a);
  return current ? 'Wave '+(completed.length+1)+' of '+total+' · '+current.team :
    completed.length+'/'+total+' done · No steps left';
}
const views=['Accounts','People','Plays','Sales review'];
let view=0;
const products=()=>streams.filter(p=>!$('scope').value||p.id===$('scope').value);
const scoped=rows=>rows.filter(a=>products().includes(a.product));
const tierText=t=>'T'+t;
const stageLabel=a=>'<span class="dot s'+a.stage+'">'+stages[a.stage]+'</span>';
const primary=(label,sub)=>'<button class="rowname">'+safe(label)+'</button><small>'+safe(sub)+'</small>';
const progress=a=>{
  const p=play(a.product,a.tier);
  const {current}=sequence(a);
  return '<span class="playname">'+safe(current?.title||p.name)+'</span><small>'+safe(stateText(a))+'</small>';
};
const productName=a=>safe(a.product.name);
const owner=a=>safe(a.tier===3?'Clay':a.owner);
const age=a=>a.age?a.age+'d':'Today';
const salesStatuses=['Pending','Accepted','Declined'];
function selectView(i){
  view=i;
  $('query').value='';
  $('query').placeholder=['Search accounts','Search people or firms','Search plays','Search suggestions'][i];
  const opts=[stages,[...new Set(stakeholders(model.accounts).map(p=>p.status))],[],salesStatuses][i];
  $('filter').hidden=i===2||i===0;
  $('filter').replaceChildren(new Option(i===0?'All stages':'All statuses',''),...opts.map(s=>new Option(s,s)));
  if(i===3)$('filter').value='Pending';
  $('tier').replaceChildren(new Option('All tiers',''),...(i===3?[1,2]:[1,2,3]).map(t=>new Option('Tier '+t,t)));
  render();
}
function render(){
  const accounts=scoped(model.accounts), reviews=scoped(model.prospects);
  const pending=reviews.filter(r=>r.status==='Pending').length;
  const people=stakeholders(accounts);
  const plays=products().flatMap(product=>[1,2,3].map(tier=>play(product,tier)));
  const items=[accounts,people,plays,reviews][view];
  const text=$('query').value.trim().toLowerCase();
  const matching=items.filter(row=>{
    const a=row.account||row;
    return (!$('tier').value||Number($('tier').value)===(a.tier||a.suggested)) &&
      (view===0||!$('filter').value||$('filter').value===(row.status||stages[a.stage])) &&
      [row.name,a.name,row.role,a.owner,a.product.name,a.reason].join(' ').toLowerCase().includes(text);
  });
  const filtered=matching.filter(a=>view!==0||!$('filter').value||stages[a.stage]===$('filter').value);
  if(view===0)filtered.sort((a,b)=>a.tier-b.tier||b.age-a.age);
  if(view===2)filtered.sort((a,b)=>a.tier-b.tier);
  document.querySelector('nav').innerHTML=views.map((v,i)=>`<button data-page="${i}" aria-pressed="${view===i}">${v}${i===3?' <em>'+pending+'</em>':''}</button>`).join('');
  $('title').innerHTML=views[view]+' <span>'+filtered.length+'</span>';
  $('summary').hidden=view!==0;
  $('summary').innerHTML=view===0 ? report(products(),matching).map((m,i)=>
    '<button class="dot s'+i+'" data-stage="'+i+'" aria-pressed="'+($('filter').value===m.label)+'">'+m.label+' <b>'+m.actual+'</b></button>').join('') : '';
  let labels,cells;
  if(view===0){
    labels=['Account','ABM stage','Play progress','Owner','People','Last touch'];
    cells=a=>[primary(a.name, tierText(a.tier)+' · '+a.product.name),stageLabel(a),progress(a),owner(a),a.people.length,age(a)];
  }else if(view===1){
    labels=['Stakeholder','Status','Account','Last interaction','Owner'];
    cells=p=>[primary(p.name,p.role),safe(p.status),safe(p.account.name)+'<small>'+tierText(p.account.tier)+' · '+productName(p.account)+'</small>',safe(p.last),owner(p.account)];
  }else if(view===2){
    labels=['Play','Running','Wave sequence'];
    cells=p=>[primary(p.name,'Tier '+p.tier+' · '+p.product.name),active(p).length+' active',
      '<div class="chain">'+p.steps.map((w,i)=>'<span><small>'+ (i+1)+' · '+w.team+'</small>'+safe(w.title)+'</span>').join('')+'</div>'];
  }else{
    labels=['Suggestion','Decision','Why now','Rep','HubSpot'];
    cells=p=>[primary(p.name,'Suggested T'+p.suggested+' · '+p.product.name),safe(p.status)+(p.tier?' · T'+p.tier:''),safe(p.reason)+'<small>'+safe(p.source)+'</small>',safe(p.owner),safe(p.task)];
  }
  $('rows').innerHTML=filtered.length?`<table class="v${view}"><thead><tr>${labels.map(l=>'<th>'+l+'</th>').join('')}</tr></thead><tbody>${filtered.map((row,i)=>`<tr data-index="${i}">${cells(row).map(v=>'<td>'+v+'</td>').join('')}</tr>`).join('')}</tbody></table>`:'<p class="empty">No matches in this view. Try another status or tier.</p>';
  $('rows').onclick=e=>{
    const tr=e.target.closest('tr[data-index]');
    if(tr)[accountDetail,personDetail,playDetail,reviewDetail][view](filtered[Number(tr.dataset.index)]);
  };
}
function active(p){return model.accounts.filter(a=>a.product===p.product&&a.tier===p.tier&&sequence(a).current)}
for(const p of streams)$('scope').add(new Option(p.name,p.id));
for(const id of ['scope','tier','query','filter'])$(id).oninput=render;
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
$('summary').onclick=e=>{
  const button=e.target.closest('[data-stage]');
  if(!button)return;
  const label=stages[Number(button.dataset.stage)];
  $('filter').value=$('filter').value===label?'':label;
  render();
  $('summary').querySelector('[data-stage="'+button.dataset.stage+'"]').focus();
};
selectView(0);
