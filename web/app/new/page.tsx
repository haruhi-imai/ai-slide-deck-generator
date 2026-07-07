'use client'

import { useReducer } from 'react'
import { WizardStepper } from '@/components/WizardStepper'
import { TemplatePicker } from '@/components/TemplatePicker'
import { SourceInput } from '@/components/SourceInput'
import { PromptReviewList } from '@/components/PromptReviewList'
import { GenerateImagesPanel } from '@/components/GenerateImagesPanel'
import { DownloadPptxButton } from '@/components/DownloadPptxButton'
import { DeckQaPanel } from '@/components/DeckQaPanel'
import { MascotNote, TriangleMascot } from '@/components/TriangleMascot'
import { initialWizardState, wizardReducer, type WizardStep } from '@/types/wizard'

const stepMascot = {
  1: {
    expression: 'happy',
    pose: 'wave',
    text: 'まずは資料の目的に近いデザインを選びます。ここで全体の色と見せ方が決まります。',
  },
  2: {
    expression: 'focused',
    pose: 'point',
    text: '元資料はそのまま貼って大丈夫です。長い文章でも、あとでスライド向けに分解します。',
  },
  3: {
    expression: 'wink',
    pose: 'peek',
    text: 'ここでプロンプトを直すと、画像の雰囲気や図解の精度が上がります。',
  },
  4: {
    expression: 'worried',
    pose: 'point',
    text: '画像の欠け、読みにくい文字、placeholder状態を確認してからPPTX化します。',
  },
  5: {
    expression: 'proud',
    pose: 'wave',
    text: 'PPTXができました。必要なら画像確認に戻って再生成できます。',
  },
} as const

async function readJsonOrThrow(res: Response) {
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(body?.error ?? `リクエストに失敗しました (${res.status})`)
  return body
}

export default function NewDeckPage() {
  const [state, dispatch] = useReducer(wizardReducer, initialWizardState)

  async function handleUploadFile(file: File) {
    dispatch({ type: 'SET_LOADING', loading: true })
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/source/parse-pdf', { method: 'POST', body: formData })
      const body = await readJsonOrThrow(res)
      dispatch({ type: 'SET_SOURCE_TEXT', text: body.text })
      dispatch({ type: 'SET_LOADING', loading: false })
    } catch (e) {
      dispatch({ type: 'SET_ERROR', error: e instanceof Error ? e.message : 'PDFの解析に失敗しました' })
    }
  }

  async function handleGeneratePrompts() {
    if (!state.templateId) return
    dispatch({ type: 'SET_LOADING', loading: true })
    try {
      const res = await fetch('/api/prompts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateId: state.templateId, sourceText: state.sourceText }),
      })
      const body = await readJsonOrThrow(res)
      dispatch({ type: 'SET_PROMPTS', prompts: body.slides })
      if (!state.title.trim() && body.slides?.[0]?.raw?.heading) {
        dispatch({ type: 'SET_TITLE', title: body.slides[0].raw.heading })
      }
    } catch (e) {
      dispatch({ type: 'SET_ERROR', error: e instanceof Error ? e.message : 'プロンプト生成に失敗しました' })
    }
  }

  async function handleGenerateImages() {
    if (!state.templateId) return
    dispatch({ type: 'SET_LOADING', loading: true })
    try {
      const res = await fetch('/api/images/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: state.templateId,
          prompts: state.prompts.map((p) => ({ filename: p.filename, prompt: p.prompt })),
        }),
      })
      const body = await readJsonOrThrow(res)
      dispatch({ type: 'SET_IMAGES', images: body.images })
    } catch (e) {
      dispatch({ type: 'SET_ERROR', error: e instanceof Error ? e.message : '画像生成に失敗しました' })
    }
  }

  async function handleDownloadPptx() {
    dispatch({ type: 'SET_LOADING', loading: true })
    try {
      const res = await fetch('/api/pptx/build', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: state.title,
          author: state.author,
          images: state.images.map((img) => ({ filename: img.filename, base64: img.base64 })),
        }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => null)
        throw new Error(body?.error ?? `PPTX生成に失敗しました (${res.status})`)
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${state.title || 'deck'}.pptx`
      a.click()
      URL.revokeObjectURL(url)
      dispatch({ type: 'SET_LOADING', loading: false })
      dispatch({ type: 'GO_TO_STEP', step: 5 })
    } catch (e) {
      dispatch({ type: 'SET_ERROR', error: e instanceof Error ? e.message : 'PPTX生成に失敗しました' })
    }
  }

  function goBack(step: WizardStep) {
    dispatch({ type: 'GO_TO_STEP', step })
  }

  const mascot = stepMascot[state.step]

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-10">
      <div className="flex items-center gap-4 rounded-2xl border border-orange-100 bg-orange-50 px-5 py-4">
        <TriangleMascot size="sm" expression={mascot.expression} pose={mascot.pose} />
        <div>
          <h1 className="text-2xl font-bold">スライド生成ウィザード</h1>
          <p className="mt-1 text-sm text-zinc-600">
            用途を選び、資料を入力すると、1枚完結型イラストスライドのPPTXを生成します。
          </p>
        </div>
      </div>

      <WizardStepper current={state.step} />

      {state.step === 1 && (
        <section className="flex flex-col gap-4">
          <h2 className="font-semibold">1. 用途に合わせたデザインを選ぶ</h2>
          <MascotNote expression="happy" pose="wave">{stepMascot[1].text}</MascotNote>
          <TemplatePicker selectedId={state.templateId} onSelect={(id) => dispatch({ type: 'SELECT_TEMPLATE', templateId: id })} />
        </section>
      )}

      {state.step === 2 && (
        <section className="flex flex-col gap-4">
          <button type="button" onClick={() => goBack(1)} className="self-start text-sm text-zinc-500 hover:underline">
            ← 用途選択に戻る
          </button>
          <h2 className="font-semibold">2. 資料を入力する</h2>
          <MascotNote expression="focused" pose="point">{stepMascot[2].text}</MascotNote>
          <SourceInput
            mode={state.sourceMode}
            sourceText={state.sourceText}
            loading={state.loading}
            error={state.error}
            onModeChange={(mode) => dispatch({ type: 'SET_SOURCE_MODE', mode })}
            onTextChange={(text) => dispatch({ type: 'SET_SOURCE_TEXT', text })}
            onUploadFile={handleUploadFile}
            onSubmit={handleGeneratePrompts}
          />
        </section>
      )}

      {state.step === 3 && (
        <section className="flex flex-col gap-4">
          <button type="button" onClick={() => goBack(2)} className="self-start text-sm text-zinc-500 hover:underline">
            ← 資料入力に戻る
          </button>
          <h2 className="font-semibold">3. 生成されたプロンプトを確認・編集する</h2>
          <MascotNote expression="wink" pose="peek">{stepMascot[3].text}</MascotNote>
          <PromptReviewList
            prompts={state.prompts}
            loading={state.loading}
            error={state.error}
            onChangePrompt={(index, prompt) => dispatch({ type: 'UPDATE_PROMPT', index, prompt })}
            onGenerateImages={handleGenerateImages}
          />
        </section>
      )}

      {state.step === 4 && (
        <section className="flex flex-col gap-4">
          <button type="button" onClick={() => goBack(3)} className="self-start text-sm text-zinc-500 hover:underline">
            ← プロンプト確認に戻る
          </button>
          <h2 className="font-semibold">4. 画像を確認してPPTXを作成する</h2>
          <MascotNote expression="worried" pose="point">{stepMascot[4].text}</MascotNote>
          <GenerateImagesPanel images={state.images} />
          <DeckQaPanel title={state.title} images={state.images} />
          <DownloadPptxButton
            title={state.title}
            author={state.author}
            loading={state.loading}
            error={state.error}
            onTitleChange={(title) => dispatch({ type: 'SET_TITLE', title })}
            onAuthorChange={(author) => dispatch({ type: 'SET_AUTHOR', author })}
            onDownload={handleDownloadPptx}
          />
        </section>
      )}

      {state.step === 5 && (
        <section className="flex flex-col gap-4">
          <h2 className="font-semibold">5. 完了</h2>
          <MascotNote expression="proud" pose="wave">{stepMascot[5].text}</MascotNote>
          <p className="text-sm text-zinc-600">
            PPTXのダウンロードが始まりました。プレースホルダー画像で作成した場合は、
            web/.env.localでOpenAI接続を有効にするとgpt-image-2画像で再生成できます。
          </p>
          <button
            type="button"
            onClick={() => goBack(4)}
            className="self-start rounded-full border border-zinc-300 px-5 py-2 text-sm text-zinc-700 hover:bg-zinc-50"
          >
            ← 画像確認に戻る
          </button>
        </section>
      )}
    </div>
  )
}
