# GTM Decision Engine

A shared view of accounts, people and campaigns across multiple Clay workstreams. Sales reviews priority recommendations in HubSpot. Marketing runs lower-touch nurture in Clay. A weekly Slack digest highlights decisions and stalled activity.

**Try the prototype** — Select **Code → Download ZIP**, extract the folder and open `index.html`. No setup or credentials required. The two products, people, tasks, quarterly results and interactions are fictional. Local edits persist in this browser when storage is available. Use **Reset demo** to restore the example.

## A weekly review

1. **Accounts** — Filter to Tier 1. See the deal stage and current campaign progress together. Open a firm for its next action, play steps, stakeholders and HubSpot record preview.
2. **People** — Search across both workstreams by name, role or company. Check individual engagement and last interaction. A contact can still be unengaged while their account is evaluating a product.
3. **Plays** — Open a play to assign each wave to Marketing or Sales. Add, reorder or remove waves, then save the sequence. Open an account from the same panel to check its progress.
4. **Sales review** — Inspect a suggested Tier 1 or 2 match and its reason. Accept the suggestion, change between those tiers or decline. Acceptance starts the matching play once and adds known contacts to People. Declines stay in review history. Tier 3 goes directly to the workstream’s Clay nurture play with no sales task.
5. **Slack digest** — Preview or copy the current workstream summary, pending tasks, seven-day inactivity flags and rep feedback. Use declines and tier changes to review matching criteria each week.

## Follow a sequence

Open **Palegrove Apparel**. Marketing has completed the chocolate mailer. Sales owns the personalised finding email. Mark the second wave complete to see the sequence end while the deal stays at Meeting held. Compare **Moss & Spindle**, where both waves are already complete and the evaluation is still open.

Use **Edit sequence → Add wave** to queue a follow-up. Each account keeps a snapshot of completed steps. Edits affect pending work for all open accounts in the same tier, including previously finished sequences. Won deals remain closed. Progress updates apply only to the selected account, and the last manual completion can be undone. These controls do not send messages.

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

Quarterly totals count accounts reaching each milestone in the selected workstream, independent of list filters. The snapshot assumes one opportunity per account per workstream.

## Demo boundaries

The browser simulates routing and enrolment. No live enrichment, CRM writes, sends, automatic learning or cross-user sync. HubSpot previews use fictional records. An optional product-level `records` mapping from account IDs to trusted HubSpot record URLs enables direct links in a private deployment. Keep real data out of this repository.

Run `node --test decision.test.js` using Node 20+.
