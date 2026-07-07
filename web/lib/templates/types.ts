// A "design template" bundles the prose that gets prepended to every per-slide image
// prompt (see ../../../templates/image_prompts_template.md for the hand-written CLI
// equivalent of this same convention: a "common style block" + optional "section
// divider layout" block). Adding a new use-case (once a model PDF is supplied) means
// adding one file here + one entry in index.ts — no code changes elsewhere.

export interface SlideTemplate {
  /** Stable identifier, used in API payloads and as the React key. Not a literal union
   * on purpose — new templates are added as data, not as type changes. */
  id: string
  /** Short Japanese label shown on the picker card, e.g. "研修". */
  label: string
  /** One-line description shown under the label on the picker card. */
  description: string
  /** Example use case shown as a hint on the picker card. */
  sampleUseCase: string
  /** Hex swatches for the picker card preview only — the prose blocks below are the
   * source of truth for actual generation. */
  paletteHex: string[]
  /** Prepended to every slide's prompt. Prose, English, matching the convention in
   * templates/image_prompts_template.md (color palette, recurring mascot/motif,
   * typography, and the mandatory Japanese-text-accuracy sentence). */
  commonStyleBlock: string
  /** Appended (in addition to commonStyleBlock) only on slides the pipeline marks as
   * section dividers. */
  sectionDividerBlock: string
}
