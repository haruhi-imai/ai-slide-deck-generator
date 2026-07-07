# Image Provider Routing

Use this reference before slide image generation. The goal is to avoid silently producing a deck without real generated images.

## Runtime-Specific Provider Order

### When running inside Codex

1. `codex-native-image2`
   - Use Codex's built-in image generation tool directly.
   - No local `OPENAI_API_KEY` is required.
   - Generate one PNG per slide from `image_prompts.md`.
   - Save or export each returned image into `output/<project>/images` using the slide filename from the prompt heading.
   - Record the provider in `generation_manifest.json`, `README.md`, and QA notes.

2. `openai-api`
   - Use `scripts/generate_images.js`.
   - Requires `OPENAI_API_KEY`.
   - Preferred for repeatable batch generation because files are written directly to `output/<project>/images`.

3. `blocked`
   - Use when neither Codex native image2 nor OpenAI API can provide local PNG files.

### When running inside Claude Code

1. `claude-code-codex-bridge`
   - Use this first. Claude Code itself should not fake image2 output.
   - Call Codex through the available Codex bridge/MCP/CLI in the environment.
   - Give Codex the `image_prompts.md` path, output image directory, required filenames, slide count, and the instruction to use its native image2/image generation tool.
   - Codex must return or write local PNG files to `output/<project>/images`.
   - This route does not require the user's local API key.
   - Record the provider in `generation_manifest.json`, `README.md`, and QA notes.

2. `openai-api`
   - Use only when a local `OPENAI_API_KEY` is available and the user accepts API use.

3. `blocked`
   - Use when neither Claude Code -> Codex bridge nor OpenAI API can provide local PNG files.
   - Do not complete a final deck with placeholder images, PPTX-only shapes, or reused old assets unless the user explicitly approves a lower-quality fallback.

## Required Checks

Before final PPTX build:
- `images/` contains one PNG per slide.
- `generation_manifest.json` identifies the provider for every image.
- Each image is newly generated for the current deck, unless the user explicitly approved reuse.
- `quality_gate.md` verifies that every slide embeds a large picture.

## Codex Native Image2 Procedure

When using `codex-native-image2` or `claude-code-codex-bridge`:
1. Read `image_prompts.md`.
2. Generate slide 1 first with the image generation tool.
3. Save the image as `images/slide_01_*.png`.
4. Review slide 1 and update `cover_review.md` / `design_dna`.
5. Generate remaining slides in batches of 9 to 11.
6. If a generated image cannot be saved as a local PNG, stop and report the blocker.

## Claude Code -> Codex Handoff Contract

When Claude Code needs Codex for image2, the handoff must include:

```text
Use the ai-slide-deck-generator image prompts at: <image_prompts.md>
Output PNG files to: <output_dir>/images
Generate slide 1 first, then the remaining slides in batches of 9 to 11.
Use native Codex image2/image generation, not placeholder images.
Do not bake dense Japanese text, source URLs, or exact numbers into the image.
Write generation_manifest.json with provider="claude-code-codex-bridge".
Return the list of created PNG files and any failed slides.
```

Do not claim `openai-api` was used when the provider was `codex-native-image2` or `claude-code-codex-bridge`. The deck can still satisfy the real generated image requirement, but the provider must be disclosed.
