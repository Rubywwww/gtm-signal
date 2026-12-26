# GTM Decision Engine

**How can a small team turn outbound into repeatable revenue across UnCheck and Platform?**

The team needs to know which firms fit, what changed, who should follow up and whether that work leads to paid customers. This prototype puts both workstreams in one weekly view. Signals inform those decisions throughout the process.

**Preview this branch** · Download the branch as a ZIP, extract it and open `index.html`. Keep the JavaScript and CSS files alongside it. No installation or API keys required. GitHub Pages may still show the previous release until this branch is merged and deployed.

## Start with the two workstreams

| Workstream | Target buyer | First proof of value | Commercial path |
|---|---|---|---|
| UnCheck | UK audit partners, methodology and quality leads | Trace one disclosure answer to the accounts and identify where judgement is needed | Checklist benchmark → pilot → paid practice rollout |
| Platform | AI and risk teams in regulated financial services | Test a redacted message against one explicit policy and explain the verdict | Technical evaluation → controlled pilot → paid deployment |

The UnCheck strategy prioritises 16 named firms within a wider market. The demo uses five fictional practices and seven fictional financial services firms. All contact counts, scores and past outcomes are illustrative.

## Follow the FETC workflow

Select **Overview → All workstreams** or filter by product. Click each stage to see the same accounts from a different perspective. The counts use different units and do not represent funnel conversion.

| Stage | What the team does | Output in the shared view |
|---|---|---|
| **Find** | Marketing combines ICP searches, customer lookalikes and signal-led discovery. Retain source, date and match rationale. | Candidate accounts by route and market |
| **Enrich** | Clay supplies firm and contact research. Check buyer roles against HubSpot history. Track intent, growth, change and distress with dated evidence. | Likely buyer, relationship and recent activity |
| **Transform** | Match the contracting entity, deduplicate, verify use case and assign tier. Check restrictions before scoring timing. | Fit, readiness and routing decision |
| **Create** | Marketing prepares relevant assets. Sales reviews individual messages. Group firms with a shared problem into one campaign. | Sample drafts, owner and success event, or an internal instruction |
| **Learn** | Review discovery → evaluation → pilot → won in HubSpot. Use objections and losses to revise the ICP and offers. | Separate historical example cohort and a question to test next |

### Walk one account through the system

Select **UnCheck** and follow **Quillstone Audit**. It came from an ICP search. Its partner attended a roundtable and downloaded a filing guide. Its practice fits the product criteria. The recommended offer is a private filing walkthrough. Open **Weekly plan** for the suggested action, then expand **Evidence** or open the firm for its score history.

Compare **Penrose & Vale**. An owner hold prevents a new approach. **Cairnfield** goes to research because key facts are missing. **Hartley Byrne** and **Elmstead** share one Marketing clinic.

Switch to **Platform**. Brightwater Bank’s demo request sends Sales a different brief for a technical evaluation. The team uses the same workflow with a different buying group, qualification test and proof of value.

## How UnCheck scales acquisition

| Investment | Marketing play | Sales handoff |
|---|---|---|
| Tier 1 · one-to-one | Chocolate-bar mailer and QR landing pages, followed by a verified filing example. Private webinars or executive roundtables support the buying group. | Owner reviews findings with a specialist before contacting the partner. Agree a checklist and reviewer. |
| Tier 2 · one-to-few | Group acquisition or hiring signals into targeted webinars, peer roundtables and standardisation clinics. | Transfer a confirmed problem and agreed next step or a benchmark request. |
| Tier 3 · one-to-many | Publish illustrative discrepancy challenges, open webinars and educational follow-up. | Verify fit, promote promising firms and route specific evaluation requests. |

A signal can bring a new firm into research or change the timing for an existing account. It cannot override a hold. Monitor sales conversations, then compare pilot starts within 60 days of discovery and paid conversions by product, source and play.

## Proposed architecture

```mermaid
flowchart TD
  N["Notion · product briefs, ICP and approved claims"] --> F
  subgraph Clay["Clay · account and contact intelligence"]
    F["Find · ICP, lookalikes, signals"] --> E["Enrich · firms, people and evidence"]
  end
  E --> T
  H["HubSpot · CRM, owners, restrictions, sales tasks and deals"] -->|Current CRM context| T
  subgraph Engine["Private decision service"]
    T["Transform · resolve identity, gate, tier and rank"] --> C["Create · choose play and draft assets"]
  end
  C --> V["Close · shared UnCheck and Platform overview"]
  H -->|Pipeline and outcomes| V
  V --> R{"Human review"}
  R -->|Approved sales follow-up| H
  R -->|Shared campaign| M["Marketing · events, content and ABM"]
  M -->|Responses and qualified handoffs| H
  R -->|Missing evidence| E
  V -->|Weekly learning| N
```

**One owner for each decision.** Clay supplies research. HubSpot owns commercial records and every Sales task. Close is the proposed shared reporting and review surface. Marketing owns campaigns. No second task queue is required.

In production, match on account and workstream IDs, retain evidence and timestamps, recheck suppression immediately before activation and use a stable event key to prevent duplicate CRM tasks. AI can summarise sources and draft approved propositions. Explicit rules enforce eligibility and holds. Only reviewed actions should reach HubSpot.

## Prototype boundaries and checks

This is an interactive, read-only simulation with fictional data. No live AI generation, Clay searches, contact enrichment, CRM synchronisation, Close connection, emails or task creation. Identity matches and tiers are supplied fixtures. Historical views replay signal events against current profile facts. Weekly plans use today's snapshot.

- `products.js` contains both strategies, qualification criteria, demo account profiles, plays and sample copy.
- `decision.js` applies the shared rules. `overview.js` compares workstreams. `weekly.js` groups the recommended actions.
- `index.html` retains signal scoring, historical evidence, rankings, competitors and market discovery. The signal views cover the wider market.
- Run `node --test decision.test.js` using Node 20+.
