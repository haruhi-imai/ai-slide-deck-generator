# Research And Source Evidence

Use this reference for real companies, products, people, current statistics, markets, laws, and any deck that may be shown outside the creator's private workspace.

## Required Source Contract

Top-level `sources` must list every source used on slides:

```json
{
  "label": "official-profile",
  "url_or_path": "https://...",
  "accessed_at": "2026-07-07",
  "source_type": "official-profile"
}
```

Each factual slide claim must live in the slide's `facts` array:

```json
{
  "claim": "The exact claim as it will appear or be summarized on the slide",
  "source_label": "official-profile",
  "checked_at": "2026-07-07"
}
```

Rules:
- Do not put a fact on a slide unless it has a matching `source_label`.
- `accessed_at` and `checked_at` must be absolute dates.
- Prefer official profile pages, annual reports, earnings releases, investor materials, press releases, and regional official pages.
- Do not use unofficial summaries for numbers unless the slide clearly says it is an unofficial sample.
- If a source does not confirm a claim, remove the claim or mark it as unknown.

## Company Overview Minimum

For company overview decks, check:
- Official company profile/about page.
- Latest annual report, integrated report, or results release when figures are used.
- Official news or press releases for recent topics.
- Regional/Japan official page when the deck mentions Japan-specific activity.
- Recruiting/careers page when the audience is job candidates.

## Release Rule

Before final delivery, `scripts/quality_gate.js` must pass without source-related failures. A deck with current company facts and empty `facts` arrays is not final.
