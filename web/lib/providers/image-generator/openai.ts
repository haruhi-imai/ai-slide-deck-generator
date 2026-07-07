import type { GeneratedImage, ImageGeneratorInput, ImageGeneratorProvider } from './types'

const IMAGE_MODEL = 'gpt-image-2'
const IMAGE_SIZE = '1536x1024'
const IMAGE_QUALITY = 'high'

interface OpenAIImageResponse {
  data?: Array<{
    b64_json?: string
  }>
}

export const openAIImageGenerator: ImageGeneratorProvider = {
  id: 'openai',
  async generate({ filename, prompt }: ImageGeneratorInput): Promise<GeneratedImage> {
    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY が未設定です。web/.env.local に設定してください。')
    }

    const res = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: IMAGE_MODEL,
        prompt,
        size: IMAGE_SIZE,
        quality: IMAGE_QUALITY,
        output_format: 'png',
      }),
    })

    const body = (await res.json().catch(() => null)) as (OpenAIImageResponse & { error?: { message?: string } }) | null
    if (!res.ok) {
      throw new Error(body?.error?.message ?? `OpenAI画像生成に失敗しました (${res.status})`)
    }

    const base64 = body?.data?.[0]?.b64_json
    if (!base64) {
      throw new Error('OpenAI画像生成のレスポンスにPNGデータが含まれていません。')
    }

    return {
      filename,
      mimeType: 'image/png',
      base64,
      width: 1536,
      height: 1024,
      providerId: 'openai',
      model: IMAGE_MODEL,
    }
  },
}
