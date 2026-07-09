# GPT Image 2 Prompting For Slides

Use this reference whenever a slide deck is produced. Final decks must include serious image2 / GPT-image-generated illustrations on every slide. Model availability and API shape can change; verify official OpenAI docs when implementation details matter.

As of the 2026-07-07 check, OpenAI's image generation guide describes the Image API for direct image generation/editing and the Responses API image generation tool for conversational or multi-step editable image workflows. Use the GPT image model available to the project via `OPENAI_IMAGE_MODEL` or `--model`; if the user's environment exposes `gpt-image-2`, use it, otherwise use the current official GPT image model.

## API Choice

Use Image API when:
- One prompt produces one final image
- Batch generation is straightforward
- You choose a GPT Image model directly

Use Responses API image generation when:
- You need conversational iteration
- You need multi-turn edits from previous images
- Inputs include existing image file IDs or a broader multimodal context

If image2/gpt-image-2 through the OpenAI API is unavailable, check `references/image-provider-routing.md`. In Codex, use native Codex image2 directly. In Claude Code, call Codex through the available bridge/MCP/CLI and have Codex use native image2. If no provider can create local PNG files, stop and report the blocker instead of producing a final PPTX with only PPTX shapes, simple icons, diagrams, or text.

The bundled `scripts/generate_images.js` calls `POST /v1/images/generations`, loads `.env` and `.env.local`, defaults to `gpt-image-2`, and accepts `--model`, `--size`, `--quality`, and `--output-format`. Run it in `--dry-run` mode first to confirm prompt parsing before spending API calls. Run `node scripts/generate_images.js --check-env` before generation to confirm that `OPENAI_API_KEY` is available without printing the secret.

## Prompt Compiler

Do not pass the user's raw brief directly to image generation. Compile each slide prompt into this structure:

```text
Purpose:
Audience:
Slide title:
Core message:
Layout pattern:
Design reference:
Illustration area target:
Required visible text:
Reference slide inheritance:
Visual composition:
Diagram or layout type:
Style system:
Color palette:
Characters or recurring motifs:
Serious illustration direction:
Constraints:
Negative instructions:
QA focus:
Output:
```

Rules:
- Keep one main message per slide.
- Pick a layout pattern from `references/powerpoint-quality.md` before writing the prompt.
- Make slide 1 the design anchor. Spend extra effort defining its layout, colors, typography, spacing, recurring motifs, and footer/header system.
- Put the extracted slide 1 system into `design_dna`, and put `design_reference: self` on slide 1 and `design_reference: slide_01_cover` on later slides.
- For slide 2 and later, explicitly say: "Use slide 1 as the design reference; preserve the same visual system, margins, typography hierarchy, color palette, motif style, and footer/header placement."
- Each slide must include a serious illustration, not just a simple icon, arrow, chart, node diagram, or decorative background.
- A serious illustration should occupy a meaningful part of the slide: at least 50% for slide 1 and at least 30% for later slides, or a full-bleed background. It should include a detailed scene, editorial spot illustration, character/team moment, environment, object system, or rich visual metaphor.
- Put exact Japanese text in `Required visible text`.
- Use short text. Prefer 1 title, 2-4 labels, and 1 bottom takeaway.
- For dense content, switch to `hybrid`: generate serious image2/gpt-image-2 illustrations with little/no text, then put dense text in editable PPTX elements.
- Specify composition spatially: left/right, top/bottom, hero object, cards, timeline, flow, matrix.
- Repeat the shared style block at the top of every prompt.
- If a company style is active, read `references/company-style-routing.md` and the matching `references/company-styles/<slug>.json`, then include its `image_generation_prompt`, colors, layout, typography, visual elements, image style, and avoid list in every prompt.
- Treat company style as inspiration only. Do not reproduce logos, official templates, proprietary diagrams, or official photography unless rights are clear.
- For Accenture-style decks, keep purple as an accent, not the dominant background: target 70-80% white/light whitespace, 15-25% black/gray information layers, and 5-10% purple emphasis. Purple marks transformation points, important numbers, keywords, and visual anchors.
- Always specify text/background contrast. Use black or dark gray text on white/light gray areas, white text only on black/dark gray areas, and add a clean opaque or near-opaque text panel over images when readability is uncertain.
- State that text accuracy and readability are critical.
- Avoid asking the model to reproduce official logos unless the user has rights and the use is appropriate.

Use this fixed readability block in every slide prompt:

```text
Text/background readability:
- Make every text area clearly readable at presentation size.
- Use dark text (#000000 or deep gray) on white or light backgrounds.
- Use white text only on solid black or very dark backgrounds.
- Never place small text directly on busy photos, detailed illustrations, gradients, or bright accent colors.
- If text overlaps an image, place it on a clean opaque or near-opaque panel with generous padding.
- Keep title, subtitle, labels, and footers separated from the main illustration so they do not compete visually.
```

Use this fixed typography block in every slide prompt:

```text
Typography & Text Quality Rules:
- The slide must look like a professionally designed PowerPoint presentation, not an AI-generated image.
- Text readability is the highest priority.
- All text must be perfectly readable and sharp.
- Use professional business presentation fonts.
- Use clean Japanese and English sans-serif typography, similar to Noto Sans JP, Helvetica, Arial, or premium corporate sans-serif fonts.
- Japanese text must be natural, correctly rendered, and suitable for corporate presentations.
- Avoid distorted characters, fake letters, broken text, meaningless symbols, invented kanji, and unreadable AI-generated text.
- Maintain correct kerning, character spacing, line spacing, and alignment.
- Keep a consistent font hierarchy across title, subtitle, body text, labels, captions, and data annotations.
- Use appropriate font sizes for presentation viewing; avoid thin fonts and excessive text density.
- Keep all text within safe margins.
- Use clear hierarchy: 1. main message, 2. supporting explanation, 3. data labels and annotations.
- One slide should communicate one clear message.
- Avoid long paragraphs; use short phrases, structured bullets, diagrams, charts, and frameworks.
- Use maximum 3-5 bullet points per section.
- Text should appear as editable presentation text, not embedded AI-generated artwork whenever accuracy matters.
- If text quality conflicts with visual design, always prioritize text readability.
- Final quality check: every character readable, every word correctly spelled, hierarchy clear, corporate PowerPoint quality, executive audience can understand it immediately.
```

## Slide Prompt Template

```text
[Common style block]

Purpose: <what this slide must communicate>
Audience: <target audience>
Slide title: 「...」
Core message: <one sentence>
Layout pattern: <cover-hero / three-takeaways / metric-proof / process-flow / comparison / portfolio-chart / map-network / talk-track / source-note>
Design reference: <self for slide_01, slide_01_cover for later slides>
Illustration area target: <>=50% for slide_01, >=30% for later slides, >=70% for full-bleed decks>
Required visible text:
- 「...」
- 「...」
Reference slide inheritance:
- For slide_01: establish the master visual system.
- For slide_02 and later: use slide_01 as the design reference and preserve its spacing, typography, color palette, motif language, and footer/header placement.
Visual composition:
- <layout and object placement>
- <diagram structure>
Serious illustration direction:
- <what the detailed image should depict; avoid generic icons>
- <whether it is a full-bleed scene, right-side hero illustration, editorial spot illustration, or visual metaphor>
Style system:
- <flat illustration / editorial / business infographic / etc.>
Constraints:
- Clear Japanese typography, high contrast, generous margins.
- No tiny body text.
- Follow the Text/background readability block: dark text on light panels, white text only on very dark panels, and no small text directly over images or gradients.
- Follow the Typography & Text Quality Rules block: clean Japanese/English sans-serif typography, sharp readable text, consistent hierarchy, no distorted or fake text, and editable PPTX text for accurate content.
- No invented brand logos or unreadable labels.
- Not a simple icon set, not a PPTX-style diagram, not just abstract lines. Create a polished, detailed illustration suitable for a serious business presentation.
QA focus:
- Check text accuracy, no tofu, no cropped footer, no distorted diagram.
- Check that the illustration is substantial, coherent, and consistent with slide 1.
Output: 1536x1024 PNG, high quality.
```

## Serious Illustration Standard

Treat simple PPTX shapes, line diagrams, small icons, and generic abstract backgrounds as support elements only. They do not satisfy the illustration requirement.

A slide passes the serious illustration requirement when:
- The image2/gpt-image-2 artwork is a major visual element, not a small decoration.
- The artwork has detail: scene depth, lighting, objects, people/team silhouettes, environment, or a strong metaphor.
- The artwork follows the same design DNA across the deck.
- The artwork avoids fake logos, unreadable text, invented numbers, and dense tables.
- Important text, numbers, citations, and labels remain editable in PPTX for factual decks.

## Quality Gate Prompt Rule

Before accepting a generated slide image or hybrid slide, score the planned slide against:
- `message_clarity`
- `illustration_strength`
- `visual_consistency`
- `text_discipline`
- `fact_readiness`

If any score is below 8/10, revise the prompt or PPTX layout before moving on. Do not average scores.
For slide 1, use 9/10 as the minimum target because it defines the deck's visual system.

## Failure Risk Prediction

Before generation, flag these risks:

| Risk | Symptom | Better route |
|---|---|---|
| Too much exact text | Long paragraphs, quotes, tables | `hybrid` with serious no-text illustration plus PPTX text |
| Factual claims | Revenue, employee counts, legal/regulatory statements | `hybrid` with serious no-text illustration plus verified PPTX text |
| Brand assets | Logos, official photos, trademarks | `hybrid` with user-provided or officially permitted assets |
| Dense diagram | Many nodes/arrows/labels | `hybrid` |
| Spreadsheet/table | Many cells or small numbers | `hybrid` |
| External release | Needs citations and review | `hybrid` |

## Reference Slide Workflow

Use this workflow when visual consistency matters:

1. Generate or design slide 1 first.
2. Review slide 1 before generating the rest. Check colors, typography, margins, title position, footer, recurring motif, and density.
3. Convert slide 1 into a short "design DNA" description.
4. Add that design DNA to every later slide prompt.
5. If later slides drift, regenerate them with a stricter inheritance instruction before changing the whole style.

Design DNA should include:
- Background style
- Main color palette
- Heading size and position
- Body text size and density
- Card/shape style
- Serious illustration style: characters, objects, environment, lighting, texture, depth, and motif
- Footer/header placement
- Recurring visual motif
- Amount of whitespace

## Hybrid Pattern

For factual decks, prefer:
- Generate one serious illustration per slide: full-bleed scene, right-side hero visual, editorial spot illustration, or rich visual metaphor with little/no text
- Add title, facts, citations, labels, and charts as PPTX text/shapes
- Keep source notes in README or a source slide
- Keep the generated image files and prompts in the output folder when possible so the deck can be rebuilt.

## Regeneration Policy

When a slide fails:
1. Identify the failure type: text, layout, crop, style drift, factual/brand risk, image artifact.
2. Simplify the prompt before retrying.
3. Regenerate at most twice per slide unless the user asks for more.
4. If text remains unreliable, switch to `hybrid` and place important text as editable PPTX elements.
