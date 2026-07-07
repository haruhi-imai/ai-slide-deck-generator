import type { SlideTemplate } from './types'

// 仮の初期値。用途別のお手本PDFが届いたら、その内容に合わせて調整すること。
export const presentationTemplate: SlideTemplate = {
  id: 'presentation',
  label: 'プレゼン',
  description: 'マスコットを使わない、クリーンで企業寄りのミニマルなプレゼン向け',
  sampleUseCase: '製品説明会・カンファレンス登壇資料・社外向けピッチ',
  paletteHex: ['#2E2E2E', '#2D6CDF', '#E8EAED', '#FFFFFF'],
  commonStyleBlock: `
Clean, minimal flat-illustration style for a professional Japanese business presentation
slide. Deliberately NO mascot characters — convey ideas through geometric shapes and
abstract iconography instead of illustrated characters.
Color palette: charcoal (#2E2E2E), confident blue (#2D6CDF), light gray (#E8EAED), white.
Generous white space, one clear focal point per slide, thin geometric accent shapes (line
circles, subtle grid marks) rather than decorative illustration.
Clean sans-serif Japanese typography (like Noto Sans JP), large bold headline, left-aligned
concise body text — avoid dense paragraphs, favor short phrases and simple diagrams.
All Japanese text must be rendered clearly and accurately — text accuracy is critical.
`.trim(),
  sectionDividerBlock: `
Section divider slide layout: a slim horizontal accent-color bar near the top, a large bold
centered title below it, no illustration or characters, maximal white space.
`.trim(),
}
