import type { SlideTemplate } from './types'

// 仮の初期値。ZETTAi YouTube企画書のプロンプト集（youtube-proposal-slides/image_prompts.md）
// で実際に使った配色・トーンを踏襲。用途別のお手本PDFが届いたら調整すること。
export const proposalTemplate: SlideTemplate = {
  id: 'proposal',
  label: '企画書',
  description: '自信と勢いを感じる紺×オレンジの配色で、事業提案・企画書向け',
  sampleUseCase: '事業提案書・新規企画書・投資家/クライアント向け説明資料',
  paletteHex: ['#1F3A93', '#FF7A45', '#1B1B1B', '#FFFFFF'],
  commonStyleBlock: `
Clean, modern flat-illustration style for a Japanese BtoB business proposal deck. Confident,
energetic, "young tech startup" tone — not childish or cutesy.
Generous white background with soft geometric accent shapes (rounded blobs, thin line-art
circuits/network lines) in the corners.
Color palette: deep indigo blue (#1F3A93) for headings/primary shapes, warm orange (#FF7A45)
as a single energetic accent color, ink black (#1B1B1B) for body text, white background.
Prefer bold diagonal momentum shapes and an optional minimalist upward-arrow/rocket motif
used sparingly, instead of illustrated mascot characters.
Clean sans-serif Japanese typography (like Noto Sans JP), generous line spacing, left-aligned
body text, large bold headline per slide.
All Japanese text must be rendered clearly and accurately — text accuracy is critical.
`.trim(),
  sectionDividerBlock: `
Section divider slide layout: full indigo-blue background, large white bold title centered,
a thin gold/orange rule beneath the title, a faint circled section number in the top-left
corner. Minimal text.
`.trim(),
}
