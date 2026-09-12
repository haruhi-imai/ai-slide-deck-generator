# PowerPoint Quality Standard

Use this reference when planning, generating, rebuilding, or reviewing a deck. The goal is to prevent "technically generated but weak" slides.

## Non-Negotiable Gate

A deck is not done until all of these pass:
- Slide 1 is created first as the design anchor.
- Slide 1 defines the illustration style, palette, typography hierarchy, spacing, card style, footer/header system, and motif.
- Every later slide explicitly inherits slide 1's design DNA.
- Every final slide has a serious image2/gpt-image-2 illustration, not just PPTX shapes, simple icons, charts, or node lines.
- The final PPTX actually embeds those generated illustrations; planned image filenames are not enough.
- Each slide has one main message.
- Text is short enough to scan quickly.
- No text, cards, chart labels, or footers overlap other text, the visual focal point, important people/objects, charts, or source lines.
- The deck does not look like the same AI template repeated. Adjacent slides must vary the dominant layout, information structure, or visual role.
- Factual claims have sources.
- Slide 1 scores 9/10 or higher in all quality dimensions.
- Every later slide scores 8/10 or higher in all quality dimensions.

## Slide 1 First Workflow

Do not build the whole deck blindly. First:
1. Research required facts if the topic is a real company, product, person, market, law, or current event.
2. Create a slide plan.
3. Generate/design slide 1 as the visual anchor.
4. Review slide 1 for quality.
5. Extract design DNA.
6. Generate/build the remaining slides using that DNA.

Design DNA must include:
- Art style: editorial, cinematic, premium business illustration, realistic 3D, etc.
- Lighting and texture.
- Main colors and accent colors.
- Amount of whitespace.
- Title placement and scale.
- Text density.
- Card and chart styling.
- Illustration placement.
- Footer/header system.
- Recurring motif.

After slide 1 is generated and reviewed, record this in `slide_plan.json` as reviewed `design_dna`. Each slide must also have:
- `design_reference`: `self` for slide 1, and slide 1's id for every later slide.
- `illustration_area_target`: at least `>=50%` for slide 1 and `>=30%` for later slides, or larger for full-bleed image decks.
- `layout_pattern`: one of the patterns below.
- `layout_contract`: top-level or slide-level zones for text, visual focus, avoid areas, and footers when using hybrid PPTX.
- `anti_template_role`: a short note explaining how this slide differs from the surrounding slides.
- `main_message`: the single sentence the slide must communicate.

For company overview decks, the plan should include `research_tasks` before content writing. At minimum, check the official profile page, latest report/results materials, official news/press releases, and regional/Japan pages when relevant.

## Layout Patterns

Choose a layout pattern before building each slide:

| Pattern | Use for | Required serious illustration |
|---|---|---|
| `cover-hero` | Opening/title | Full-bleed or right-side hero scene |
| `three-takeaways` | Executive summary | One cohesive scene plus 3 editable takeaway cards |
| `metric-proof` | Revenue, users, employees, bookings | Serious background/hero metaphor plus editable metric cards |
| `process-flow` | How a company works | Generated journey/process illustration plus editable steps |
| `comparison` | Before/after, options, competitors | Two-sided generated scene or metaphor plus editable labels |
| `portfolio-chart` | Business mix, segments, financial data | Serious business/data illustration plus editable chart |
| `map-network` | Global or regional footprint | Generated map/network illustration plus editable facts |
| `talk-track` | How to explain | Generated presenter/story scene plus editable sequence |
| `source-note` | Sources and caveats | Subtle editorial illustration plus clean source cards |

Additional hybrid layout variants are allowed when they prevent repetition: `vertical-headline`, `big-number-proof`, `chart-evidence-split`, `right-side-panel`, `centered-closing`, and `bottom-priority-rail`.

## Text Rules

- One slide = one message.
- Title should say the point, not just the topic.
- Prefer 1 title, 1 short subtitle, 2-4 facts/cards, and 1 takeaway.
- Avoid paragraphs unless the slide is explicitly a quote/source slide.
- Use editable PPTX text for company names, figures, dates, sources, and labels.
- Do not ask image2/gpt-image-2 to render dense Japanese text, small numbers, URLs, legal text, or citation lists.
- Reserve text zones before generating artwork. Do not solve readability by placing large opaque panels over the strongest part of the illustration.
- Keep main text, cards, and labels out of the visual focal point. Text can sit on intentionally empty/low-detail space, not on important people, objects, light centers, maps, or process paths.
- For hybrid PPTX, define text zones and avoid zones in the plan before building. Use build-time assertions or equivalent checks so text boxes cannot drift into the image focus.
- Do not rely on automatic shrinking. If Japanese line height or PowerPoint/Keynote rendering causes awkward wraps, add explicit line breaks, shorten copy, or enlarge the container.

## Illustration Rules

Serious illustration means a substantial image2/gpt-image-2 artwork with scene depth, objects, people/team moments, environment, or a strong metaphor.

Not enough:
- Small icon next to text.
- Circle/arrow/line/node diagram.
- Simple abstract gradient.
- PPTX chart only.
- Generic background with no concept.

Enough:
- A consulting team around a digital transformation wall.
- A global network scene with depth and clear geography metaphor.
- An AI operations room with screens, data streams, and workflow objects.
- A factory/office/customer scene connected by technology layers.
- A premium editorial business metaphor that explains the slide message.

For factual decks, keep illustrations mostly text-free and add verified text in PPTX.

## Bad Slide Bans

Do not submit a deck if any slide has:
- Too much text.
- No substantial illustration.
- Only PPTX shapes or tiny icons as visuals.
- A chart without a takeaway.
- Inconsistent colors or style.
- Unclear title hierarchy.
- Crowded margins.
- Unverified company facts.
- Fake logos or invented brand assets.
- Source URLs missing for current facts.
- Text overlapping visual elements.
- Text overlapping other text, footers, charts, cards, people, important objects, or image focal points.
- Large text panels hiding the main illustration.
- Three or more slides that reuse the same visible template without a clear reason.
- Repeated "left text + right image", "white panel + 3 cards", or "center title + background image" layouts that make the deck feel machine-generated.
- A slide that looks like a different deck.

## Quality Score

Score each slide from 0 to 10 in these dimensions after looking at the generated image/PPTX, not only from the plan:

| Dimension | 8+ means |
|---|---|
| `message_clarity` | The slide's point is obvious within a few seconds. |
| `illustration_strength` | The image2/gpt-image-2 illustration is substantial, relevant, and polished. |
| `visual_consistency` | The slide clearly belongs to the same deck as slide 1. |
| `text_discipline` | Text is short, readable, and not fighting the visual. |
| `fact_readiness` | Facts are sourced or clearly marked as not factual/current. |

If any dimension is below 8, revise before submitting. Do not average scores to hide a weak area.
For slide 1, treat 9 as the minimum because the rest of the deck inherits it.

## Rework Rules

When a slide fails:
1. Name the failing dimension.
2. Name the concrete cause.
3. Fix the cause.
4. Regenerate the illustration if the visual is weak or inconsistent.
5. Rebuild PPTX text/layout if the information is crowded or unclear.
6. Rerun the quality gate.

Common fixes:
- Weak illustration -> write a stronger image2 prompt with a specific scene, objects, lighting, and relation to the message.
- Too much text -> split content or move detail to notes/source slide.
- Inconsistent style -> reuse slide 1 design DNA in the prompt and PPTX styling.
- Unclear facts -> verify source or remove the claim.
- Crowded layout -> reduce cards, increase margins, or use a different layout pattern.
- Text hiding the illustration -> reserve a separate text zone, move text to a rail/side band, or regenerate the illustration with more negative space.
- AI template repetition -> assign a different dominant role to the next slide: big number, chart split, vertical headline, bottom rail, comparison, process, map/network, source note, or centered close.

## Release Standard

Final delivery must include:
- PPTX.
- Source notes or README.
- Image prompts or enough notes to reproduce image2/gpt-image-2 assets.
- QA or quality report.
- `quality_gate.md` generated with `--visual-reviewed` and no blocking failures.
- Clear note if full visual review or PDF conversion review was not performed.
