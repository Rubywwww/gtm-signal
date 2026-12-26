// Pure, product-independent routing. Snapshot age is relative to today.
function planWeek(product, rows, events, asOf = 0) {
  const decisions = [];
  for (const {acc, s} of rows) {
    const profile = product.accounts[acc.id];
    if (!profile) continue;
    const evidence = events.filter(e => e.acc === acc.id && e.ago >= asOf)
      .map(e => ({...e, age:e.ago - asOf})).sort((a,b) => a.age - b.age);
    const checks = Object.entries(product.requirements);
    const failed = checks.filter(([k]) => profile[k] === false);
    const missing = checks.filter(([k]) => profile[k] !== true);
    if (product.size && !profile.sizeException &&
        !Object.entries(product.size).some(([k,min]) => profile[k] >= min)) {
      missing.push(['size','Verify practice size or document an exception']);
    }
    const fit = failed.length ? 'Outside ICP' : missing.length ? 'Unverified' : 'Verified';
    const gaps = (failed.length ? failed : missing).map(([,label])=>label);
    const block = profile.suppressed ? 'Contact suppressed' : profile.hold;
    const play = product.plays.find(p =>
      (!p.tiers || p.tiers.includes(profile.tier)) &&
      (!p.codes || evidence.some(e => p.codes.includes(e.code) && e.age <= p.days)));
    let task;
    if (block || failed.length) {
      task = {id:'hold',owner:'Hold',title:'Pause outreach',action:block || gaps.join(' · '),due:'No contact'};
    } else if (profile.existing) {
      task = {id:'existing',owner:'Sales',title:'Review with account owner',action:'Check the open relationship before any new activity.',due:'This week'};
    } else if (missing.length || !play) {
      task = {id:'review',owner:'Research',title:'Confirm account fit',action:gaps.join(' · ') || 'Select a suitable play.',due:'Before outreach'};
    } else task = play;
    decisions.push({acc, profile, fit, gaps, evidence, readiness:s.total, timing:s.tier, task});
  }
  return decisions.sort((a,b) => a.profile.tier-b.profile.tier || b.readiness-a.readiness);
}
if (typeof module !== 'undefined') module.exports = planWeek;
