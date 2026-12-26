# GTM Decision Engine

A shared view of accounts, people and campaigns across multiple Clay workstreams. Sales reviews priority recommendations in HubSpot. Marketing runs lower-touch nurture in Clay. A weekly Slack digest highlights decisions and stalled activity.

**Try the prototype** — Select **Code → Download ZIP**, extract the folder and open `index.html`. No setup or credentials required. The two products, people, tasks, quarterly results and interactions are fictional. Local edits persist in this browser when storage is available. Use **Reset demo** to restore the example.

## Product, segment and tier

Choose a product, then a segment. Each segment defines fit criteria and its own editable sequences. For example, Loomyard uses a replenishment clinic for regional retailers and a markdown clinic for seasonal retailers at Tier 2. Keep industry as a descriptive field unless it changes the qualification test, buyer or offer.

## Account review

Open **Birchweft**. Its proposed Tier 1 is 60 fit points plus 23 signal points. Inspect Ali Ray, select the contacts who should enter the sequence, then accept, change tier, request research or decline. All known contacts remain visible. Only selected contacts are enrolled.

- **Company fit (60)** — Three segment criteria score 30, 20 and 10. The first is mandatory. Missing the first or scoring under 40 keeps the record outside automatic routing.
- **Buying signals (40)** — Intent 15, change 10, growth 8 and distress 7. Count the newest event per category once. Give full credit through 30 days, rounded half credit through 90 days and zero thereafter.
- **Suggested priority** — Tier 1 needs 80 total and 50 fit. Tier 2 needs 60 total. Other eligible matches enter Tier 3 nurture. Discovery source adds no points. These are illustrative rules for new matches. Approved tiers remain human decisions.
- **Routing** — Only Tier 1 and 2 generate rep tasks. Tier 3 routes to Clay without a sales task. Feedback goes into the weekly digest for review.

## People and account engagement

Store ABM stage on the contact per product, separately from outreach history. Blank means no engagement evidence.

| ABM stage | Evidence |
|---|---|
| Aware | Website visit or event attendance |
| Interested | Positive reply or substantive interaction |
| Evaluating | Discovery or explicit evaluation |

The demo rolls contacts up to account engagement. Aware alone leaves a firm Targeted. Interest from one role makes it Engaged. Two distinct interested job titles indicate Multi-threaded, a proxy for buying roles. An evaluator takes precedence. This is an outbound prioritisation aid, not an automatic MQL or deal. Company engagement remains separate from tier and wave completion.

When a deal opens for this product, stop standard plays and remove the associated account and contacts from pre-deal views. Try **Ember Quay Hotels → HubSpot record → Simulate deal**. Reset the demo to reverse it.

## Weekly review

Use the dashboard for work across products. The Slack preview carries scoped engagement counts, pending decisions, seven-day inactivity flags, rep feedback and product-wide quarterly handoff targets. Keep historical pipeline, conversion and revenue reporting in HubSpot.

## Follow a sequence

Open **Palegrove Apparel**. Marketing has completed the chocolate mailer. Sales owns the personalised finding email. Mark the second wave complete to see the sequence end while the deal stays at Meeting held. Compare **Moss & Spindle**, where both waves are already complete and the evaluation is still open.

Use **Edit sequence → Add wave** to queue a follow-up. Each account keeps a snapshot of completed steps. Edits affect pending work for all open accounts in the same tier, including previously finished sequences. Accounts with a deal stay out of standard plays. Progress updates apply only to the selected account, and the last manual completion can be undone. These controls do not send messages.

## Proposed architecture

```mermaid
flowchart LR
  C["Clay workstreams"] -->|Tier 1 and 2| H["HubSpot review"]
  C -->|Tier 3 nurture| D["Shared dashboard"]
  H -->|Deals and decisions| D
  D --> S["Slack digest"]
```

Clay runs Find, Enrich, Transform and Create separately for each market. HubSpot owns sales decisions, contacts and deal history. In production, match by workstream and company ID, honour holds and opt-outs, and feed reviewed outcomes back to Clay. Tier 3 bypasses rep review, not contact permissions.

## Fictional examples

| Product | Target buyer | First proof of value | Commercial path |
|---|---|---|---|
| Loomyard | Apparel merchandising director | Replay a stock transfer across three stores | Stock replay → regional trial → annual store licence |
| Covebeam | Hotel facilities manager | Compare heating schedules with occupancy at one hotel | Site review → seasonal pilot → group subscription |



## Demo boundaries

The browser simulates routing and enrolment. No live enrichment, CRM writes, sends, automatic learning or cross-user sync. HubSpot previews use fictional records. Optional product-level `contactLinks` and `linkedin` maps use contact IDs. A `records` mapping from account IDs to trusted HubSpot record URLs enables direct links in a private deployment. Keep real data out of this repository.

Run `node --test decision.test.js` using Node 20+.
