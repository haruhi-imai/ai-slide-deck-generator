// Ported from ../../../scripts/build_pptx.js (getPngSize). Buffer-based instead of
// filesystem-based since images here come from an in-memory pipeline, not disk.
// Keep in sync with the CLI script's IHDR-parsing logic if either changes.

export interface PngSize {
  width: number
  height: number
}

export function getPngSizeFromBuffer(buf: Buffer): PngSize {
  const isPng =
    buf.readUInt32BE(0) === 0x89504e47 || buf.subarray(0, 8).toString('hex') === '89504e470d0a1a0a'
  if (!isPng) throw new Error('渡されたバッファはPNGではありません')
  const width = buf.readUInt32BE(16)
  const height = buf.readUInt32BE(20)
  return { width, height }
}
