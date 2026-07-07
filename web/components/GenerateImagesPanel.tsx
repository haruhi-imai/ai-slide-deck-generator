'use client'

import type { GeneratedImage } from '@/lib/providers/image-generator/types'

export function GenerateImagesPanel({ images }: { images: GeneratedImage[] }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
        現在はプレースホルダー画像です。実際の画像生成AI（gpt-image-1等）はまだ接続されていません。
        本番では、この画面に表示されるのが実際に描画されたスライド画像になります。
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((img) => (
          <div key={img.filename} className="overflow-hidden rounded-lg border border-zinc-200">
            {/* eslint-disable-next-line @next/next/no-img-element -- base64データURIのためnext/imageの最適化対象外 */}
            <img
              src={`data:${img.mimeType};base64,${img.base64}`}
              alt={img.filename}
              className="aspect-[3/2] w-full object-cover"
            />
            <p className="truncate p-1 text-center font-mono text-[10px] text-zinc-500">{img.filename}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
