// Static demo inputs only. Keys reference the shared signal dashboard's account IDs.
// Discovery source and CRM snapshot are fictional.
const PRODUCTS = [{
  id: 'uncheck',
  name: 'UnCheck',
  audienceShort:'UK audit practices',
  drafts:{
    filing:'Would a private walkthrough of one disclosure check be useful? We can compare the evidence with your checklist and flag where reviewer judgement is needed.',
    clinic:'How do your teams document disclosure exceptions? Join a peer clinic to compare approaches on the same sample accounts.',
    executive:'Join a small group of audit leaders to discuss where automated checks should stop and reviewer judgement begins.',
    request:'Which disclosure question should we test together on a sample set of accounts?',
    education:'Can you spot the discrepancy between the statement and its note? Bring your answer to our open webinar.'
  },
  discovery:['Search for statutory audit and assurance services','Match firms with similar review volume and practice structure','Watch audit hiring, acquisitions and review projects'],
  experiment:'Compare clinic attendees who request benchmarks with those who only download the worksheet.',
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
      buyer:'Audit partner', action:'Follow up after the direct mail or webinar. Bring a reviewer-approved filing example and one unresolved question. Use a sample if verification is missing.', outcome:'Checklist and reviewer agreed', due:'Within 2 days'},
    {id:'executive', owner:'Marketing', title:'Convene an executive roundtable', tiers:[1],
      buyer:'Audit leadership', action:'Start with direct mail and a QR landing page. Invite methodology leads to discuss when an automated answer needs human review.',outcome:'Private briefing requested',due:'This week'},
    {id:'clinic', owner:'Marketing', title:'Run a disclosure review clinic', tiers:[2],
      buyer:'Audit methodology leads', action:'Run a peer webinar or roundtable to compare exception handling on one sample disclosure. Pass agreed benchmark requests to Sales.',outcome:'Private benchmarks requested',due:'This week'},
    {id:'education', owner:'Marketing', title:'Publish a discrepancy challenge', tiers:[3],
      buyer:'Audit practitioners', action:'Use illustrative accounts in an open webinar. Verify fit before any direct follow-up.',outcome:'Qualified registrations',due:'This week'}
  ],
  accounts: {
    qa: {source:0, contact:'Audit partner', tier:1, relationship:'Known partner', revenueGBP:85000000, ukAudit:true, team:true, workflow:true},
    hb: {source:1, contact:'Head of audit methodology', tier:2, relationship:'No introduction', staff:520, ukAudit:true, team:true, workflow:true},
    pv: {source:0, contact:'Audit partner', tier:1, relationship:'Existing conversation', hold:'Owner review pending. Check the existing tool and reply before contact.'},
    cf: {source:2, contact:'Technology lead', tier:3, relationship:'Unknown', ukAudit:true, staff:180},
    el: {source:2, contact:'Digital audit lead', tier:2, relationship:'Warm introduction', ukAudit:true, staff:640, team:true, workflow:true}
  }
}, {
  id:'platform', name:'Platform', audienceShort:'Financial services teams',
  drafts:{
    demo:'Which decision would you like to test in the demo? We can start with a redacted message and one rule from your team.',
    policy:'Could we walk through a single policy decision with your AI and compliance leads and agree when it needs human review?',
    workshop:'Join our workshop to compare how risk teams test a written policy against the same set of messages.',
    guide:'Join an open session on evaluating AI outputs against written rules. We will work through a pass, a fail and an uncertain case.'
  },
  objective:'Agree a controlled evaluation of one regulated decision.',
  positioning:'Test whether a supplied message satisfies explicit business rules. Show the evidence for each decision and escalate uncertainty.',
  audience:'Financial services teams with clear rules, an AI owner and a high-consequence decision answerable from supplied context.',
  discovery:['Find regulated lenders, insurers and payment firms','Match teams running similar decision workflows','Monitor AI launches, risk hires and evaluation requests'],
  experiment:'Compare evaluation starts for teams with written test cases versus teams still defining rules.',
  requirements:{owner:'AI team', rule:'Discrete decision', context:'Supplied context is sufficient'},
  tiers:['Strategic accounts','Verified use cases','Wider market'],
  plays:[
    {id:'demo',owner:'Sales',title:'Scope a technical evaluation',codes:['S2'],days:7,buyer:'Risk lead',action:'Ask for a redacted input, the applicable rule and the expected verdict. Agree a review date.',outcome:'Test cases agreed',due:'Today'},
    {id:'policy',owner:'Sales',title:'Walk through one policy decision',tiers:[1],buyer:'AI and compliance leads',action:'Invite both owners to review a pass, a fail and an uncertain verdict.',outcome:'Decision owner identified',due:'Within 2 days'},
    {id:'workshop',owner:'Marketing',title:'Host a rule evaluation workshop',tiers:[2],buyer:'Model risk teams',action:'Compare example policies with a shared test set. Refer requests for private trials to Sales.',outcome:'Trial requests',due:'This week'},
    {id:'guide',owner:'Marketing',title:'Share the evaluation guide',tiers:[3],buyer:'AI practitioners',action:'Offer an open webinar on testing model outputs against written policies.',outcome:'Qualified registrations',due:'This week'}
  ],
  accounts:{
    nw:{tier:1,source:2,contact:'Head of Compliance',relationship:'Known contact',owner:true,rule:true,context:true},
    bw:{tier:1,source:0,contact:'Chief Risk Officer',relationship:'Demo requested',owner:true,rule:true,context:true},
    ll:{tier:2,source:1,contact:'Head of Data',relationship:'Known contact',owner:true,rule:true,context:true},
    cb:{tier:2,source:2,contact:'Head of Model Risk',relationship:'Replied',owner:true,rule:true,context:true},
    hi:{tier:1,source:0,contact:'Claims lead',relationship:'Asked to wait',hold:'Revisit next quarter at the buyer’s request.'},
    kw:{tier:3,source:2,contact:'CTO',relationship:'Unknown',owner:true},
    mt:{tier:3,source:0,contact:'AI lead',relationship:'Webinar registration',owner:true,rule:true,context:true}
  }
}];
if (typeof module !== 'undefined') module.exports = PRODUCTS;
