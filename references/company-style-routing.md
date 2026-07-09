# Company Style Routing

Use this reference when the user asks for a company-like style, for example "アクセンチュア風", "BayCurrent風", "<company> style", or provides a style JSON.

## Style Data Location

Registered styles live in:

```text
references/company-styles/<slug>.json
```

Each style JSON should include:

- `company`: company or style source name
- `aliases`: words that should trigger the style
- `style_name`: human-readable style name
- `category`: broad category such as Global Consulting
- `design_system`: concept, colors, layout, typography, visual elements, image style, and avoid list
- `slide_types`: layout-specific guidance when available
- `source_policy`: factual and brand-asset limits
- `image_generation_prompt`: reusable base prompt for image2/gpt-image-2

## Selection Rule

1. Read the user brief and look for a style phrase such as "X風", "Xっぽい", "X style", or a known alias.
2. Match the phrase against `aliases`, `company`, and `style_name` in `references/company-styles/*.json`.
3. If a style matches, add `company_style` to `slide_plan.json` and merge the style into `design_dna`.
   - For Accenture, also read `references/accenture-understanding.md` before planning the deck.
4. If no style matches but the user provides enough style data, create a new JSON file under `references/company-styles/`.
5. If no style matches and no data is available, ask for reference slides, screenshots, a style JSON, or public examples before claiming that a specific company style can be reproduced.

## Important Boundaries

- A company style is visual guidance, not a factual source. Company facts still require official research.
- Do not use official logos, brand marks, official photos, proprietary templates, or copied diagrams unless the user provides rights or a permitted source.
- Describe output as "inspired by" or "style reference", not as an official company template.
- Apply the style to layout, typography, palette, density, chart treatment, and image prompts.
- Keep exact numbers, citations, Japanese body text, and chart labels editable in PPTX.
- Enforce text/background contrast from the style. If a style defines a contrast rule, put it into `design_dna.review_notes`, every image prompt, and the PPTX layout notes.
- Do not let an accent color become the whole design unless the style explicitly says so. For Accenture-style decks, purple is an accent for change and importance, not a full-slide dominant fill.

## Prompt Integration

When a style is active, every image2/gpt-image-2 prompt must include:

- The style's `image_generation_prompt`
- The primary and secondary colors
- Layout and typography rules
- Expected visual elements
- Image style
- Avoid list as negative instructions
- Contrast rules and color-ratio rules
- The instruction to use slide 1 as the master reference for later slides

## Adding Future Styles

For each new company style, prefer this input order:

1. User-provided style JSON
2. User-provided screenshots or existing deck pages
3. Public official decks or investor/consulting PDFs
4. The user's verbal style description

Convert the input into the same schema as `accenture.json`. Keep files small and concrete; do not store copied slide content or long verbatim text from copyrighted decks.
