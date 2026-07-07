# Prompt Routing

Use this reference during phase 0 brief analysis. The goal is to predict the right production route before generating assets.

## Output Routes

| Route | Use when | Avoid when |
|---|---|---|
| `image-full-bleed` | The deck needs rich illustration, a training-story feel, characters, metaphors, or a cohesive visual world. Text is short and tolerant of minor rendering variation. | The deck has many exact numbers, legal/financial facts, dense tables, long quotes, or must be edited later. |
| `editable-pptx` | Exact Japanese text, company names, URLs, figures, citations, and post-editing matter more than illustration. Good for company profiles, recruiting explainers, investor-style summaries, and factual briefings. | The user explicitly wants baked-in visual slides or a highly illustrated style. |
| `hybrid` | Visual impact is useful, but text must remain editable. Generate backgrounds, diagrams, or hero imagery with little/no text, then place important text in PPTX. | The user wants every slide to be a single image, or the visual does not add value. |

Default conservatively:
- Real company / product / person / market / law / pricing -> `editable-pptx` or `hybrid`
- Training / concept explanation / workshop / onboarding -> `image-full-bleed`
- Sales or external proposal -> `hybrid` unless all text is simple
- Unknown and text-heavy -> `editable-pptx`

## Brief Analysis Checklist

Extract or infer:
- `topic`: What the deck is about
- `audience`: Who will read or watch it
- `purpose`: Inform, teach, sell, recruit, persuade, summarize
- `expected_count`: Exact count if given; otherwise a practical default
- `tone`: Formal, friendly, executive, educational, recruiting, etc.
- `route`: `image-full-bleed`, `editable-pptx`, or `hybrid`
- `fact_check_required`: true if current or factual external data matters
- `source_policy`: official sources, user-provided files, or no external facts
- `visual_style`: brand-like, flat illustration, editorial, operational dashboard, etc.
- `risk_flags`: text-heavy, dense table, brand/logo, current facts, legal/medical/financial, public release

## Facts vs Predictions

Do not invent facts. Verify these from user-provided material or primary/official sources:
- Revenue, employee count, CEO, offices, dates, pricing, product specs
- Laws, regulations, medical, legal, financial, or safety claims
- Awards, rankings, market share, customer counts, case studies
- Brand assets, logos, official photos, and trademark usage

It is acceptable to predict:
- Slide count and sequence
- Visual metaphor and diagram type
- Whether image generation will likely fail
- Whether the route should be image, editable PPTX, or hybrid
- QA checks likely needed before release

## Route Examples

User asks: "accentureの企業説明のスライドを作って"
- Route: `editable-pptx`
- Why: real company, current facts, exact numbers, citations, post-editing likely
- Required: official source lookup, source slide or README, non-official sample note

User asks: "新入社員向けに心理的安全性の研修スライドをイラストで"
- Route: `image-full-bleed`
- Why: educational, conceptual, illustration helps, facts are stable
- Required: common style block, 9-11 image batches, text readability checks

User asks: "営業提案用にAI導入ロードマップを見栄え良く"
- Route: `hybrid`
- Why: visual polish matters but client-facing text must be editable
- Required: generated backgrounds/diagrams with minimal text, PPTX text overlays, external-release QA

## Slide Plan Contract

Before generating, produce a slide plan compatible with `templates/slide_plan.schema.json`. Keep this plan as a local artifact when the task is complex or likely to be repeated.

Minimum slide fields:
- `id`
- `title`
- `message`
- `route`
- `visual_type`
- `required_text`
- `fact_check`
- `risk_flags`
- `qa_notes`
