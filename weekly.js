function show(title,caption,html){
  const d=$('detail');
  d.innerHTML=`<button id="close" aria-label="Close">×</button><small>${safe(caption)}</small><h2 id="record">${safe(title)}</h2>${html}`;
  $('close').onclick=()=>d.close();
  if(!d.open)d.showModal();
  d.scrollTop=0;
  $('close').focus();
}
function hubLink(a){
  if(/^https:\/\/app(?:-[a-z0-9]+)?\.hubspot\.com\//i.test(a.url||'')){
    return '<a href="'+safe(a.url)+'" target="_blank" rel="noopener">Open HubSpot record ↗</a>';
  }
  return '<button id="preview">HubSpot record · demo</button>';
}
function accountDetail(a){
  const p=play(a.product,a.tier);
  const people=stakeholders([a]);
  const next=a.next||p.steps[a.done]||'Review completion';
  show(a.name,a.product.name+' · Tier '+a.tier,`
    <div class="split">${stageLabel(a)} ${hubLink(a)}</div>
    <p>${owner(a)} · Last activity ${a.age?a.age+' days ago':'today'}</p>
    <h3>Next action</h3><p>${safe(next)}</p>
    <h3>${a.stage===4?'Completed':'Current'} play</h3>
    <button id="play">${safe(p.name)} ↗</button>
    <ol>${p.steps.map((s,i)=>'<li class="'+(i<a.done?'finished':'')+'">'+safe(s)+(i===a.done?' <b>· Next</b>':'')+'</li>').join('')}</ol>
    <h3>Stakeholders · ${people.length}</h3>
    ${people.map((person,i)=>`<button class="linked" data-person="${i}"><span>${safe(person.name)}<small>${safe(person.role)}</small></span>${safe(person.status)}</button>`).join('')||'<p>No verified contacts yet.</p>'}
    ${a.via?'<p>Enrolled via '+a.via+' · '+safe(a.source)+'</p>':''}`);
  $('play').onclick=()=>playDetail(p,a);
  document.querySelectorAll('[data-person]').forEach(b=>b.onclick=()=>personDetail(people[b.dataset.person]));
  if($('preview'))$('preview').onclick=()=>{
    show(a.name,'HubSpot company preview · fictional',`<p>Record ${safe(a.key)} · ${stages[a.stage]}</p>
      <h3>Owner</h3>${owner(a)}<h3>Play</h3>${safe(p.name)}<h3>Next action</h3>${safe(next)}
      <p>No live CRM record is connected.</p><button id="back">Back to account</button>`);
    $('back').onclick=()=>accountDetail(a);
  };
}
function personDetail(person){
  const a=person.account;
  show(person.name,person.role,`<button id="company">${safe(a.name)} ↗</button>
    <p>${safe(a.product.name)} · Tier ${a.tier} · ${owner(a)}</p>
    <h3>Contact status</h3>${safe(person.status)}
    <h3>Last interaction</h3>${safe(person.last)}
    <h3>Account play</h3>${safe(play(a.product,a.tier).name)}`);
  $('company').onclick=()=>accountDetail(a);
}
function playDetail(p,from){
  const firms=active(p);
  const fields={name:'Play name',marketing:'Marketing actions',sales:'Sales actions',handoff:'Handoff criteria'};
  show(p.name,p.product.name+' · Tier '+p.tier,`
    <form id="editor">${Object.entries(fields).map(([key,label])=>`<label>${label}<textarea name="${key}" rows="${key==='name'?1:2}" maxlength="220" required>${safe(p[key])}</textarea></label>`).join('')}
    <p>Changes apply to this workstream and tier on this device.</p><button class="primary">Save play</button></form>
    <h3>Running accounts · ${firms.length}</h3>
    ${firms.map((a,i)=>`<button class="linked" data-firm="${i}">${safe(a.name)}${stageLabel(a)}</button>`).join('')}`);
  document.querySelectorAll('[data-firm]').forEach(b=>b.onclick=()=>accountDetail(firms[b.dataset.firm]));
  $('editor').onsubmit=e=>{
    e.preventDefault();
    const data=Object.fromEntries(new FormData(e.target));
    for(const key in fields)if(!data[key].trim()){e.target.elements[key].focus();return}
    saved.edits[p.key]=data;
    persist('Play updated');
    render();
    if(from)accountDetail(from);else $('detail').close();
  };
}
function reviewDetail(p){
  const {product}=p;
  show(p.name,product.name+' · HubSpot task '+p.task,`
    <p>${safe(p.source)} · ${safe(p.reason)}</p>
    <p>Assigned to ${safe(p.owner)} · Suggested Tier ${p.suggested}</p>
    <h3>Known contacts</h3>${p.people.map(c=>safe(c[0]+' · '+c[1])).join('<br>')||'No verified contacts'}
    ${p.status==='Pending'?`<form id="review"><h3>Rep decision</h3>
    ${[1,2].map(t=>`<label><input name="tier" type="radio" value="${t}" ${t===p.suggested?'checked':''}> Tier ${t} · ${safe(play(product,t).name)}</label>`).join('')}
    <label>Feedback for the weekly Clay review<textarea name="reason" maxlength="300" placeholder="Optional reason for changing or declining"></textarea></label>
    <div class="split"><button type="button" id="decline">Decline</button><button class="primary">Accept &amp; enrol</button></div>
    <p>Demo only. No messages or CRM updates.</p></form>`:`<h3>${p.status}${p.tier?' · Tier '+p.tier:''}</h3>${safe(p.feedback)}`}`);
  if(!$('review'))return;
  function decide(status){
    const form=new FormData($('review'));
    const tier=Number(form.get('tier')),reason=form.get('reason').trim();
    if(!applyReview(model,p.key,status,tier,reason))return;
    saved.reviews.push({key:p.key,status,tier,reason});
    $('detail').close();render();
    persist(p.name+(p.tier?' enrolled · '+play(product,p.tier).name:' declined'));
  }
  $('review').onsubmit=e=>{e.preventDefault();decide('Accepted')};
  $('decline').onclick=()=>decide('Declined');
}
function digest(){
  const accounts=scoped(model.accounts),reviews=scoped(model.prospects);
  const pending=reviews.filter(r=>r.status==='Pending');
  const stale=accounts.filter(a=>a.stage!==4&&a.tier!==3&&a.age>=7);
  const log=reviews.filter(r=>r.status!=='Pending');
  const lines=['Weekly GTM review · 30 June · '+products().map(p=>p.name).join(' / '),
    report(products(),accounts).map(m=>m.label+' '+m.actual+'/'+m.target).join(' · '),
    '', 'HubSpot decisions needed ('+pending.length+')',
    ...pending.map(r=>r.owner+' · '+r.name+' · T'+r.suggested+' · '+r.task),
    '', 'No activity for 7+ days ('+stale.length+')',
    ...stale.map(a=>a.owner+' · '+a.name+' · '+a.next),
    '', 'Clay review · '+accounts.filter(a=>a.via==='Clay').length+' routed directly to nurture',
    ...log.map(r=>r.name+' · '+r.source+' · '+r.status+(r.tier?' T'+r.tier:'')+(r.feedback?' · '+r.feedback:'')),
    'Review declines and tier changes before adjusting next week’s matching rules.'];
  show('Weekly Slack digest','Preview only · nothing sent','<textarea aria-label="Slack message" id="copytext" readonly rows="16">'+safe(lines.join('\n'))+'</textarea><button class="primary" id="copy">Copy digest</button>');
  $('copy').onclick=async()=>{
    $('copytext').select();
    try{await navigator.clipboard.writeText($('copytext').value);$('copy').textContent='Copied'}
    catch{$('copy').textContent='Selected · copy with your keyboard'}
  };
}
