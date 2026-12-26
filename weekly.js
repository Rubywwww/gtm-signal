// Account detail and a preview of the rep's external HubSpot task.
function openDetail(item) {
  const dialog = $('detail');
  const {product,owner,name} = item;
  const lead = model.prospects.find(p=>p.key===item.key);
  let content = '';
  if (item.task) {
    content = `<h3>HubSpot task · ${safe(item.task)}</h3>
      <p>${safe(item.source)} · ${safe(item.reason)}</p>
      <p>Assigned to ${safe(owner)} · ${safe(item.status)}</p>`;
    if (item.status==='Pending') {
      content += `<form id="review"><fieldset><legend>Preview the rep’s decision</legend>
        <p>Acceptance with a tier enrols this account in the selected play. Declining leaves it out.</p>
        ${Object.entries(product.plays).map(([tier,play])=>`<label><input type="radio" name="tier" value="${tier}" required>
        Tier ${tier} · ${safe(play[0])}</label>`).join('')}
        </fieldset><div class="actions"><button type="button" id="decline">Decline</button><button class="accept">Accept &amp; enrol</button></div>
        <p>Simulation only. No HubSpot changes or messages. Refresh to reset.</p></form>`;
    } else if(item.tier) content += '<h3>Tier '+item.tier+' · '+safe(product.plays[item.tier][0])+'</h3>';
  } else {
    const [play,...steps]=product.plays[item.tier];
    content = `<p>${safe(owner)} · Tier ${item.tier} · ${stages[item.stage]}</p>
      <h3>${safe(play)}</h3><ol>${steps.map((step,i)=>`<li>${safe(step)} <small>${i<item.done?'Done':i===item.done?'Next':'Planned'}</small></li>`).join('')}</ol>
      <h3>Next action</h3><p>${safe(item.next)}</p>
      ${lead?'<p>Enrolled from '+safe(lead.source)+' · '+safe(lead.task)+'</p>':''}
      <details><summary>Buyer and commercial path</summary><p>${safe(product.buyer)}</p>
      <p>${safe(product.proof)}</p><p>${safe(product.path)}</p></details>`;
  }
  dialog.innerHTML=`<button id="close" aria-label="Close details">×</button>
    <span class="eyebrow">${safe(product.name)} · ${safe(product.market)}</span><h2 id="accountName">${safe(name)}</h2>${content}`;
  $('close').onclick=()=>dialog.close();
  if ($('review')) {
    function resolve(status,tier) {
      if (!applyReview(model,item.key,status,tier)) return;
      dialog.close();
      render();
      $('feedback').textContent=name+(item.tier?' enrolled in Tier '+tier+' · '+product.plays[tier][0]:' declined. No enrolment.');
    }
    $('decline').onclick=()=>resolve('Declined');
    $('review').onsubmit=e=>{
      e.preventDefault();
      resolve('Accepted',Number(new FormData(e.target).get('tier')));
    };
  }
  dialog.showModal();
}
