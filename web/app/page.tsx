import Link from 'next/link'
import { TEMPLATES } from '@/lib/templates'

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-8 px-6 py-16">
      <div>
        <p className="text-sm font-semibold text-indigo-600">ai-slide-deck-generator</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          資料を、1枚完結型イラストスライドのPPTXに
        </h1>
        <p className="mt-3 text-zinc-600">
          会社紹介、採用、営業提案、サービス紹介など社外向けの用途に合わせたデザインで、
          資料からスライド生成プロンプトを自動作成し、PPTXとしてダウンロードできます。
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {TEMPLATES.map((t) => (
          <div key={t.id} className="rounded-xl border border-zinc-200 p-4">
            <div className="mb-2 flex gap-1">
              {t.paletteHex.map((hex) => (
                <span key={hex} className="h-3 w-3 rounded-full" style={{ backgroundColor: hex }} />
              ))}
            </div>
            <p className="font-semibold">{t.label}</p>
            <p className="mt-1 text-xs text-zinc-500">{t.description}</p>
          </div>
        ))}
      </div>

      <Link
        href="/new"
        className="self-start rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        スライドを作成する →
      </Link>

      <p className="text-xs text-zinc-400">
        APIキー未設定時はプレースホルダー画像で確認できます。web/.env.localでOpenAI接続を有効にすると、
        gpt-image-2で実画像を生成できます。
      </p>
    </div>
  )
}
