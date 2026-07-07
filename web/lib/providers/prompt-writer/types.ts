import type { SlideTemplate } from '../../templates/types'

export interface SlideContent {
  index: number
  filename: string
  heading: string
  bodyPoints: string[]
  isSectionDivider: boolean
}

export interface PromptWriterInput {
  sourceText: string
  template: SlideTemplate
}

export interface GeneratedSlidePrompt {
  index: number
  filename: string
  /** Full prompt text (style block + divider block if applicable + content instruction),
   * ready to hand to an image-generation AI as-is. Editable by the user before generation. */
  prompt: string
  raw: SlideContent
}

/**
 * A PromptWriterProvider turns source text into per-slide image-generation prompts.
 * This is a TEXT/reasoning task — a real implementation would call an LLM (Claude,
 * GPT, etc.), never an image-generation model. See ImageGeneratorProvider for the
 * separate role that actually renders pixels.
 */
export interface PromptWriterProvider {
  id: string
  generate(input: PromptWriterInput): Promise<GeneratedSlidePrompt[]>
}
