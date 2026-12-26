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

| Field | Scope | How to use it |
|---|---|---|
| ABM stage | Contact × product | Leave blank until there is evidence. **Aware** means a verified visit or attendance, **Interested** means a positive response, and **Evaluating** means active assessment. Sending outreach or receiving a generic reply does not advance it. |
| Engagement | Account × product | **Targeted** until someone shows interest. **Engaged** when anyone is Interested. **Evaluating** takes precedence when anyone is Evaluating. |
| Threading | Account × product | Count distinct Interested or Evaluating contacts. Zero is **None**, one is **Single-threaded**, and two or more across at least two known buying roles is **Multi-threaded**. Multiple contacts with insufficient role diversity show **Limited roles**. |
| Role coverage | Account × product | Count required roles with an identified contact, including people yet to engage. The drawer lists missing roles. Configure required roles per product. |
| Lifecycle stage | HubSpot company and contact records | HubSpot owns the commercial relationship. The dashboard never sets lifecycle, promotes an MQL or triggers a sales handoff based on engagement. |

Filter **Accounts → Evaluating** and change the threading filter. Moss & Spindle has three known roles but only one evaluator engaged. Ember Quay Hotels has two engaged roles. Both are evaluating. For Moss & Spindle, ask the evaluator to involve finance before sending another broad campaign.

Search **People** for **Lin Avery**. The same contact is Aware for Loomyard and has no evidence for Covebeam. For live integration, key evidence by stable HubSpot contact ID and product ID, and roll it up by company ID and product ID. Keep tier and play progress independent. All-products counts represent account–product pairs.

When a deal opens, stop standard plays and remove the account and contacts from pre-deal views for that product only. Try **Ember Quay Hotels → HubSpot record → Simulate deal**. Reset the demo to reverse it.

## Weekly review

Use the dashboard for work across products. The Slack preview carries scoped engagement counts, multi-threaded accounts, single-threaded evaluations, pending decisions, seven-day inactivity flags, rep feedback and product-wide quarterly handoff targets. Keep historical pipeline, conversion and revenue reporting in HubSpot.

## Follow a sequence

Open **Palegrove Apparel**. Marketing has completed the chocolate mailer. Sales owns the personalised finding email. Mark the second wave complete to see the sequence end while the account remains Engaged. Compare **Moss & Spindle**, where both waves are already complete and the evaluation is still open.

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
