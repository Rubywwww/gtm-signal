// Fictional quarter snapshot. Each stream models a separate set of Clay tables.
const streams = [
  {
    id: 'loom', name: 'Loomyard', market: 'Apparel inventory',
    buyer: 'Merchandising director', proof: 'Replay a stock transfer across three stores',
    path: 'Stock replay → regional trial → annual store licence',
    targets: [5, 3, 1],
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
      ['a1','Palegrove Apparel','Jo Chen',1,2,1,2,'Mailer delivered. Buyer asked about transfer costs across three shops.'],
      ['a2','Rindle Studio','Jo Chen',2,1,1,4,'Confirm the planning lead can attend'],
      ['a3','Cloud Hem','Sam Vale',3,0,1,11,'Check whether the guide reached the buyer'],
      ['a4','Moss & Spindle','Sam Vale',1,3,2,1,'Review pilot results with regional leads'],
      ['a5','Purlway Stores','Jo Chen',2,2,2,7,'Send the replenishment plan'],
      ['a6','Thimble North','Sam Vale',1,4,2,6,'Hand over store rollout to onboarding']
    ],
    prospects: [
      ['p1','Birchweft','Jo Chen','Signal','Hiring a regional inventory planner',1,'HS-1041'],
      ['p2','Alto Thread','Sam Vale','Lookalike','Similar store count and seasonal replenishment cycle',2,'HS-1042'],
      ['p3','Sable Fold','Jo Chen','Signal','Opened a second distribution centre',3,null]
    ]
  },
  {
    id: 'cove', name: 'Covebeam', market: 'Hotel energy',
    buyer: 'Hotel facilities manager', proof: 'Compare heating schedules with occupancy at one hotel',
    path: 'Site review → seasonal pilot → group subscription',
    targets: [4, 3, 1],
    plays: {
      1: ['On-site energy review',
        ['Sales','Choose a hotel','Agree a test property with the facilities lead.'],
        ['Marketing','Prepare comparison','Send the occupancy and heating schedule comparison.'],
        ['Sales','Run the pilot','Review the comparison and agree a seasonal pilot.'],
        ['Sales','Rollout review','Discuss pilot outcomes and group rollout.']],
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
      ['b1','Ember Quay Hotels','Ari Moss',1,3,2,3,'Agree pilot dates with the property lead'],
      ['b2','Juniper Steps','Mia Wells',2,1,1,9,'Confirm the operations director'],
      ['b3','The Vale Lofts','Mia Wells',3,1,2,5,'Send the webinar recording'],
      ['b4','Lakebell Inns','Ari Moss',1,2,1,2,'Request occupancy data for the selected site'],
      ['b5','Stillwater Arch','Mia Wells',2,0,0,14,'Identify the facilities lead'],
      ['b6','Hearthline House','Ari Moss',1,4,4,8,'Schedule group onboarding']
    ],
    prospects: [
      ['p4','Ferryshade Hotels','Mia Wells','Lookalike','Comparable portfolio of seasonal coastal hotels',2,'HS-1050'],
      ['p5','Bracken Lantern','Ari Moss','Signal','Announced a multi-site heating retrofit',1,'HS-1051'],
      ['p6','Palewick Lodge','Ari Moss','Lookalike','Similar smaller seasonal properties',3,null]
    ]
  }
];
// Each tuple is a fictional contact, role, engagement status and last interaction.
const contacts={
  a1:[['Leah Cole','Merchandising director','Met','Shared stock data'],['Noah Bell','Operations lead','Replied','Asked about lead times']],
  a2:[['Isla Heath','Planning manager','Replied','Requested clinic dates']],
  a3:[['Owen Day','Retail lead','Contacted','Guide delivered']],
  a4:[['Rae Hart','Commercial director','Evaluating','Reviewing trial results'],['Mina Ford','Finance lead','Met','Discussed cost model'],['Ben Hall','IT lead','Identified','No contact yet']],
  a5:[['Amy Lee','Head of planning','Met','Attended clinic']],
  a6:[['Lou Reedman','Retail director','Customer','Signed store rollout']],
  b1:[['Nell Park','Facilities manager','Evaluating','Selected pilot site'],['Gus Shaw','GM','Met','Discussed seasonal trial']],
  b2:[['Maya Lake','Operations director','Replied','Proposed a new date']],
  b3:[['Joan Lane','Facilities lead','Attended','Joined webinar']],
  b4:[['Kit Wood','Group engineer','Met','Reviewed site plan'],['Lin Avery','Finance lead','Identified','No contact yet']],
  b5:[['Cara Ash','Hotel manager','Identified','No contact yet']],
  b6:[['Oli West','General manager','Customer','Signed subscription']],
  p1:[['Ali Ray','Inventory director','Identified','No contact yet']],
  p2:[['Leo Green','Merchandiser','Identified','No contact yet']],
  p4:[['Kay Frost','Operations manager','Identified','No contact yet']],
  p5:[['Eve Neal','Facilities director','Identified','No contact yet']]
};
for(const product of streams){
  product.people=Object.fromEntries([...product.accounts,...product.prospects].map(([id])=>[id,contacts[id]||[]]));
}
if (typeof module !== 'undefined') module.exports = streams;
