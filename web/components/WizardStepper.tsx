import type { WizardStep } from '@/types/wizard'

const STEPS: { step: WizardStep; label: string }[] = [
  { step: 1, label: '用途を選ぶ' },
  { step: 2, label: '資料を入力' },
  { step: 3, label: 'プロンプト確認' },
  { step: 4, label: '画像生成' },
  { step: 5, label: 'ダウンロード' },
]

export function WizardStepper({ current }: { current: WizardStep }) {
  return (
    <ol className="flex flex-wrap gap-2 text-sm">
      {STEPS.map(({ step, label }) => {
        const isCurrent = step === current
        const isDone = step < current
        return (
          <li
            key={step}
            className={`flex items-center gap-2 rounded-full px-3 py-1 border ${
              isCurrent
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-semibold'
                : isDone
                  ? 'border-zinc-300 text-zinc-400 line-through'
                  : 'border-zinc-200 text-zinc-500'
            }`}
          >
            <span>{step}</span>
            <span>{label}</span>
          </li>
        )
      })}
    </ol>
  )
}
