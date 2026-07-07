import type { GeneratedImage } from '@/lib/providers/image-generator/types'

export interface DeckQaInput {
  title: string
  images: GeneratedImage[]
}

export interface DeckQaItem {
  label: string
  status: 'ok' | 'warn'
  message: string
}

export function runDeckQa(input: DeckQaInput): DeckQaItem[] {
  const { title, images } = input
  const providerId = images[0]?.providerId ?? 'placeholder'
  const filenames = images.map((img) => img.filename)
  const duplicateFilenames = filenames.filter((name, index) => filenames.indexOf(name) !== index)

  return [
    {
      label: 'タイトル',
      status: title.trim() ? 'ok' : 'warn',
      message: title.trim() ? 'PPTXタイトルが設定されています。' : 'PPTXタイトルが未入力です。',
    },
    {
      label: '画像枚数',
      status: images.length > 0 ? 'ok' : 'warn',
      message: images.length > 0 ? `${images.length}枚の画像があります。` : '画像がありません。',
    },
    {
      label: '推奨枚数',
      status: images.length >= 6 && images.length <= 12 ? 'ok' : 'warn',
      message:
        images.length >= 6 && images.length <= 12
          ? 'サンプル確認に適した枚数です。'
          : '6〜12枚程度にすると確認しやすくなります。',
    },
    {
      label: '生成モード',
      status: providerId === 'openai' ? 'ok' : 'warn',
      message:
        providerId === 'openai'
          ? 'gpt-image-2で生成された画像です。'
          : 'プレースホルダー画像です。本番画像ではありません。',
    },
    {
      label: 'ファイル名',
      status: duplicateFilenames.length === 0 ? 'ok' : 'warn',
      message:
        duplicateFilenames.length === 0
          ? '画像ファイル名の重複はありません。'
          : `重複ファイル名があります: ${Array.from(new Set(duplicateFilenames)).join(', ')}`,
    },
  ]
}
