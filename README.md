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

## Tailor plays by tier

Each **product × segment × tier** has one editable sequence. The segment determines the buyer, problem and offer. The tier determines how much individual attention each account receives. Each wave has one owner.

| Tier | What to personalise | Example sequence in the dashboard | When to follow up |
|---|---|---|---|
| **1 · One-to-one ABM** | Use the account’s own data and a finding relevant to a named stakeholder. | **Loomyard** · Marketing sends a chocolate mailer with a QR code → Sales emails a verified stock discrepancy and offers a private replay. | Confirm delivery and verify the finding before Sales writes. If only one person is evaluating, ask them who else should join. |
| **2 · One-to-few ABM** | Group buyers around a shared problem. Tailor the event to the segment and the follow-up to each participant. | **Covebeam** · Marketing invites facilities leads → Marketing hosts a peer roundtable → Sales shares a checklist and offers a site review to interested operators. | Use a benchmark request or positive reply to prioritise personal follow-up. Attendance alone shows awareness. |
| **3 · One-to-many nurture** | Choose useful content for a broad audience and keep routine outreach with Marketing. | **Covebeam** · Marketing invites eligible subscribers → hosts an open webinar → shares the replay. | Flag explicit evaluation requests for reassessment. Routine enrolment creates no sales task. |

An event can work at any tier. For the same webinar, Tier 1 could get a private briefing using the firm’s data, Tier 2 a segment workshop, and Tier 3 the public session and replay.

## Adjust a play in the dashboard

1. Open **Plays**, filter by product, segment and tier, then select the play. From an account, **Edit sequence** opens the same shared editor.
2. Check the affected accounts below the editor. Rename the play or change any wave’s **Marketing** or **Sales** owner, title and instructions. Include the trigger, action and expected outcome.
3. Use **+ Add wave**, **↑ / ↓** or **Remove** to change the order. Keep at least one wave. Select **Save sequence**.
4. Open **Accounts** to verify the next action. Marking a wave complete changes only that account. You can undo the last manual completion.

**Try it with Palegrove Apparel.** Marketing has completed the mailer. Sales owns the personalised email. Add a third wave owned by Sales called *Private replay*. Enter “After a positive reply, invite the planning lead and finance sponsor to review the discrepancy together.” Save and inspect **Moss & Spindle**. Its first two waves stay complete, and the new third wave appears as pending.

**Scope matters.** Saving changes pending work for every pre-deal account in that product, segment and tier, even if it previously finished the sequence. For a one-off follow-up, use an individual HubSpot task. The prototype saves edits locally in the browser. Wave instructions guide the team and do not automatically enforce triggers or send messages.

To change the defaults for everyone using the repository, edit [products.js](products.js). Set the product’s `plays[tier]` for the default or `segments[segment].variants[tier]` for a segment-specific sequence. Each sequence starts with its name followed by ordered `[owner, title, instructions]` waves. Saved browser edits take precedence. **Reset demo** clears local changes.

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
