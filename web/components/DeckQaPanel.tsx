'use client'

import { runDeckQa } from '@/lib/qa/checks'
import type { GeneratedImage } from '@/lib/providers/image-generator/types'

interface Props {
  title: string
  images: GeneratedImage[]
}

export function DeckQaPanel({ title, images }: Props) {
  const items = runDeckQa({ title, images })
  const warningCount = items.filter((item) => item.status === 'warn').length

  return (
    <div className="rounded-lg border border-zinc-200 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-zinc-800">ダウンロード前チェック</p>
          <p className="mt-1 text-xs text-zinc-500">
            PPTX化前に、最低限の状態を確認します。
          </p>
        </div>
        <span
          className={
            warningCount === 0
              ? 'rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700'
              : 'rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700'
          }
        >
          {warningCount === 0 ? 'OK' : `要確認 ${warningCount}件`}
        </span>
      </div>

      <div className="mt-3 grid gap-2">
        {items.map((item) => (
          <div key={item.label} className="flex gap-2 text-xs">
            <span
              className={
                item.status === 'ok'
                  ? 'mt-0.5 h-2 w-2 rounded-full bg-emerald-500'
                  : 'mt-0.5 h-2 w-2 rounded-full bg-amber-500'
              }
            />
            <div>
              <span className="font-semibold text-zinc-700">{item.label}: </span>
              <span className="text-zinc-600">{item.message}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
