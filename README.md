# GTM Decision Engine

**Which accounts deserve attention this week, and what should Sales and Marketing offer them?**

Open `index.html` with its sibling files in the same folder. No installation or API keys required. The examples use fictional accounts. The prototype uses deterministic rules and simulated inputs. It does not call AI services, contact prospects or change CRM records.

## This week · UnCheck

Start with five fictional audit practices. Open the product brief to inspect positioning, the ideal customer and five plays. Expand Evidence to see what informed timing, then open a firm for the signal history. Try these cases:

- Quillstone Audit has engaged with a filing guide and a roundtable. Sales can offer a private checklist walkthrough.
- Hartley Byrne and Elmstead share one Marketing clinic. A shared play counts as one campaign.
- Cairnfield needs qualification. Penrose & Vale stays on hold even when its signal score changes.

Account tier controls investment. Product fit uses explicit requirements plus a practice size guide. Relationship context identifies existing conversations. The signal score measures readiness and ranks firms within a tier. The weekly view uses today’s snapshot. Historical views replay events against the current demo profile, not historical CRM state.

## Add a product

1. Copy the object in `products.js` with a unique ID. Set the objective, positioning, audience and tier labels. The workspace selector appears when there are multiple entries.
2. Map shared account IDs to product-specific tiers, relationship labels and qualification facts. Unknown facts trigger research. A false requirement blocks contact. Size thresholds use OR logic, with an explicit sizeException override.
3. Define ordered plays with unique IDs. The first matching tier and optional recent signal codes win. Use Sales or Marketing as owner. Holds and suppression run first. New sectors need account fixtures and readiness thresholds in the shared dashboard.
4. Run `node --test decision.test.js` with Node 20+ and open the demo. Keep credentials, real CRM records and private product data out of this repository.

`decision.js` handles qualification and routing. `weekly.js` groups campaigns and renders the plan. The original signal dashboard remains available under Signal dashboard.

## Signal dashboard

I built the original workflow at UnlikelyAI for a small team selling AI into regulated industries. Sales knew the relationships. Marketing tracked the market. A new hire, a buyer’s reply and a regulatory development often lived in three different places.

This prototype brings Clay signals, HubSpot history and market research into one shared view. **HubSpot handles routing, ownership and follow-up.**

[![Dashboard comparing target account movements with new market opportunities](dashboard.png)](https://rubywwww.github.io/gtm-signal-platform/)

### Two ways to read the market

- **Target accounts** — See the biggest score changes since yesterday. Open Northwind Pay to see why a leadership hire matters alongside risk vacancies and webinar attendance.
- **Market opportunities** — Discover companies, people and needs outside the target list. Expand Maya Ellis to see how a job change could open a conversation at a new insurer.

Filter both sections using four categories from Clay’s framework.

| Signal | What changed? |
| --- | --- |
| Intent | A risk team requested a technical demo. |
| Growth | An audit firm is hiring an AI lead. |
| Change | A former contact moved to a new employer. |
| Distress | A trade report flagged a claims error. |

**HubSpot is a source.** A demo request shows intent. A reply asking to wait adds context and earns zero points.

## Proposed architecture

```mermaid
flowchart LR
  C[Clay monitoring] -->|HTTP POST| A[Private ingestion API]
  R[Claude market research] --> A
  H[HubSpot CRM] -->|Relationships and engagement| A
  A --> D[(PostgreSQL)]
  D --> P[Shared signal dashboard]
  D -->|Qualified account updates| H
  H --> T[HubSpot workflows and tasks]
```

The API would match and deduplicate events while preserving their sources. Each score is **Intent + Growth + Change + Distress**. Every scored event belongs to one category. Market reports contribute within those categories, newest first, up to three points combined. Scores decay over time and industry thresholds determine priority. Rankings show weekly movement. Account pages explain each score.

**Prototype only.** Open `index.html` locally with no setup. All examples are fictional. Scoring runs in the browser. No live integrations, customer data or production code are included.
