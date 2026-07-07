import Link from 'next/link'
import { TEMPLATES } from '@/lib/templates'
import { MascotPeek } from '@/components/TriangleMascot'

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-10 px-6 py-10">
      <header className="flex items-center justify-between border-b border-zinc-200 pb-5">
        <p className="text-sm font-bold tracking-tight text-zinc-950">ai-slide-deck-generator</p>
        <Link
          href="/new"
          className="rounded-full border border-zinc-950 px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-950 hover:text-white"
        >
          作成する
        </Link>
      </header>

      <section className="relative py-10 sm:py-16">
        <MascotPeek expression="focused" pose="draw" className="right-1 top-6 hidden sm:block" />
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">External slide workflow</p>
        <h1 className="max-w-5xl text-4xl font-bold leading-tight tracking-tight text-zinc-950 sm:text-6xl">
          資料を、伝わるPPTXへ。
        </h1>
        <p className="mt-6 max-w-3xl text-base leading-8 text-zinc-600">
          会社紹介、採用、営業提案、サービス紹介など社外向けの用途に合わせたデザインで、
          資料からスライド生成プロンプトを作成し、PPTXとしてダウンロードできます。
        </p>

        <Link
          href="/new"
          className="mt-10 inline-flex rounded-full bg-zinc-950 px-6 py-3 text-sm font-semibold text-white hover:bg-zinc-800"
        >
          スライドを作成する →
        </Link>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {TEMPLATES.map((t) => (
          <div key={t.id} className="relative min-h-36 rounded-lg border border-zinc-200 bg-white p-5">
            {t.id === 'recruiting-pitch' && <MascotPeek expression="happy" pose="study" className="-right-1 -top-4" />}
            {t.id === 'service-intro' && <MascotPeek expression="focused" pose="work" className="-right-1 -top-4" />}
            {t.id === 'case-study' && <MascotPeek expression="proud" pose="check" className="-right-1 -top-4" />}
            <div className="mb-2 flex gap-1">
              {t.paletteHex.map((hex) => (
                <span key={hex} className="h-3 w-3 rounded-full" style={{ backgroundColor: hex }} />
              ))}
            </div>
            <p className="font-semibold text-zinc-950">{t.label}</p>
            <p className="mt-2 text-xs leading-5 text-zinc-500">{t.description}</p>
          </div>
        ))}
      </section>

      <p className="text-xs text-zinc-400">
        APIキー未設定時はプレースホルダー画像で確認できます。web/.env.localでOpenAI接続を有効にすると、
        gpt-image-2で実画像を生成できます。
      </p>
    </main>
  )
}
