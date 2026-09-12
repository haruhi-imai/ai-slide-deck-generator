import { NextResponse } from 'next/server'
import { buildPptx } from '@/lib/pptx/build'

// pptxgenjsのファイル書き込み周りがNode専用のためedgeでは動かない
export const runtime = 'nodejs'

interface ImageInput {
  filename: string
  base64: string
  providerId?: string
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const images = body?.images
  const title = body?.title
  const author = body?.author

  if (!Array.isArray(images) || images.length === 0) {
    return NextResponse.json({ error: 'images(配列、1件以上) が必要です' }, { status: 400 })
  }
  const nonFinalImages = (images as ImageInput[]).filter((img) => img.providerId !== 'openai')
  if (nonFinalImages.length > 0) {
    return NextResponse.json(
      { error: 'プレースホルダー画像では最終PPTXを作成できません。gpt-image-2画像で再生成してください。' },
      { status: 400 }
    )
  }

  try {
    const pptxImages = (images as ImageInput[]).map((img) => ({
      filename: img.filename,
      buffer: Buffer.from(img.base64, 'base64'),
    }))
    const buffer = await buildPptx({
      images: pptxImages,
      title: typeof title === 'string' ? title : undefined,
      author: typeof author === 'string' ? author : undefined,
    })
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'Content-Disposition': 'attachment; filename="deck.pptx"',
      },
    })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'PPTX生成に失敗しました' },
      { status: 400 }
    )
  }
}
