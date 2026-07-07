# GPT Image 2 Prompting For Slides

Use this reference whenever a slide deck is produced. Final decks must include image2/gpt-image-2-generated visuals. Model availability and API shape can change; verify official OpenAI docs when implementation details matter.

As of the 2026-07-07 check, OpenAI's image generation guide describes the Image API for direct image generation/editing and the Responses API image generation tool for conversational or multi-step editable image workflows. The cookbook prompting guide presents `gpt-image-2` as the most capable GPT Image model and highlights strong text rendering, structured visuals, style control, and production workflows.

## API Choice

Use Image API when:
- One prompt produces one final image
- Batch generation is straightforward
- You choose a GPT Image model directly

Use Responses API image generation when:
- You need conversational iteration
- You need multi-turn edits from previous images
- Inputs include existing image file IDs or a broader multimodal context

If image2/gpt-image-2 is unavailable, stop and report the blocker instead of producing a final PPTX with only PPTX shapes or text.

## Prompt Compiler

Do not pass the user's raw brief directly to image generation. Compile each slide prompt into this structure:

```text
Purpose:
Audience:
Slide title:
Core message:
Required visible text:
Reference slide inheritance:
Visual composition:
Diagram or layout type:
Style system:
Color palette:
Characters or recurring motifs:
Constraints:
Negative instructions:
QA focus:
Output:
```

Rules:
- Keep one main message per slide.
- Make slide 1 the design anchor. Spend extra effort defining its layout, colors, typography, spacing, recurring motifs, and footer/header system.
- For slide 2 and later, explicitly say: "Use slide 1 as the design reference; preserve the same visual system, margins, typography hierarchy, color palette, motif style, and footer/header placement."
- Put exact Japanese text in `Required visible text`.
- Use short text. Prefer 1 title, 2-4 labels, and 1 bottom takeaway.
- For dense content, switch to `hybrid`: generate image2/gpt-image-2 backgrounds or simple visual assets, then put dense text in editable PPTX elements.
- Specify composition spatially: left/right, top/bottom, hero object, cards, timeline, flow, matrix.
- Repeat the shared style block at the top of every prompt.
- State that text accuracy and readability are critical.
- Avoid asking the model to reproduce official logos unless the user has rights and the use is appropriate.

## Slide Prompt Template

```text
[Common style block]

Purpose: <what this slide must communicate>
Audience: <target audience>
Slide title: 「...」
Core message: <one sentence>
Required visible text:
- 「...」
- 「...」
Reference slide inheritance:
- For slide_01: establish the master visual system.
- For slide_02 and later: use slide_01 as the design reference and preserve its spacing, typography, color palette, motif language, and footer/header placement.
Visual composition:
- <layout and object placement>
- <diagram structure>
Style system:
- <flat illustration / editorial / business infographic / etc.>
Constraints:
- Clear Japanese typography, high contrast, generous margins.
- No tiny body text.
- No invented brand logos or unreadable labels.
QA focus:
- Check text accuracy, no tofu, no cropped footer, no distorted diagram.
Output: 1536x1024 PNG, high quality.
```

## Failure Risk Prediction

Before generation, flag these risks:

| Risk | Symptom | Better route |
|---|---|---|
| Too much exact text | Long paragraphs, quotes, tables | `hybrid` |
| Factual claims | Revenue, employee counts, legal/regulatory statements | `hybrid` |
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
- Icon or character style
- Footer/header placement
- Recurring visual motif
- Amount of whitespace

## Hybrid Pattern

For factual decks, prefer:
- Generate background, hero visual, simple icon scene, or visual metaphor with little/no text
- Add title, facts, citations, labels, and charts as PPTX text/shapes
- Keep source notes in README or a source slide
- Keep the generated image files and prompts in the output folder when possible so the deck can be rebuilt.

## Regeneration Policy

When a slide fails:
1. Identify the failure type: text, layout, crop, style drift, factual/brand risk, image artifact.
2. Simplify the prompt before retrying.
3. Regenerate at most twice per slide unless the user asks for more.
4. If text remains unreliable, switch to `hybrid` and place important text as editable PPTX elements.
