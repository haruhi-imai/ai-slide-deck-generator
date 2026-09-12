'use client'

import { useState } from 'react'
import { SOURCE_DRAFT_TEMPLATES } from '@/lib/source-draft-templates'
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

function hasAny(text: string, words: string[]) {
  return words.some((word) => text.includes(word))
}

function getInputQualityItems(sourceText: string) {
  const normalized = sourceText.replace(/\s+/g, '')
  const lines = sourceText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  return [
    {
      label: '目的',
      ok: hasAny(normalized, ['目的', 'ゴール', '狙い', 'ねらい', '提案資料', '説明資料', '作りたい']),
      hint: '資料の目的を書く',
    },
    {
      label: '対象者',
      ok: hasAny(normalized, ['対象', 'ターゲット', '向け', '経営者', '管理職', '社員', '顧客', '参加者']),
      hint: '誰に見せるかを書く',
    },
    {
      label: '要点',
      ok: lines.length >= 3 || hasAny(normalized, ['課題', '提案', '効果', '結論', '伝えたい', 'ポイント']),
      hint: '伝えたい内容を複数行で書く',
    },
  ]
}

function getDetectedSections(sourceText: string) {
  const normalized = sourceText.replace(/\s+/g, '')
  const sections = [
    { label: '目的', words: ['目的', 'ゴール', '狙い', 'ねらい'] },
    { label: '対象者', words: ['対象', 'ターゲット', '向け', '経営者', '管理職', '社員', '顧客'] },
    { label: '課題', words: ['課題', '問題', '悩み', '現状'] },
    { label: '提案', words: ['提案', '解決策', '施策', 'サービス'] },
    { label: '効果', words: ['効果', '成果', 'メリット', '削減', '改善'] },
  ]
    .filter((section) => hasAny(normalized, section.words))
    .map((section) => section.label)

  return sections.slice(0, 4)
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
  const [sourceFileName, setSourceFileName] = useState<string>()
  const qualityItems = getInputQualityItems(sourceText)
  const completedQualityCount = qualityItems.filter((item) => item.ok).length
  const detectedSections = getDetectedSections(sourceText)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onModeChange('paste')}
          className={`rounded-full px-4 py-1.5 text-sm border cursor-pointer ${
            mode === 'paste' ? 'border-zinc-950 bg-zinc-950 text-white' : 'border-zinc-200 text-zinc-600'
          }`}
        >
          テキストを貼り付け
        </button>
        <button
          type="button"
          onClick={() => onModeChange('pdf')}
          className={`rounded-full px-4 py-1.5 text-sm border cursor-pointer ${
            mode === 'pdf' ? 'border-zinc-950 bg-zinc-950 text-white' : 'border-zinc-200 text-zinc-600'
          }`}
        >
          PDFをアップロード
        </button>
      </div>

      {mode === 'paste' ? (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-zinc-900">下書きテンプレート</p>
              <p className="text-xs text-zinc-500">選ぶと入力欄に穴埋め用の雛形が入ります。</p>
            </div>
            <button
              type="button"
              onClick={() => onTextChange('')}
              disabled={loading || sourceText.length === 0}
              className="self-start rounded-full border border-zinc-300 px-3 py-1 text-xs text-zinc-500 disabled:opacity-40 sm:self-auto"
            >
              クリア
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {SOURCE_DRAFT_TEMPLATES.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => onTextChange(template.text)}
                disabled={loading}
                className="rounded-full border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-zinc-950 hover:text-zinc-950 disabled:opacity-40"
              >
                {template.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {mode === 'pdf' ? (
        <div className="flex flex-col gap-2">
          <input
            type="file"
            accept="application/pdf"
            disabled={loading}
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) {
                setSourceFileName(file.name)
                onUploadFile(file)
              }
            }}
            className="rounded-lg border border-dashed border-zinc-300 p-4 text-sm"
          />
          {sourceText && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-emerald-950">PDF読み込み結果</p>
                  <p className="mt-1 text-xs leading-5 text-emerald-800">
                    {sourceFileName ? `${sourceFileName} / ` : ''}
                    {sourceText.length.toLocaleString()}文字を本文欄に反映済みです。
                  </p>
                </div>
                <span className="self-start rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                  読み込み済み
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(detectedSections.length > 0 ? detectedSections : ['本文']).map((section) => (
                  <span key={section} className="rounded-full bg-white px-2.5 py-1 text-xs text-emerald-800 ring-1 ring-emerald-100">
                    {section}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <label className="text-sm font-semibold text-zinc-900" htmlFor="source-text">
              スライド化する内容
            </label>
            <span className="text-xs text-zinc-500">{sourceText.length.toLocaleString()}文字</span>
          </div>
          <textarea
            id="source-text"
            value={sourceText}
            onChange={(e) => onTextChange(e.target.value)}
            placeholder={
              mode === 'pdf'
                ? 'PDFをアップロードするとここにテキストが抽出されます（編集可能）'
                : '# 見出し\nのようなMarkdown、または箇条書きのアウトラインを貼り付けてください'
            }
            rows={12}
            className="w-full rounded-lg border border-zinc-200 p-3 text-sm font-mono leading-6"
          />
        </div>

        <aside className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-zinc-900">入力の十分さ</p>
            <span className="rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-semibold text-zinc-600">
              {completedQualityCount}/{qualityItems.length}
            </span>
          </div>
          <p className="mt-2 text-xs leading-5 text-zinc-500">不足していても進めます。書くほど構成が安定します。</p>
          <div className="mt-4 flex flex-col gap-2">
            {qualityItems.map((item) => (
              <div key={item.label} className="flex items-start gap-2 rounded-lg bg-zinc-50 p-2">
                <span
                  className={`mt-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    item.ok ? 'bg-emerald-100 text-emerald-700' : 'bg-zinc-200 text-zinc-500'
                  }`}
                >
                  {item.ok ? 'OK' : '任意'}
                </span>
                <div>
                  <p className="text-xs font-semibold text-zinc-800">{item.label}</p>
                  <p className="mt-0.5 text-xs leading-4 text-zinc-500">{item.ok ? '入力されています' : item.hint}</p>
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="button"
        onClick={onSubmit}
        disabled={loading || sourceText.trim().length === 0}
        className="self-start rounded-full bg-zinc-950 px-5 py-2 text-sm font-semibold text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
      >
        {loading ? '生成中…' : '次へ：プロンプトを生成'}
      </button>
    </div>
  )
}
