import type { SlideTemplate } from './types'

const TEXT_RULE = 'All Japanese text must be rendered clearly and accurately — text accuracy is critical.'

export const companyIntroTemplate: SlideTemplate = {
  id: 'company-intro',
  label: '会社紹介',
  description: '信頼感と実績が伝わる、社外向けの会社紹介',
  sampleUseCase: '採用説明会・取引先紹介・会社概要資料',
  paletteHex: ['#4F46E5', '#111827', '#F3F4F6', '#FFFFFF'],
  commonStyleBlock: `
Polished Japanese corporate company-introduction deck. Premium, trustworthy, structured.
Use white and very light gray backgrounds with confident indigo (#4F46E5), deep ink (#111827),
and subtle silver-gray dividers. Prefer clean grids, business icons, timeline blocks,
proof-point cards, and simple abstract office/city motifs. Avoid playful mascots.
Large readable Japanese headings, short supporting text, generous margins, one message per slide.
${TEXT_RULE}
`.trim(),
  sectionDividerBlock: `
Section divider: white background, large indigo section title, thin horizontal rule, small
number label, minimal corporate geometric motif in one corner.
`.trim(),
}

export const recruitingPitchTemplate: SlideTemplate = {
  id: 'recruiting-pitch',
  label: '採用ピッチ',
  description: '就活生に魅力と成長機会を伝える採用向け',
  sampleUseCase: '会社説明会・採用イベント・インターン説明',
  paletteHex: ['#7C3AED', '#22C55E', '#111827', '#FFFFFF'],
  commonStyleBlock: `
Energetic but polished Japanese recruiting deck for students and candidates. Use vivid violet
(#7C3AED), growth green (#22C55E), white, and deep ink (#111827). Create a fresh, optimistic
tone with career path diagrams, growth ladders, team collaboration scenes, and bold benefit
cards. Friendly, modern, not childish. Keep text large and easy to scan.
${TEXT_RULE}
`.trim(),
  sectionDividerBlock: `
Section divider: bold violet background, large white title, small green accent line, simple
career-path icon or upward line motif.
`.trim(),
}

export const salesProposalTemplate: SlideTemplate = {
  id: 'sales-proposal',
  label: '営業提案',
  description: '課題、解決策、効果を説得力ある流れで見せる',
  sampleUseCase: '顧客提案・商談資料・導入提案',
  paletteHex: ['#1D4ED8', '#F97316', '#111827', '#FFFFFF'],
  commonStyleBlock: `
Persuasive Japanese B2B sales proposal deck. Use strong blue (#1D4ED8), orange accent
(#F97316), white, and deep ink (#111827). Emphasize before/after diagrams, problem-solution
flow, ROI cards, implementation roadmaps, and decision-ready executive summaries.
Professional, sharp, and easy to follow.
${TEXT_RULE}
`.trim(),
  sectionDividerBlock: `
Section divider: split layout with blue title area and white content area, orange progress
line, clear section number.
`.trim(),
}

export const serviceIntroTemplate: SlideTemplate = {
  id: 'service-intro',
  label: 'サービス紹介',
  description: 'サービス価値、機能、導入メリットを整理',
  sampleUseCase: 'SaaS紹介・アプリ紹介・デモ前資料',
  paletteHex: ['#0891B2', '#6366F1', '#111827', '#FFFFFF'],
  commonStyleBlock: `
Modern Japanese service-introduction deck for a digital product or business service. Use cyan
(#0891B2), indigo (#6366F1), white, and deep ink (#111827). Show product value through UI-like
panels, feature cards, simple workflow diagrams, use-case tiles, and clean system illustrations.
Minimal, practical, and conversion-oriented.
${TEXT_RULE}
`.trim(),
  sectionDividerBlock: `
Section divider: white background, large cyan-to-indigo accent panel, clear title, small
feature-grid motif.
`.trim(),
}

export const eventSeminarTemplate: SlideTemplate = {
  id: 'event-seminar',
  label: 'イベント告知',
  description: '参加メリットと申し込み理由をわかりやすく伝える',
  sampleUseCase: 'セミナー告知・説明会案内・ウェビナー資料',
  paletteHex: ['#DB2777', '#F59E0B', '#111827', '#FFFFFF'],
  commonStyleBlock: `
Clear Japanese event or seminar announcement deck. Use magenta (#DB2777), amber (#F59E0B),
white, and deep ink (#111827). Visually organize date, audience, agenda, speaker highlights,
and participation benefits. Use stage, calendar, spotlight, and agenda-card motifs, while
keeping the design professional and readable.
${TEXT_RULE}
`.trim(),
  sectionDividerBlock: `
Section divider: poster-like layout with large title, date badge, magenta accent block, and
amber highlight line.
`.trim(),
}

export const businessIntroTemplate: SlideTemplate = {
  id: 'business-intro',
  label: '事業紹介',
  description: '市場性、戦略、成長可能性を社外に説明',
  sampleUseCase: '協業提案・投資家説明・新規事業紹介',
  paletteHex: ['#0F766E', '#A3E635', '#111827', '#FFFFFF'],
  commonStyleBlock: `
Strategic Japanese business-introduction deck. Use deep teal (#0F766E), lime accent (#A3E635),
white, and deep ink (#111827). Present market opportunity, unmet needs, business model,
competitive advantage, and roadmap through mature charts, ecosystem diagrams, and clean
strategy frameworks. Calm, executive, and credible.
${TEXT_RULE}
`.trim(),
  sectionDividerBlock: `
Section divider: deep teal background, white title, lime line accent, subtle roadmap or market
grid motif.
`.trim(),
}

export const caseStudyTemplate: SlideTemplate = {
  id: 'case-study',
  label: '導入事例',
  description: '課題、支援内容、成果を信頼材料として見せる',
  sampleUseCase: '顧客事例・実績紹介・営業補足資料',
  paletteHex: ['#2563EB', '#10B981', '#374151', '#FFFFFF'],
  commonStyleBlock: `
Trustworthy Japanese case-study deck. Use blue (#2563EB), success green (#10B981), neutral
gray (#374151), and white. Focus on before/after comparisons, client challenge cards, solution
steps, outcome metrics, testimonial-like quote blocks, and evidence-based diagrams. Clear,
credible, and restrained.
${TEXT_RULE}
`.trim(),
  sectionDividerBlock: `
Section divider: simple before-to-after arrow composition, blue title, green outcome accent,
ample white space.
`.trim(),
}

export const productIntroTemplate: SlideTemplate = {
  id: 'product-intro',
  label: '商品紹介',
  description: '商品の特徴、利用シーン、購入理由を伝える',
  sampleUseCase: '商品説明・販売代理店向け資料・展示会資料',
  paletteHex: ['#EA580C', '#0EA5E9', '#111827', '#FFFFFF'],
  commonStyleBlock: `
Attractive Japanese product-introduction deck. Use warm orange (#EA580C), sky blue (#0EA5E9),
white, and deep ink (#111827). Highlight product value with hero product areas, feature callouts,
usage scenes, comparison cards, and benefit icons. Commercial, clean, and easy to inspect.
${TEXT_RULE}
`.trim(),
  sectionDividerBlock: `
Section divider: large product-focused title area, orange highlight strip, simple usage-scene
icon motif.
`.trim(),
}

export const externalTrainingTemplate: SlideTemplate = {
  id: 'external-training',
  label: '外部研修',
  description: '受講者に理解しやすい講座・セミナー向け',
  sampleUseCase: '顧客向け研修・公開講座・入門セミナー',
  paletteHex: ['#4FB8E8', '#FFC857', '#FF6F61', '#1B1B1B'],
  commonStyleBlock: `
Friendly but professional Japanese external-training deck. Use sky blue (#4FB8E8), warm yellow
(#FFC857), coral (#FF6F61), white, and ink black (#1B1B1B). Explain concepts with step-by-step
diagrams, simple examples, checklist panels, and soft rounded shapes. Approachable, not childish.
Use characters only sparingly if helpful.
${TEXT_RULE}
`.trim(),
  sectionDividerBlock: `
Section divider: large lesson number, friendly rounded shapes, clear title, minimal supporting text.
`.trim(),
}
