import type { ImageGeneratorProvider } from './types'
import { placeholderImageGenerator } from './placeholder'

export * from './types'

/**
 * 差し替え用のfactory。現状は常にプレースホルダーのスタブを返す。
 * 将来、環境変数（例: IMAGE_GENERATOR_PROVIDER=openai）でgpt-image-1等の
 * 本物の画像生成アダプタに切り替えられるようにするための単一の窓口。
 */
export function getImageGenerator(): ImageGeneratorProvider {
  return placeholderImageGenerator
}
