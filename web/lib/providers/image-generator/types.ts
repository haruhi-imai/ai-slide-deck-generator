export interface ImageGeneratorInput {
  prompt: string
  filename: string
  /** Optional palette hint (hex) from the chosen template, used for the placeholder's
   * swatch bar. A real diffusion-model adapter would ignore this and rely on the prompt
   * text alone. */
  paletteHex?: string[]
}

export interface GeneratedImage {
  filename: string
  mimeType: 'image/png'
  base64: string
  width: number
  height: number
  providerId: string
  model?: string
}

/**
 * An ImageGeneratorProvider renders an actual raster image from a prompt. Unlike
 * PromptWriterProvider, this role can ONLY be implemented by an image-diffusion model
 * (e.g. gpt-image-2) — Claude and ChatGPT are text models and cannot fill this role.
 */
export interface ImageGeneratorProvider {
  id: string
  generate(input: ImageGeneratorInput): Promise<GeneratedImage>
}
