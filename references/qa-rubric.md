# QA Rubric

Use this reference for preflight, post-generation, and release checks.

## Preflight QA

Before generation or PPTX build:
- Route decision is explicit: `image-full-bleed`, `editable-pptx`, or `hybrid`
- Expected slide count is known or justified
- Audience and purpose are explicit
- Fact-check requirement is known
- Source policy is known
- For company decks, research tasks are listed before content writing
- Brand/logo usage is either avoided or authorized
- For image generation, common style block exists
- For gpt-image-2, each prompt has required visible text, composition, constraints, and QA focus
- Every final slide has a planned serious illustration role. Simple icons, PPTX shapes, arrows, charts, node lines, or generic abstract backgrounds are not accepted as the main illustration.
- Slide 1 defines the serious illustration style, and later slides explicitly inherit it.
- `design_dna.status` is `reviewed`, slide 1 is the reference, and every later slide has `design_reference` pointing to slide 1 before final delivery.
- Slide 1 has an `illustration_area_target` of at least 50%; every later slide has at least 30%.
- Each slide has a layout pattern and one main message.
- Hybrid decks define text zones, visual focus zones, and avoid zones before PPTX build.
- Each slide has an `anti_template_role` or equivalent QA note explaining how the layout avoids repetitive AI-template structure.
- Quality scores are present for `message_clarity`, `illustration_strength`, `visual_consistency`, `text_discipline`, and `fact_readiness`; slide 1 targets 9+, later slides target 8+.

## Machine Checks

For PNG decks:
- File count equals expected count
- File names sort in slide order
- No numeric gaps
- All PNGs have the same pixel size or intentional ratio
- No extremely small files
- PPTX exists and has a ZIP/PPTX header

For editable PPTX decks:
- PPTX exists and is a ZIP archive
- `ppt/slides/slideN.xml` count matches expected count
- XML does not contain `undefined`, `null`, `[object Object]`, `TODO`, or `NaN`
- If available, Quick Look or LibreOffice can render a preview
- For hybrid decks, the output folder contains image2/gpt-image-2 illustration assets and prompts or notes that map them to slides
- For hybrid decks, PPTX slide XML contains at least one picture per slide and the largest picture covers at least 50% on slide 1 and 30% on later slides
- For hybrid decks, `scripts/quality_gate.js` reports no missing layout contract, no missing text/visual zones, and no repeated layout-pattern warnings
- `scripts/quality_gate.js` has been run and the report does not contain blocking failures

## Visual QA

Review at least:
- Cover slide
- A text-heavy slide
- A chart/table/diagram slide
- A slide with footer or bottom banner
- Final/source slide

Check:
- Japanese text readability
- No tofu boxes or garbled text
- No cropped titles, footers, or banners
- Slide order is correct
- Style is consistent
- Every slide has a substantial serious illustration, not only a small icon or PPTX shape
- The illustration is visually rich enough for a business presentation: coherent scene, environment, object system, people/team moment, or strong metaphor
- The illustration style follows the design DNA from slide 1
- Diagrams make logical sense
- No text, card, chart label, or footer overlaps with other text or with visual focal points
- Adjacent slides do not look like the same AI-generated template with swapped text/images
- Generated characters, icons, hands, and objects are not visibly broken
- All quality dimensions score 8/10 or higher. Any score below 8 requires revision before delivery.
- Slide 1 quality dimensions score 9/10 or higher because it controls the rest of the deck.

## Content QA

For factual decks:
- Every current fact has a source
- Source date or access date is recorded
- Every slide-level fact has `claim`, `source_label`, and `checked_at`, and the `source_label` exists in top-level `sources`
- Figures match source units and dates
- No invented awards, clients, metrics, or claims
- Non-official status is disclosed when explaining third-party companies

For external decks:
- No confidential information
- No unsupported superlatives
- No unauthorized logo/photo use
- Citations or source slide are present
- Final reviewer can identify what remains unverified
- Quality report identifies any remaining visual-review gaps

## Release Verdict

Use these labels:
- `提出候補`: machine checks pass, visual review complete, facts sourced
- `目視QA待ち`: machine checks pass but human/agent visual review is incomplete
- `要確認`: warnings exist but deck may be usable after review
- `修正必須`: missing files, broken PPTX, wrong slide count, severe text/brand/fact issue
