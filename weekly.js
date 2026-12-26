function show(title,caption,html){
  const d=$('detail');
  d.className='';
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
  const p=play(a.product,a.tier,a.segment);
  const people=stakeholders([a]);
  const {completed,pending,current}=sequence(a);
  const next=current?.action||'No steps left';
  const group=breadth(a);
  show(a.name,a.product.name+' · '+segmentName(a)+' · Tier '+a.tier,`
    <section class="block">
    <div class="split"><h3>Engagement</h3>${stageLabel(a)}</div>
    <p>${safe(a.next||'No engagement recorded yet.')}</p>
    <p>${owner(a)} · Last activity ${a.age?a.age+' days ago':'today'}</p>
    ${hubLink(a)}</section>
    <section class="block"><div class="split"><h3>Buying group</h3>${group.label}</div>
    <p>${group.count} of ${people.length} interested or evaluating</p>
    <p>${group.covered}/${a.product.requiredRoles.length} required roles identified</p>
    ${group.missing.length?'<small>Missing · '+safe(group.missing.join(', '))+'</small>':''}</section>
    <section class="block">
    <div class="split"><h3>${safe(p.name)}</h3><button id="play">Edit sequence</button></div>
    <small>${completed.length} of ${completed.length+pending.length} waves complete</small>
    <ol class="timeline">${[...completed,...pending].map((wave,i)=>{
      const done=i<completed.length;
      return `<li class="${done?'done':i===completed.length?'current':''}">
        <small>Wave ${i+1} · ${wave.team} · ${done?'Completed':i===completed.length?'Up next':'Planned'}</small>
        <b>${safe(wave.title)}</b><div>${safe(wave.action)}</div>
      </li>`;
    }).join('')}</ol>
    ${current?`<button id="complete" class="primary">Complete wave ${completed.length+1}</button>`:
      '<p>Sequence complete. No follow-up scheduled.</p>'}
    ${completed.length>a.done?'<button id="undo">Undo last completion</button>':''}
    </section><section class="block"><h3>Stakeholders · ${people.length}</h3>
    ${people.map((person,i)=>`<button class="linked" data-person="${i}"><span>${safe(person.name)}<small>${safe(person.role)}</small></span>${safe(person.abm||"—")}</button>`).join('')||'<p>No verified contacts yet.</p>'}
    </section>`);
  function updateHistory(history){
    saved.history[a.key]=history;
    persist('Account progress updated');
    render();accountDetail(a);
  }
  if(current)$('complete').onclick=()=>updateHistory([...completed,current]);
  if($('undo'))$('undo').onclick=()=>updateHistory(completed.slice(0,-1));
  $('play').onclick=()=>playDetail(p,a);
  document.querySelectorAll('[data-person]').forEach(b=>b.onclick=()=>personDetail(people[b.dataset.person]));
  if($('preview'))$('preview').onclick=()=>{
    show(a.name,'HubSpot company preview · fictional',`<p>Record ${safe(a.key)} · Engagement: ${engagement[a.stage]}</p>
      <h3>Owner</h3>${owner(a)}<h3>Play</h3>${safe(p.name)}<h3>Next action</h3>${safe(next)}
      <section class="block"><h3>Simulate a deal opening</h3><p>Stops standard plays and removes this account and its contacts from this workstream’s ABM views.</p>
      <div class="split"><button id="back">Back to account</button><button class="primary" id="handoff">Simulate deal</button></div></section>`);
    $('back').onclick=()=>accountDetail(a);
    $('handoff').onclick=()=>{
      if(!handoff(model,a.key))return;
      saved.deals.push(a.key);
      $('detail').close();
      persist(a.name+' moved to deal management');
      render();
    };
  };
}
function personDetail(person){
  const a=person.account;
  const external=(url,pattern,title)=>pattern.test(url||'')?'<a target="_blank" rel="noopener" href="'+safe(url)+'">'+title+' ↗</a>':'';
  const crm=external(person.url,/^https:\/\/app(?:-[a-z0-9]+)?\.hubspot\.com\//i,'HubSpot contact');
  const linkedin=external(person.linkedin,/^https:\/\/(?:www\.)?linkedin\.com\/in\//i,'LinkedIn');
  show(person.name,person.role,`<button id="company">${safe(a.name)} ↗</button>
    <p>${safe(a.product.name)} · ${safe(segmentName(a))} · ${owner(a)}</p>
    <section class="block"><h3>${safe(a.product.name)} · ABM stage</h3>${safe(person.abm||'No engagement yet')}
    <h3>Buying role</h3>${safe(person.buyingRole||"Unknown")}
    <h3>Clay draft · example</h3>${safe(draftFor(a,person))}<h3>Last interaction</h3>${safe(person.last)}</section>
    <section class="block"><h3>HubSpot contact</h3>${crm||'<p>Demo record · '+safe(person.id)+' · No live link</p>'}
    <p>${safe(person.role)} · ${safe(person.status)}</p>${linkedin}</section>
    <section class="block"><h3>${a.suggested?'Suggested':'Account'} play</h3>${safe(play(a.product,a.tier||a.suggested,a.segment).name)}
    ${a.enrolled?'<p>'+(a.enrolled.includes(person.id)?'Selected for outreach':'Not selected for outreach')+'</p>':''}</section>`);
  $('company').onclick=()=>a.suggested?reviewDetail(a):accountDetail(a);
}
function playDetail(p,from){
  const firms=model.accounts.filter(a=>a.product===p.product&&a.tier===p.tier&&a.segment===p.segment);
  const draft=p.steps.map(w=>({...w}));
  show(p.name,p.product.name+' · '+segmentName(p)+' · Tier '+p.tier,`
    <form id="editor">
      <label>Play name<input id="playName" type="text" maxlength="80" required value="${safe(p.name)}"></label>
      <div id="waves"></div>
      <button type="button" id="addWave">+ Add wave</button>
      <p>Changes apply to future waves for every pre-deal account in this segment and tier, including finished sequences.</p>
      <button class="primary">Save sequence</button>
    </form>
    <h3>Accounts · ${firms.length}</h3>
    ${firms.map((a,i)=>`<button class="linked" data-firm="${i}">${safe(a.name)}<small>${stateText(a)}</small></button>`).join('')}</section>`);
  function draw(focus){
    $('waves').innerHTML=draft.map((w,i)=>`<fieldset data-wave="${i}">
      <legend>Wave ${i+1}</legend>
      <div class="split">
        <select aria-label="Wave ${i+1} owner" data-field="team">
          ${['Marketing','Sales'].map(team=>'<option '+(team===w.team?'selected':'')+'>'+team+'</option>').join('')}
        </select>
        <div class="moves">
          <button type="button" data-move="-1" aria-label="Move wave ${i+1} up" ${i===0?'disabled':''}>↑</button>
          <button type="button" data-move="1" aria-label="Move wave ${i+1} down" ${i===draft.length-1?'disabled':''}>↓</button>
          <button type="button" data-remove aria-label="Remove wave ${i+1}" ${draft.length===1?'disabled':''}>Remove</button>
        </div>
      </div>
      <input type="text" aria-label="Wave ${i+1} title" data-field="title" required maxlength="64" placeholder="Wave title" value="${safe(w.title)}">
      <textarea aria-label="Wave ${i+1} instructions" data-field="action" required rows="3" maxlength="500" placeholder="What happens and when?">${safe(w.action)}</textarea>
    </fieldset>`).join('');
    if(focus!==undefined)$('waves').children[focus].querySelector('input').focus();
  }
  draw();
  $('waves').oninput=e=>{
    const el=e.target;
    draft[Number(el.closest('fieldset').dataset.wave)][el.dataset.field]=el.value;
  };
  $('waves').onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    const i=Number(btn.closest('fieldset').dataset.wave);
    if(btn.hasAttribute('data-remove')){
      draft.splice(i,1);draw(Math.min(i,draft.length-1));
    }else{
      const j=i+Number(btn.dataset.move);
      [draft[i],draft[j]]=[draft[j],draft[i]];draw(j);
    }
  };
  $('addWave').onclick=()=>{
    draft.push({id:crypto.randomUUID(),team:'Marketing',title:'',action:''});
    draw(draft.length-1);
  };
  document.querySelectorAll('[data-firm]').forEach(b=>b.onclick=()=>accountDetail(firms[b.dataset.firm]));
  $('editor').onsubmit=e=>{
    e.preventDefault();
    for(const el of e.target.querySelectorAll('[required]')){
      if(!el.value.trim()){el.focus();return}
    }
    for(const a of firms)saved.history[a.key]=sequence(a).completed;
    saved.edits[p.key]={name:$('playName').value.trim(),steps:draft};
    persist('Sequence saved');render();
    if(from)accountDetail(from);else $('detail').close();
  };
}
function reviewDetail(p){
  const {product,score}=p;
  const contacts=stakeholders([p]);
  show(p.name,product.name+' · '+segmentName(p),`
    <div class="split"><b>Suggested Tier ${p.suggested}</b><b>${score.total}/100</b></div>
    <p>${safe(p.owner)} · HubSpot task ${safe(p.task)}</p>
    <section class="block"><h3>Why this account?</h3>
    <p>${score.fit} fit + ${score.timing} signals · ${safe(score.signals.map(s=>s.label).join(' · '))}</p>
    </section>
    <form id="review"><section class="block"><h3>Who to contact</h3>
    ${contacts.map((person,i)=>`<div class="linked"><input aria-label="Select ${safe(person.name)}" type="checkbox" name="selected" value="${safe(person.id)}" ${p.status!=='Pending'?'disabled':''} ${(p.selection||[]).includes(person.id)?'checked':''}>
    <button type="button" data-contact="${i}">${safe(person.name)} ↗<small>${safe(person.role)} · ${safe(person.buyingRole)}</small><small>Clay draft · ${safe(draftFor(p,person))}</small></button></div>`).join('')}
    </section><section class="block">
    ${p.status==='Pending'?`<h3>Choose the play</h3>
    ${[1,2].map(t=>`<label><input name="tier" type="radio" value="${t}" ${t===(p.choice||p.suggested)?'checked':''}> Tier ${t} · ${safe(play(product,t,p.segment).name)}</label>`).join('')}
    <label>Feedback for Clay<textarea name="reason" maxlength="300" placeholder="What should change?">${safe(p.note||'')}</textarea></label>
    <div class="split"><button type="button" id="decline">Decline</button><button type="button" id="research">Request research</button><button class="primary" id="accept">Accept &amp; enrol</button></div>
    `:`<h3>${p.status}${p.tier?' · Tier '+p.tier:''}</h3>${safe(p.feedback)}`}</section></form>`);
  document.querySelectorAll('[data-contact]').forEach(btn=>btn.onclick=()=>personDetail(contacts[btn.dataset.contact]));
  if(p.status!=='Pending')return;
  function sync(){
    const form=new FormData($('review'));
    p.selection=form.getAll('selected');
    p.choice=Number(form.get('tier'));
    p.note=form.get('reason').trim();
    $('accept').disabled=!p.selection.length;
  }
  $('review').oninput=sync;
  sync();
  function decide(status){
    sync();
    const tier=p.choice,reason=p.note,selected=p.selection;
    if(!applyReview(model,p.key,status,tier,reason,selected))return;
    saved.reviews.push({key:p.key,status,tier,reason,selected});
    $('detail').close();render();
    persist(p.name+(p.tier?' enrolled · '+play(product,p.tier,p.segment).name:' · '+status));
  }
  $('review').onsubmit=e=>{e.preventDefault();decide('Accepted')};
  $('decline').onclick=()=>decide('Declined');
  $('research').onclick=()=>decide('Research');
}
function recentSignals(accounts){
  return accounts.filter(a=>a.next&&a.age<=7&&a.stage>0).sort((a,b)=>a.age-b.age).slice(0,2);
}
function draftFor(a,p){
  const topic=a.product.id==='loom'?'stock transfers':'hotel energy use';
  if(p.buyingRole==='Gatekeeper')return 'Who would be best placed to review '+topic+' at '+a.name+'?';
  if(p.buyingRole==='Economic buyer')return 'Would a cost comparison for '+topic+' help your team assess potential savings?';
  return 'Could we walk through one example of '+topic+' using a scenario from '+a.name+'?';
}
function digest(){
  const accounts=scoped(model.accounts),reviews=scoped(model.prospects);
  const pending=reviews.filter(r=>r.status==='Pending');
  const signals=recentSignals(accounts);
  const sample=pending.find(r=>r.people.length)||accounts.find(a=>a.tier===3&&a.people.length);
  const lines=['Weekly GTM brief · '+products().map(p=>p.name).join(' / ')+' · '+$('segment').selectedOptions[0].text,
    '', 'New accounts · '+reviews.length+' sent to review · '+accounts.filter(a=>a.via==='Clay').length+' routed to nurture',
    ...pending.map(r=>r.owner+' · '+r.name+' — accept Tier '+r.suggested+' or revise in HubSpot?'),
    ...(pending.length?[]:['No pending SDR decisions.']),
    '', 'Recent activity · existing accounts',
    ...signals.map(a=>a.owner+' · '+a.name+' — '+a.next+' Next: '+(sequence(a).current?.title||'Review follow-up.')),
    ...(signals.length?[]:['No recent engaged accounts.']),
    ...(sample?['','Check the Clay draft · '+sample.people[0].name+' · '+sample.people[0].buyingRole,
      '“'+draftFor(sample,sample.people[0])+'”','Does this match the buyer’s role and recent activity?']:[])];
  show('Weekly Slack digest','Preview only · nothing sent','<textarea aria-label="Slack message" id="copytext" readonly rows="16">'+safe(lines.join('\n'))+'</textarea><button class="primary" id="copy">Copy digest</button>');
  $('copy').onclick=async()=>{
    $('copytext').select();
    try{await navigator.clipboard.writeText($('copytext').value);$('copy').textContent='Copied'}
    catch{$('copy').textContent='Selected · copy with your keyboard'}
  };
}
