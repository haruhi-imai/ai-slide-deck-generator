'use client'

import { SOURCE_EXAMPLES } from '@/lib/source-examples'
import type { SourceMode } from '@/types/wizard'

interface Props {
  mode: SourceMode
  sourceText: string
  loading: boolean
  error?: string
  onModeChange: (mode: SourceMode) => void
  onTextChange: (text: string) => void
  onUploadFile: (file: File) => void
  onSubmit: () => void
}

export function SourceInput({
  mode,
  sourceText,
  loading,
  error,
  onModeChange,
  onTextChange,
  onUploadFile,
  onSubmit,
}: Props) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onModeChange('paste')}
          className={`rounded-full px-4 py-1.5 text-sm border cursor-pointer ${
            mode === 'paste' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-zinc-200 text-zinc-600'
          }`}
        >
          テキストを貼り付け
        </button>
        <button
          type="button"
          onClick={() => onModeChange('pdf')}
          className={`rounded-full px-4 py-1.5 text-sm border cursor-pointer ${
            mode === 'pdf' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-zinc-200 text-zinc-600'
          }`}
        >
          PDFをアップロード
        </button>
      </div>

      <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
        <p className="text-sm font-semibold text-zinc-800">入力テンプレート</p>
        <p className="mt-1 text-xs text-zinc-500">
          何を書けばよいか迷う場合は、近い用途を選んでから中身を書き換えてください。
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {SOURCE_EXAMPLES.map((example) => (
            <button
              key={example.id}
              type="button"
              onClick={() => onTextChange(example.text)}
              disabled={loading}
              className="rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-indigo-400 hover:text-indigo-700 disabled:opacity-40"
              title={example.description}
            >
              {example.label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'pdf' ? (
        <div className="flex flex-col gap-2">
          <input
            type="file"
            accept="application/pdf"
            disabled={loading}
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onUploadFile(file)
            }}
            className="rounded-lg border border-dashed border-zinc-300 p-4 text-sm"
          />
          {sourceText && (
            <p className="text-xs text-zinc-500">
              抽出済みテキスト: {sourceText.length}文字（下のテキストエリアで編集できます）
            </p>
          )}
        </div>
      ) : null}

      <textarea
        value={sourceText}
        onChange={(e) => onTextChange(e.target.value)}
        placeholder={
          mode === 'pdf'
            ? 'PDFをアップロードするとここにテキストが抽出されます（編集可能）'
            : '# 見出し\nのようなMarkdown、または箇条書きのアウトラインを貼り付けてください'
        }
        rows={12}
        className="w-full rounded-lg border border-zinc-200 p-3 text-sm font-mono"
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="button"
        onClick={onSubmit}
        disabled={loading || sourceText.trim().length === 0}
        className="self-start rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        {loading ? '生成中…' : '次へ：プロンプトを生成'}
      </button>
    </div>
  )
}
