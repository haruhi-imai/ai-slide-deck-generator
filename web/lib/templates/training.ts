import type { SlideTemplate } from './types'

// 仮の初期値。用途別のお手本PDFが届いたら、その内容に合わせて調整すること。
export const trainingTemplate: SlideTemplate = {
  id: 'training',
  label: '研修',
  description: '親しみやすいマスコットキャラクターで手順や概念をやさしく伝える研修資料向け',
  sampleUseCase: '新人研修・業務マニュアル・社内勉強会資料',
  paletteHex: ['#4FB8E8', '#FFC857', '#FF6F61', '#1B1B1B', '#FFFFFF'],
  commonStyleBlock: `
Cute friendly flat-illustration style for a Japanese corporate training slide.
Clean white background with soft rounded accent-color blob decorations in the corners.
Color palette: sky blue (#4FB8E8), warm yellow (#FFC857), coral accent (#FF6F61), ink black
(#1B1B1B), white.
Two recurring mascot characters: (1) a round sky-blue bird character with a small backpack,
representing a new employee, curious and energetic; (2) a friendly orange fox character in
a necktie, representing a mentor/senior colleague, warm and encouraging. When both appear,
position them side by side as equals (not one serving the other).
Rounded, friendly sans-serif Japanese typography, generous line spacing, large bold headline
per slide, left-aligned body text.
All Japanese text must be rendered clearly and accurately — text accuracy is critical.
`.trim(),
  sectionDividerBlock: `
Section divider slide layout: a very large circled section-number badge (coral fill, white
number) on the left third, a huge bold headline in the center-right, generous white space,
both mascots small at the bottom-right corner. Minimal body text — headline and at most one
short supporting line.
`.trim(),
}
