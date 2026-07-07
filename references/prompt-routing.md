# Prompt Routing

Use this reference during phase 0 brief analysis. The goal is to predict the right production route before generating assets.

Hard requirements:
- If the deck is about a real company, organization, product, or person, research official/current sources before planning slide content. Do not rely on memory for facts.
- The final deck must use image2/gpt-image-2 image generation for serious illustrations on every slide. If exact text and citations are required, choose `hybrid`: generate serious illustrations with image2/gpt-image-2 and place verified text in editable PPTX elements.
- Do not silently replace image2/gpt-image-2 with PPTX-only shapes, simple icons, node diagrams, hand-made SVGs, or a text-only deck. If image2/gpt-image-2 is unavailable, report the blocker.

## Output Routes

| Route | Use when | Avoid when |
|---|---|---|
| `image-full-bleed` | The deck needs rich, serious illustration, a training-story feel, characters, metaphors, or a cohesive visual world. Text is short and tolerant of minor rendering variation. | The deck has many exact numbers, legal/financial facts, dense tables, long quotes, or must be edited later. |
| `editable-pptx` | Draft skeletons only, or internal planning artifacts where final rendering is not being produced. | Final user-facing decks, because final decks must include image2/gpt-image output. |
| `hybrid` | Visual impact is useful, but text must remain editable. Generate serious slide illustrations, hero scenes, editorial spot illustrations, or rich visual metaphors with little/no text via image2/gpt-image-2, then place important text in PPTX. Best for company profiles, recruiting explainers, investor-style summaries, and factual briefings. | The user wants every slide to be a single image, or image2/gpt-image-2 is unavailable. |

Default conservatively:
- Real company / product / person / market / law / pricing -> `hybrid`
- Training / concept explanation / workshop / onboarding -> `image-full-bleed`
- Sales or external proposal -> `hybrid` unless all text is simple
- Unknown and text-heavy -> `hybrid`

## Brief Analysis Checklist

Extract or infer:
- `topic`: What the deck is about
- `audience`: Who will read or watch it
- `purpose`: Inform, teach, sell, recruit, persuade, summarize
- `expected_count`: Exact count if given; otherwise a practical default
- `deck_type`: company-overview, training, proposal, or general
- `tone`: Formal, friendly, executive, educational, recruiting, etc.
- `route`: `image-full-bleed`, `editable-pptx`, or `hybrid`
- `fact_check_required`: true if current or factual external data matters
- `source_policy`: official sources, user-provided files, or no external facts
- `research_required`: true if a real company, organization, product, person, current statistic, or market claim appears
- `research_tasks`: official sources that must be checked before content writing
- `image2_required`: always true for final deck production
- `serious_illustration_required`: always true for final deck production
- `design_dna`: slide 1 visual system that later slides must inherit
- `design_reference`: self for slide 1, slide 1 id for later slides
- `illustration_role`: full-bleed scene, hero illustration, editorial spot illustration, visual metaphor, background art, or generated diagram illustration
- `illustration_area_target`: at least 50% for slide 1 and at least 30% for later slides
- `layout_pattern`: one of the patterns in `references/powerpoint-quality.md`
- `main_message`: the single message the slide must communicate
- `quality_scores`: final visual-review scores, not just planned scores; each dimension must reach 8/10 before delivery
- `visual_style`: brand-like, flat illustration, editorial, operational dashboard, etc.
- `risk_flags`: text-heavy, dense table, brand/logo, current facts, legal/medical/financial, public release

## Facts vs Predictions

Do not invent facts. Verify these from user-provided material or primary/official sources:
- Revenue, employee count, CEO, offices, dates, pricing, product specs
- Laws, regulations, medical, legal, financial, or safety claims
- Awards, rankings, market share, customer counts, case studies
- Brand assets, logos, official photos, and trademark usage

For company decks, collect a small research note before designing:
- Official company overview/profile page
- Latest annual report, results release, or investor materials when figures are used
- Local/regional official page when the slide mentions a country office
- URL and access/confirmation date for every fact that appears on slides
- A `facts` entry on each factual slide with `claim`, `source_label`, and `checked_at`

It is acceptable to predict:
- Slide count and sequence
- Visual metaphor and diagram type
- Serious illustration role and art direction for each slide
- Whether image generation will likely fail
- Whether the route should be image, editable PPTX, or hybrid
- QA checks likely needed before release

## Route Examples

User asks: "accentureの企業説明のスライドを作って"
- Route: `hybrid`
- Why: real company, current facts, exact numbers, citations, post-editing likely, but final deck must use image2/gpt-image-2
- Required: official source lookup, image2/gpt-image-2 serious illustrations on every slide, editable verified text, source slide or README, non-official sample note
- Plan shape: company-overview deck type, slide 1 design DNA, later slides referencing slide 1, research tasks for official profile/report/news/Japan pages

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
- `layout_pattern`
- `design_reference`
- `main_message`
- `required_text`
- `fact_check`
- `serious_illustration_required`
- `illustration_role`
- `illustration_area_target`
- `quality_scores`
- `rework_notes`
- `facts` with source labels when the slide contains factual claims
- `risk_flags`
- `qa_notes`
