import { NextResponse } from 'next/server'
import { parsePdf } from '@/lib/pipeline/parse-source'

// sharp/pdf.jsのNode API依存のためedgeでは動かない
export const runtime = 'nodejs'

export async function POST(request: Request) {
  const formData = await request.formData()
  const file = formData.get('file')
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'file フィールド（PDF）が必要です' }, { status: 400 })
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  try {
    const text = await parsePdf(buffer)
    return NextResponse.json({ text })
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'PDFの解析に失敗しました' },
      { status: 400 }
    )
  }
}
