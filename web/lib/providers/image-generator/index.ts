import type { ImageGeneratorProvider } from './types'
import { placeholderImageGenerator } from './placeholder'
import { openAIImageGenerator } from './openai'

export * from './types'

/**
 * 差し替え用のfactory。通常はプレースホルダーで動き、
 * IMAGE_GENERATOR_PROVIDER=openai の時だけgpt-image-2へ接続する。
 * OPENAI_API_KEY が未設定ならopenai provider側で明示的にエラーにする。
 */
export function getImageGenerator(): ImageGeneratorProvider {
  if (process.env.IMAGE_GENERATOR_PROVIDER === 'openai') {
    return openAIImageGenerator
  }

  return placeholderImageGenerator
}
