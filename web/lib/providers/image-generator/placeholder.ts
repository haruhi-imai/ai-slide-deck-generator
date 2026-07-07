import sharp from 'sharp'
import type { GeneratedImage, ImageGeneratorInput, ImageGeneratorProvider } from './types'

// スタブ実装: 実際の画像生成AIを呼ばず、SVGで組んだプレースホルダーをsharpでPNG化する。
// 1536x1024（3:2）はgpt-image-1のデフォルト出力比率と揃えてあり、build_pptx側の
// 比率自動検出ロジックを本番同様に通せるようにするため。
//
// 意図的にASCII文字のみを描画する（日本語のプロンプト本文はSVGラスタライズに載せない）。
// sharp/librsvgの実行環境でCJKフォントが必ず使えるとは限らず、文字化け・tofuのリスクが
// あるため。実際のスライド内容はレビュー画面（編集可能なテキスト）でユーザーが確認できる
// ので、プレースホルダー画像自体に日本語本文を焼き込む必要はない。

const WIDTH = 1536
const HEIGHT = 1024
const DEFAULT_PALETTE = ['#4FB8E8', '#FFC857', '#FF6F61']

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function buildSvg(filename: string, paletteHex: string[]): string {
  const palette = paletteHex.length > 0 ? paletteHex : DEFAULT_PALETTE
  const swatchWidth = WIDTH / palette.length
  const swatches = palette
    .map(
      (hex, i) =>
        `<rect x="${i * swatchWidth}" y="${HEIGHT - 40}" width="${swatchWidth}" height="40" fill="${hex}" />`
    )
    .join('')

  const slideNumberMatch = filename.match(/slide_(\d+)/)
  const slideNumber = slideNumberMatch ? slideNumberMatch[1] : '--'

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
  <rect width="${WIDTH}" height="${HEIGHT}" fill="#F5F5F5" />
  <rect x="24" y="24" width="${WIDTH - 48}" height="${HEIGHT - 48 - 40}" fill="none"
        stroke="#CCCCCC" stroke-width="4" stroke-dasharray="16 12" />
  <text x="50%" y="42%" text-anchor="middle" font-family="sans-serif" font-size="220"
        font-weight="bold" fill="#BBBBBB">${escapeXml(slideNumber)}</text>
  <text x="50%" y="58%" text-anchor="middle" font-family="monospace" font-size="32"
        fill="#666666">${escapeXml(filename)}</text>
  <text x="50%" y="66%" text-anchor="middle" font-family="sans-serif" font-size="24"
        fill="#999999">PLACEHOLDER — no image-generation AI connected yet</text>
  ${swatches}
</svg>`.trim()
}

export const placeholderImageGenerator: ImageGeneratorProvider = {
  id: 'placeholder',
  async generate({ filename, paletteHex }: ImageGeneratorInput): Promise<GeneratedImage> {
    const svg = buildSvg(filename, paletteHex ?? [])
    const buffer = await sharp(Buffer.from(svg)).png().toBuffer()
    return {
      filename,
      mimeType: 'image/png',
      base64: buffer.toString('base64'),
      width: WIDTH,
      height: HEIGHT,
    }
  },
}
