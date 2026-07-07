import { NextResponse } from 'next/server'
import { getPromptWriter } from '@/lib/providers/prompt-writer'
import { getTemplate } from '@/lib/templates'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const templateId = body?.templateId
  const sourceText = body?.sourceText

  if (typeof templateId !== 'string' || typeof sourceText !== 'string') {
    return NextResponse.json({ error: 'templateId と sourceText(文字列) が必要です' }, { status: 400 })
  }

  const template = getTemplate(templateId)
  if (!template) {
    return NextResponse.json({ error: `未知の templateId: ${templateId}` }, { status: 400 })
  }

  try {
    const slides = await getPromptWriter().generate({ sourceText, template })
    return NextResponse.json({ slides })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'プロンプト生成に失敗しました' },
      { status: 400 }
    )
  }
}
