import { NextResponse } from 'next/server'
import { getImageGenerator } from '@/lib/providers/image-generator'
import { getTemplate } from '@/lib/templates'

// sharpがNode専用ネイティブ依存のためedgeでは動かない
export const runtime = 'nodejs'

interface PromptInput {
  filename: string
  prompt: string
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const templateId = body?.templateId
  const prompts = body?.prompts

  if (typeof templateId !== 'string' || !Array.isArray(prompts)) {
    return NextResponse.json({ error: 'templateId と prompts(配列) が必要です' }, { status: 400 })
  }

  const template = getTemplate(templateId)
  if (!template) {
    return NextResponse.json({ error: `未知の templateId: ${templateId}` }, { status: 400 })
  }

  const generator = getImageGenerator()
  try {
    const images = []
    for (const p of prompts as PromptInput[]) {
      images.push(await generator.generate({ filename: p.filename, prompt: p.prompt, paletteHex: template.paletteHex }))
    }
    return NextResponse.json({ images, providerId: generator.id })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : '画像生成に失敗しました' },
      { status: 400 }
    )
  }
}
