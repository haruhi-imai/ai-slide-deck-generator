import Link from 'next/link'
import { TEMPLATES } from '@/lib/templates'
import { TriangleMascot } from '@/components/TriangleMascot'

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-8 px-6 py-12">
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-sm font-semibold text-indigo-600">ai-slide-deck-generator</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
            資料を、1枚完結型イラストスライドのPPTXに
          </h1>
          <p className="mt-4 text-zinc-600">
            会社紹介、採用、営業提案、サービス紹介など社外向けの用途に合わせたデザインで、
            資料からスライド生成プロンプトを自動作成し、PPTXとしてダウンロードできます。
          </p>

          <Link
            href="/new"
            className="mt-8 inline-flex rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            スライドを作成する →
          </Link>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-orange-100 bg-orange-50 p-6">
          <div className="absolute right-4 top-4 rounded-full bg-white px-3 py-1 text-xs font-semibold text-orange-600">
            slide buddy
          </div>
          <div className="flex min-h-64 items-center justify-center">
            <TriangleMascot size="lg" expression="wink" pose="wave" />
          </div>
          <div className="rounded-xl bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-zinc-900">資料の要点を見やすいスライドに整えます</p>
            <p className="mt-1 text-xs leading-5 text-zinc-500">
              用途を選ぶだけで、色・図解方針・見せ方を切り替えてPPTX化します。
            </p>
          </div>
        </div>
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

      <p className="text-xs text-zinc-400">
        APIキー未設定時はプレースホルダー画像で確認できます。web/.env.localでOpenAI接続を有効にすると、
        gpt-image-2で実画像を生成できます。
      </p>
    </div>
  )
}
