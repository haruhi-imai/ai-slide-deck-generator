import type {
  GeneratedSlidePrompt,
  PromptWriterInput,
  PromptWriterProvider,
  SlideContent,
} from './types'

// スタブ実装: LLMを一切呼ばず、見出し/箇条書きの構造だけで機械的にスライドへ分割する。
// 「賢いNLP」ではなく決定的なルールベース処理であることを意図的に選んでいる — 本物の
// LLMアダプタに差し替える際は、この関数と同じ入出力形をProviderとして実装すればよい。
//
// 既知の限界: 「〜か」のように句点なしで終わる疑問文の折り返し行など、まれに短い断片を
// 見出しと誤判定するケースがある（実PDFでの動作確認済み、テキストレビュー画面で手動修正
// できる範囲）。完全な文境界検出はLLM側の仕事とし、ここでは追求しない。

const READABILITY_THRESHOLD = 6
const READABILITY_NOTE =
  'このスライドは文字量が多いため、装飾より情報の可読性を最優先すること。'
const QUALITY_GUIDE =
  '視認性を最優先。余白を広く取り、1スライド1メッセージにする。小さい文字を詰め込まず、図解・カード・矢印・ロードマップなどで内容を整理する。重要な日本語テキストは大きく読みやすく配置する。'

const MARKDOWN_HEADING_RE = /^#{1,6}\s+(.+)$/
const BULLET_RE = /^[-*・•]\s*/
// 文末記号の直後に閉じ括弧・閉じ引用符が続くケース（例: 「〜か。」）も文末とみなす
const SENTENCE_END_RE = /[。.!?！？][」』）)\]]*$/
const SHORT_HEADING_MAX_LEN = 40

interface RawBlock {
  heading: string
  body: string[]
}

function extractPoints(lines: string[]): string[] {
  return lines
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.replace(BULLET_RE, '').replace(/^\d+[.)、]\s*/, ''))
}

function buildBlocksFromHeadingIdxs(
  lines: string[],
  headingIdxs: { i: number; heading: string }[]
): RawBlock[] {
  return headingIdxs.map((h, k) => {
    const start = h.i + 1
    const end = k + 1 < headingIdxs.length ? headingIdxs[k + 1].i : lines.length
    return { heading: h.heading, body: extractPoints(lines.slice(start, end)) }
  })
}

// 短く・箇条書き記号で始まらず・文末句読点で終わらない行を見出し候補とみなす。
// Markdown見出しが無いPDF抽出テキストや構造化outlineに対して有効なタイヤ2の検出。
function isShortLineHeading(line: string): boolean {
  const trimmed = line.trim()
  if (!trimmed || trimmed.length > SHORT_HEADING_MAX_LEN) return false
  if (BULLET_RE.test(trimmed)) return false
  if (SENTENCE_END_RE.test(trimmed)) return false
  return true
}

// 見出しだけで本文が空のブロックが連続する場合、表紙の積み重なったタイトル行などを
// 誤って複数の空divider扱いにしてしまう。見出し同士を連結して1ブロックにまとめる。
function mergeEmptyBodyRuns(blocks: RawBlock[]): RawBlock[] {
  const merged: RawBlock[] = []
  for (const block of blocks) {
    const prev = merged[merged.length - 1]
    if (prev && prev.body.length === 0 && block.heading) {
      prev.heading = prev.heading ? `${prev.heading} ${block.heading}` : block.heading
      prev.body = block.body
    } else {
      merged.push({ heading: block.heading, body: [...block.body] })
    }
  }
  return merged
}

function splitIntoBlocks(sourceText: string): RawBlock[] {
  const normalized = sourceText.replace(/\r\n/g, '\n')
  const lines = normalized.split('\n')

  // tier 1: Markdown見出し（貼り付けられたoutlineが#見出しを使っている場合）
  const mdHeadingIdxs = lines
    .map((line, i) => ({ i, m: line.match(MARKDOWN_HEADING_RE) }))
    .filter((x): x is { i: number; m: RegExpMatchArray } => x.m !== null)
    .map(({ i, m }) => ({ i, heading: m[1].trim() }))
  if (mdHeadingIdxs.length > 0) {
    return mergeEmptyBodyRuns(buildBlocksFromHeadingIdxs(lines, mdHeadingIdxs))
  }

  // tier 2: 短い独立行を見出しとみなす（PDF抽出テキストなど、#記法を使わない構造化文書向け）
  const shortHeadingIdxs = lines
    .map((line, i) => ({ i, line }))
    .filter(({ line }) => isShortLineHeading(line))
  const nonHeadingCount = lines.length - shortHeadingIdxs.length
  if (shortHeadingIdxs.length >= 2 && nonHeadingCount > 0) {
    return mergeEmptyBodyRuns(
      buildBlocksFromHeadingIdxs(
        lines,
        shortHeadingIdxs.map(({ i, line }) => ({ i, heading: line.trim() }))
      )
    )
  }

  // tier 3: 見出しらしき構造が何も無い場合のフォールバック — 空行区切りの段落として扱う
  return mergeEmptyBodyRuns(
    normalized
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => {
        const pLines = p.split('\n').map((l) => l.trim()).filter(Boolean)
        return { heading: pLines[0] ?? '', body: extractPoints(pLines.slice(1)) }
      })
  )
}

function slugify(heading: string): string {
  const asciiTokens = heading.match(/[a-zA-Z0-9]+/g) ?? []
  const slug = asciiTokens.join('_').toLowerCase().slice(0, 24)
  return slug || 'topic'
}

export const heuristicPromptWriter: PromptWriterProvider = {
  id: 'heuristic',
  async generate({ sourceText, template }: PromptWriterInput): Promise<GeneratedSlidePrompt[]> {
    const blocks = splitIntoBlocks(sourceText)
    if (blocks.length === 0) {
      throw new Error('スライドに変換できる内容が見つかりませんでした')
    }

    const slides: GeneratedSlidePrompt[] = []

    const coverHeading = blocks[0].heading || '無題'
    const coverContent: SlideContent = {
      index: 1,
      filename: 'slide_01_cover.png',
      heading: coverHeading,
      bodyPoints: [],
      isSectionDivider: false,
    }
    slides.push({
      index: 1,
      filename: coverContent.filename,
      raw: coverContent,
      prompt: [
        template.commonStyleBlock,
        QUALITY_GUIDE,
        `表紙スライド。中央に大きな見出し「${coverHeading}」。${template.sampleUseCase}をイメージさせるビジュアル。`,
      ].join('\n\n'),
    })

    blocks.slice(1).forEach((block, i) => {
      const index = i + 2
      const isSectionDivider = block.body.length === 0
      const filename = `slide_${String(index).padStart(2, '0')}_${slugify(block.heading)}.png`
      const content: SlideContent = {
        index,
        filename,
        heading: block.heading,
        bodyPoints: block.body,
        isSectionDivider,
      }

      const bodyList = block.body.map((p) => `・${p}`).join('\n')
      const instructionParts = [QUALITY_GUIDE, `見出し「${block.heading}」。`]
      if (bodyList) instructionParts.push(`以下の内容を簡潔に図解・箇条書きで表現する:\n${bodyList}`)
      if (block.body.length > READABILITY_THRESHOLD) instructionParts.push(READABILITY_NOTE)

      const promptParts = [template.commonStyleBlock]
      if (isSectionDivider) promptParts.push(template.sectionDividerBlock)
      promptParts.push(instructionParts.join('\n'))

      slides.push({ index, filename, raw: content, prompt: promptParts.join('\n\n') })
    })

    return slides
  },
}
