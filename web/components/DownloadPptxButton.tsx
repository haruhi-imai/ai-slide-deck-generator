'use client'

import { TriangleMascot } from '@/components/TriangleMascot'

interface Props {
  title: string
  author: string
  loading: boolean
  error?: string
  blockedReason?: string
  onTitleChange: (title: string) => void
  onAuthorChange: (author: string) => void
  onDownload: () => void
}

export function DownloadPptxButton({
  title,
  author,
  loading,
  error,
  blockedReason,
  onTitleChange,
  onAuthorChange,
  onDownload,
}: Props) {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4">
      <div className="flex items-center gap-3">
        <TriangleMascot size="sm" expression="proud" pose="wave" />
        <div>
          <p className="text-sm font-semibold text-zinc-800">PPTXの情報を確認</p>
          <p className="text-xs text-zinc-500">タイトルと作成者を整えてからダウンロードします。</p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-zinc-600">タイトル</span>
          <input
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="rounded border border-zinc-200 p-2"
            placeholder="プレゼンタイトル"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="text-zinc-600">作成者</span>
          <input
            value={author}
            onChange={(e) => onAuthorChange(e.target.value)}
            className="rounded border border-zinc-200 p-2"
            placeholder="ai-slide-deck-generator"
          />
        </label>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {blockedReason && <p className="text-sm text-amber-700">{blockedReason}</p>}

      <button
        type="button"
        onClick={onDownload}
        disabled={loading || Boolean(blockedReason)}
        className="self-start rounded-full bg-zinc-950 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        {loading ? '組版中…' : 'PPTXをダウンロード'}
      </button>
    </div>
  )
}
