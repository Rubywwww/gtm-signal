// Fictional quarter snapshot. Each stream models a separate set of Clay tables.
const streams = [
  {
    id: 'loom', name: 'Loomyard', market: 'Apparel inventory',
    buyer: 'Merchandising director', proof: 'Replay a stock transfer across three stores',
    path: 'Stock replay → regional trial → annual store licence',
    dealGoal: 3, dealIds: ['a6'],
    plays: {
      1: ['Stock discrepancy outreach',
        ['Marketing','Chocolate mailer','Send a chocolate bar with a QR link to a stock replay. Confirm delivery before handing over.'],
        ['Sales','Personalised finding','After delivery, email the merchandising lead a verified stock mismatch from their sample data. Offer to replay the transfer together.']],
      2: ['Merchandising clinic',
        ['Marketing','Invite planners','Send a clinic invitation to regional planners.'],
        ['Marketing','Host the clinic','Compare replenishment choices. Capture requests for a private review.'],
        ['Sales','Private follow-up','Send the requested plan and agree a review date.']],
      3: ['Stockroom field guide',
        ['Marketing','Share guide','Send the stockroom field guide to eligible subscribers.'],
        ['Marketing','Demo invitation','Invite readers to the open demo.'],
        ['Marketing','Send recording','Share the replay and flag evaluation requests for review.']]
    },
    accounts: [
      ['a1','Palegrove Apparel','Jo Chen',1,1,2,'Mailer delivered. Buyer asked about transfer costs across three shops.'],
      ['a2','Rindle Studio','Jo Chen',2,1,4,'The planner replied asking for clinic dates.'],
      ['a3','Cloud Hem','Sam Vale',3,1,11,'The retail lead visited the guide landing page.'],
      ['a4','Moss & Spindle','Sam Vale',1,2,1,'The regional team held a discovery meeting to assess fit.'],
      ['a5','Purlway Stores','Jo Chen',2,2,7,'The planning lead attended the clinic.'],
      ['a6','Thimble North','Sam Vale',1,2,6,'Hand over store rollout to onboarding']
    ],
    prospects: [
      ['p1','Birchweft','Jo Chen','Signal','Hiring a regional inventory planner','HS-1041'],
      ['p2','Alto Thread','Sam Vale','Lookalike','Similar store count and seasonal replenishment cycle','HS-1042'],
      ['p3','Sable Fold','Jo Chen','Signal','Opened a second distribution centre',null]
    ]
  },
  {
    id: 'cove', name: 'Covebeam', market: 'Hotel energy',
    buyer: 'Hotel facilities manager', proof: 'Compare heating schedules with occupancy at one hotel',
    path: 'Site review → seasonal pilot → group subscription',
    dealGoal: 2, dealIds: ['b6'],
    plays: {
      1: ['On-site energy review',
        ['Sales','Choose a hotel','Agree a test property with the facilities lead.'],
        ['Marketing','Prepare comparison','Send the occupancy and heating schedule comparison.'],
        ['Sales','Discovery follow-up','Confirm the decision criteria with the facilities lead.'],
        ['Sales','Executive briefing','Invite the sponsor to review fit before opening an opportunity.']],
      2: ['Facilities roundtable',
        ['Marketing','Invite operators','Invite facilities leads to a peer discussion.'],
        ['Marketing','Host roundtable','Compare heating schedules and collect benchmark requests.'],
        ['Sales','Site follow-up','Share the checklist with interested operators and book a site review.']],
      3: ['Energy savings webinar',
        ['Marketing','Invite subscribers','Share the public webinar invitation.'],
        ['Marketing','Host webinar','Show a sample comparison.'],
        ['Marketing','Share replay','Send the recording and review specific requests.']]
    },
    accounts: [
      ['b1','Ember Quay Hotels','Ari Moss',1,2,3,'The facilities manager joined discovery and shared a property for comparison.'],
      ['b2','Juniper Steps','Mia Wells',2,1,9,'The operations director replied with a preferred date.'],
      ['b3','The Vale Lofts','Mia Wells',3,2,5,'The facilities lead attended the webinar.'],
      ['b4','Lakebell Inns','Ari Moss',1,1,2,'The engineer requested a sample site comparison by email.'],
      ['b5','Stillwater Arch','Mia Wells',2,0,14,'Facilities contact not yet confirmed.'],
      ['b6','Hearthline House','Ari Moss',1,4,8,'Schedule group onboarding']
    ],
    prospects: [
      ['p4','Ferryshade Hotels','Mia Wells','Lookalike','Comparable portfolio of seasonal coastal hotels','HS-1050'],
      ['p5','Bracken Lantern','Ari Moss','Signal','Announced a multi-site heating retrofit','HS-1051'],
      ['p6','Palewick Lodge','Ari Moss','Lookalike','Similar smaller seasonal properties',null]
    ]
  }
];
// Each tuple is a fictional contact, role, engagement status and last interaction.
const contacts={
  a1:[['Leah Cole','Merchandising director','Met','Shared stock data'],['Noah Bell','Operations lead','Replied','Asked about lead times']],
  a2:[['Isla Heath','Planning manager','Replied','Requested clinic dates']],
  a3:[['Owen Day','Retail lead','Visited','Viewed guide']],
  a4:[['Rae Hart','Commercial director','Evaluating','Discussed evaluation criteria'],['Mina Ford','Finance lead','Attended','Attended cost briefing'],['Ben Hall','IT lead','Identified','No contact yet']],
  a5:[['Amy Lee','Head of planning','Met','Attended clinic']],
  a6:[['Lou Reedman','Retail director','Customer','Signed store rollout']],
  b1:[['Nell Park','Facilities manager','Evaluating','Joined discovery'],['Gus Shaw','GM','Met','Discussed site selection']],
  b2:[['Maya Lake','Operations director','Replied','Proposed a new date']],
  b3:[['Joan Lane','Facilities lead','Attended','Joined webinar']],
  b4:[['Kit Wood','Group engineer','Replied','Requested example'],['Lin Avery','Finance lead','Identified','No contact yet']],
  b5:[['Cara Ash','Hotel manager','Identified','No contact yet']],
  b6:[['Oli West','General manager','Customer','Signed subscription']],
  p1:[['Ali Ray','Inventory director','Replied','Requested a stock replay'],['Ellis Reed','COO','Identified','No contact yet']],

  p2:[['Leo Green','Merchandiser','Identified','No contact yet']],
  p4:[['Kay Frost','Operations manager','Identified','No contact yet']],
  p5:[['Eve Neal','Facilities director','Identified','No contact yet']]
};
// Criteria are ordered by importance. Every workstream has its own segment rules.
streams[0].segments={
  regional:{name:'Regional retail',criteria:['Multi-store retailer','Central inventory planning','Transfer data available']},
  seasonal:{name:'Seasonal retail',criteria:['Seasonal collections','Recurring markdown risk','Weekly stock exports'],
    variants:{2:['Seasonal stock clinic',['Marketing','Invite buyers','Invite seasonal planners before markdown week.'],['Marketing','Run markdown clinic','Compare seasonal sell-through.'],['Sales','Range review','Offer a private range review.']]}}
};
streams[1].segments={
  group:{name:'Hotel groups',criteria:['Multiple hotels','Central facilities team','Occupancy data available']},
  resort:{name:'Seasonal resorts',criteria:['Seasonal occupancy','Variable heating demand','Room-level readings'],
    variants:{2:['Seasonal energy clinic',['Marketing','Invite operators','Identify seasonal sites.'],['Marketing','Compare peak weeks','Review occupancy and heating peaks.'],['Sales','Private site review','Offer to model one seasonal property.']]}}
};
streams[0].membership={a1:'regional',a2:'seasonal',a3:'seasonal',a4:'regional',a5:'regional',a6:'regional',p1:'regional',p2:'seasonal',p3:'regional'};
streams[1].membership={b1:'group',b2:'resort',b3:'resort',b4:'group',b5:'group',b6:'group',p4:'resort',p5:'group',p6:'resort'};
// Synthetic facts for prospective accounts. Discovery source never contributes points.
streams[0].facts={
  p1:{fit:[true,true,true],signals:[['Growth',6,'Regional planner vacancy'],['Intent',2,'Inventory director requested a stock replay']]},
  p2:{fit:[true,true,null],signals:[['Change',12,'New buying director']]},
  p3:{fit:[true,true,null],signals:[['Growth',57,'Second distribution centre opened']]}
};
streams[1].facts={
  p4:{fit:[true,true,true],signals:[['Growth',13,'Added a coastal property']]},
  p5:{fit:[true,true,true],signals:[['Change',4,'Heating retrofit announced'],['Growth',9,'Expanded facilities team'],['Intent',15,'Requested energy benchmark']]},
  p6:{fit:[true,true,null],signals:[]}
};
// Contact IDs persist across products. Each product owns its own evidence and role.
streams[0].accounts.push(['b4','Lakebell Inns','Jo Chen',3,1,4,'Finance viewed the inventory guide for hotel shops.']);
streams[0].membership.b4='regional';
streams[0].contactABM={
  'a1-0':['Interested','Champion'],'a1-1':['Interested','Gatekeeper'],
  'a2-0':['Interested','Gatekeeper'],'a3-0':['Aware','Gatekeeper'],
  'a4-0':['Evaluating','Champion'],'a4-1':['Aware','Economic buyer'],'a4-2':['','Technical evaluator'],
  'a5-0':['Aware','Champion'],'b4-1':['Aware','Economic buyer'],
  'p1-0':['Interested','Champion'],'p1-1':['','Economic buyer'],'p2-0':['','Gatekeeper']
};
streams[1].contactABM={
  'b1-0':['Evaluating','Champion'],'b1-1':['Interested','Economic buyer'],
  'b2-0':['Interested','Champion'],'b3-0':['Aware','Champion'],
  'b4-0':['Interested','Technical evaluator'],'b4-1':['','Economic buyer'],
  'b5-0':['','Champion'],'p4-0':['','Champion'],'p5-0':['','Champion']
};
for(const product of streams){
  product.requiredRoles=['Champion','Economic buyer','Technical evaluator'];
  product.people=Object.fromEntries([...product.accounts,...product.prospects].map(([id])=>[id,contacts[id]||[]]));
}
streams[0].people.b4=[['Lin Avery','Finance lead','Visited','Viewed inventory guide','b4-1']];
if (typeof module !== 'undefined') module.exports = streams;
