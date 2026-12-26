# GTM Decision Engine

**One view of outbound across products and markets.** Each workstream has its own connected Clay tables. Sales and Marketing need to see which accounts are progressing, which campaigns are running and where a rep needs to make a decision.

On GitHub, select **Code → Download ZIP** and open `index.html` in the extracted folder. No setup required. This is a fictional, interactive Q2 2026 snapshot. The live site may show an earlier release.

## What to look at

- **Existing accounts** — Filter by workstream, tier or deal stage. Choose an account to see completed play steps, its owner and the next action. For a weekly review, filter to Tier 1 and check the oldest activity first.
- **Quarterly targets** — Compare meetings held, evaluations started and deals won against goals. Each account counts once per milestone reached in the quarter. Workstream selection changes the totals. Table filters only narrow the account list.
- **Recommendations** — Review new signal and lookalike matches, the reason for each match and its assigned HubSpot task. Open a row to simulate the rep’s decision. Accept with a tier to enrol once in the corresponding play, or decline to keep it out. Refresh to reset.

## Proposed architecture

```mermaid
flowchart LR
  A["Clay · Loomyard"] --> H["HubSpot · Tasks and deals"]
  B["Clay · Covebeam"] --> H
  H --> D["Shared dashboard"]
```

**Clay** finds and enriches accounts within each workstream. **HubSpot** owns the decision, tier, enrolment and sales history. **The dashboard** combines those records for review. In production the rep acts in HubSpot. The demo previews that step locally and never creates tasks, enrols real contacts or sends messages.

## Fictional workstreams

| Product | Target buyer | First proof of value | Commercial path |
|---|---|---|---|
| Loomyard | Apparel merchandising director | Replay a stock transfer across three stores | Stock replay → regional trial → annual store licence |
| Covebeam | Hotel facilities manager | Compare heating schedules with occupancy at one hotel | Site review → seasonal pilot → group subscription |

The same priority can trigger different campaigns. A Tier 1 retailer gets a private stock replay while a Tier 1 hotel group gets an on-site energy review. Tier 2 uses peer events and Tier 3 uses educational campaigns.

## Implementation

The browser reads local fixtures only. Workstream and account IDs form a shared key. The model uses one opportunity per account per workstream. A repeated task decision cannot create a second enrolment. The dashboard separates deal milestones from campaign steps so a completed campaign never counts as a won deal by itself.

Run `node --test decision.test.js` with Node 20+ to check reporting, decisions, duplicate protection and play progress.
