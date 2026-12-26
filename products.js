// Static demo inputs only. Keys reference the shared signal dashboard's account IDs.
// Add another entry to enable the workspace switcher.
const PRODUCTS = [{
  id: 'uncheck',
  name: 'UnCheck',
  objective: 'Turn a disclosure review problem into an agreed checklist evaluation.',
  positioning: 'Audit teams can check routine disclosures and arithmetic, trace the evidence and leave unresolved items with a reviewer.',
  audience: 'UK audit practices with a technology team and a repeatable review decision. Verify the contracting practice rather than global network figures.',
  size: { revenueGBP: 50000000, staff: 500 },
  requirements: {
    ukAudit: 'UK audit practice', team: 'Technology team', workflow: 'Rule-based check using supplied accounts'
  },
  tiers: ['Strategic accounts', 'Verified practices', 'Wider market'],
  plays: [
    {id:'request', owner:'Sales', title:'Respond to the evaluation request', codes:['S2'], days:7,
      buyer:'Requesting reviewer', action:'Confirm the decision to test and agree an expert reviewer.', outcome:'Evaluation scoped', due:'Today'},
    {id:'filing', owner:'Sales', title:'Offer a private filing walkthrough', tiers:[1], codes:['S1','S3'], days:14,
      buyer:'Audit partner', action:'Reference the recent engagement. Bring a reviewer-approved filing example and one unresolved question. Use a sample if verification is missing.', outcome:'Checklist and reviewer agreed', due:'Within 2 days'},
    {id:'executive', owner:'Marketing', title:'Convene an executive roundtable', tiers:[1],
      buyer:'Audit leadership', action:'Invite methodology leads to discuss when an automated answer needs human review.',outcome:'Private briefing requested',due:'This week'},
    {id:'clinic', owner:'Marketing', title:'Run a disclosure review clinic', tiers:[2],
      buyer:'Audit methodology leads', action:'Invite peers to compare exception handling on one sample disclosure. Pass agreed benchmark requests to Sales.',outcome:'Private benchmarks requested',due:'This week'},
    {id:'education', owner:'Marketing', title:'Publish a discrepancy challenge', tiers:[3],
      buyer:'Audit practitioners', action:'Use illustrative accounts in an open webinar. Verify fit before any direct follow-up.',outcome:'Qualified registrations',due:'This week'}
  ],
  accounts: {
    qa: {tier:1, relationship:'Known partner', revenueGBP:85000000, ukAudit:true, team:true, workflow:true},
    hb: {tier:2, relationship:'No introduction', staff:520, ukAudit:true, team:true, workflow:true},
    pv: {tier:1, relationship:'Existing conversation', hold:'Owner review pending. Check the existing tool and reply before contact.'},
    cf: {tier:3, relationship:'Unknown', ukAudit:true, staff:180},
    el: {tier:2, relationship:'Warm introduction', ukAudit:true, staff:640, team:true, workflow:true}
  }
}];
if (typeof module !== 'undefined') module.exports = PRODUCTS;
