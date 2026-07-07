'use client'

import type { GeneratedSlidePrompt } from '@/lib/providers/prompt-writer/types'

interface Props {
  prompts: GeneratedSlidePrompt[]
  loading: boolean
  error?: string
  onChangePrompt: (index: number, prompt: string) => void
  onGenerateImages: () => void
}

export function PromptReviewList({ prompts, loading, error, onChangePrompt, onGenerateImages }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-zinc-600">
        自動生成された{prompts.length}枚分のプロンプトです。ルールベースの機械的な分割なので、
        必要に応じて内容を編集してから画像生成に進んでください。
      </p>

      <div className="flex flex-col gap-3 max-h-[28rem] overflow-y-auto pr-1">
        {prompts.map((slide, i) => (
          <div key={slide.filename} className="rounded-lg border border-zinc-200 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-xs text-zinc-500">{slide.filename}</span>
              {slide.raw.isSectionDivider && (
                <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700">
                  セクション扉
                </span>
              )}
            </div>
            <textarea
              value={slide.prompt}
              onChange={(e) => onChangePrompt(i, e.target.value)}
              rows={4}
              className="w-full rounded border border-zinc-200 p-2 text-xs font-mono"
            />
          </div>
        ))}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="button"
        onClick={onGenerateImages}
        disabled={loading || prompts.length === 0}
        className="self-start rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        {loading ? '生成中…' : '次へ：画像を生成'}
      </button>
    </div>
  )
}
