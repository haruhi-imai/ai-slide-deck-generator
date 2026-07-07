// Ported from ../../../scripts/build_pptx.js. Same aspect-ratio auto-detection +
// full-bleed layout approach (see that file's header comment for the "why": gpt-image-1
// style output is usually 3:2, not 16:9, and forcing a 16:9 canvas crops baked-in text).
// Keep SLIDE_W, the 2% mismatch threshold, and the "AUTO_RATIO" layout name in sync with
// the CLI script if either changes — this file duplicates rather than shares that logic
// because the CLI is a zero-local-dep script reading files from disk, while this runs in
// a bundled Next.js route handler operating on in-memory buffers.

import PptxGenJS from 'pptxgenjs'
import { getPngSizeFromBuffer } from './png-size'

export interface PptxImageInput {
  filename: string
  buffer: Buffer
}

export interface BuildPptxOptions {
  images: PptxImageInput[]
  title?: string
  author?: string
}

const SLIDE_W = 12 // in
const RATIO_MISMATCH_WARN_THRESHOLD = 0.02

export async function buildPptx(opts: BuildPptxOptions): Promise<Buffer> {
  const { images, title, author } = opts
  if (images.length === 0) {
    throw new Error('画像が1枚もありません')
  }

  const first = getPngSizeFromBuffer(images[0].buffer)
  const ratio = first.width / first.height
  const slideHeight = SLIDE_W / ratio

  const pres = new PptxGenJS()
  pres.defineLayout({ name: 'AUTO_RATIO', width: SLIDE_W, height: slideHeight })
  pres.layout = 'AUTO_RATIO'
  pres.author = author ?? 'ai-slide-deck-generator'
  if (title) pres.title = title

  for (const image of images) {
    const { width, height } = getPngSizeFromBuffer(image.buffer)
    const thisRatio = width / height
    if (Math.abs(thisRatio - ratio) > RATIO_MISMATCH_WARN_THRESHOLD) {
      console.warn(
        `警告: ${image.filename} の比率(${thisRatio.toFixed(3)})が1枚目と異なります。歪みが出る可能性があります。`
      )
    }
    const slide = pres.addSlide()
    slide.addImage({
      data: `data:image/png;base64,${image.buffer.toString('base64')}`,
      x: 0,
      y: 0,
      w: SLIDE_W,
      h: slideHeight,
    })
  }

  const buffer = (await pres.write({ outputType: 'nodebuffer' })) as Buffer
  return buffer
}
