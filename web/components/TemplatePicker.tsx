'use client'

import { TEMPLATES } from '@/lib/templates'
import { TriangleMascot } from '@/components/TriangleMascot'

interface Props {
  selectedId?: string
  onSelect: (templateId: string) => void
}

export function TemplatePicker({ selectedId, onSelect }: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {TEMPLATES.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onSelect(t.id)}
          className={`relative text-left rounded-xl border p-5 transition hover:shadow-md cursor-pointer ${
            selectedId === t.id ? 'border-indigo-600 ring-2 ring-indigo-200' : 'border-zinc-200'
          }`}
        >
          {selectedId === t.id && (
            <TriangleMascot size="sm" expression="wink" pose="peek" className="absolute -right-1 -top-5" />
          )}
          <div className="mb-3 flex gap-1">
            {t.paletteHex.map((hex) => (
              <span
                key={hex}
                className="h-4 w-4 rounded-full border border-black/10"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
          <h3 className="text-lg font-bold">{t.label}</h3>
          <p className="mt-1 text-sm text-zinc-600">{t.description}</p>
          <p className="mt-2 text-xs text-zinc-400">例: {t.sampleUseCase}</p>
        </button>
      ))}
    </div>
  )
}
