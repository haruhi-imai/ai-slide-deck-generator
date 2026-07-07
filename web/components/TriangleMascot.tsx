import type { ReactNode } from 'react'

interface TriangleMascotProps {
  size?: 'sm' | 'md' | 'lg'
  expression?: 'happy' | 'wink' | 'focused' | 'worried' | 'proud'
  pose?: 'wave' | 'point' | 'peek'
  className?: string
}

const sizes = {
  sm: {
    body: 'h-12 w-14',
    eye: 'h-1.5 w-1.5',
    mouth: 'h-3 w-5',
  },
  md: {
    body: 'h-20 w-24',
    eye: 'h-2 w-2',
    mouth: 'h-4 w-7',
  },
  lg: {
    body: 'h-32 w-40',
    eye: 'h-3 w-3',
    mouth: 'h-6 w-10',
  },
}

function Eyes({ expression, eyeClass }: { expression: NonNullable<TriangleMascotProps['expression']>; eyeClass: string }) {
  if (expression === 'wink') {
    return (
      <>
        <span className={`${eyeClass} rounded-full bg-white`} />
        <span className="h-0.5 w-3 rounded-full bg-white" />
      </>
    )
  }

  if (expression === 'focused') {
    return (
      <>
        <span className="h-1 w-3 rotate-[-12deg] rounded-full bg-white" />
        <span className="h-1 w-3 rotate-[12deg] rounded-full bg-white" />
      </>
    )
  }

  if (expression === 'worried') {
    return (
      <>
        <span className="h-1.5 w-2 rotate-[10deg] rounded-full bg-white" />
        <span className="h-1.5 w-2 rotate-[-10deg] rounded-full bg-white" />
      </>
    )
  }

  return (
    <>
      <span className={`${eyeClass} rounded-full bg-white`} />
      <span className={`${eyeClass} rounded-full bg-white`} />
    </>
  )
}

function Mouth({ expression, mouthClass }: { expression: NonNullable<TriangleMascotProps['expression']>; mouthClass: string }) {
  if (expression === 'focused') {
    return <span className="absolute left-1/2 top-[70%] h-0.5 w-6 -translate-x-1/2 rounded-full bg-white" />
  }

  if (expression === 'worried') {
    return <span className="absolute left-1/2 top-[72%] h-2 w-4 -translate-x-1/2 rounded-t-full border-t-2 border-white" />
  }

  if (expression === 'proud') {
    return <span className="absolute left-1/2 top-[68%] h-2 w-7 -translate-x-1/2 rounded-full bg-white/90" />
  }

  return <span className={`absolute left-1/2 top-[68%] ${mouthClass} -translate-x-1/2 rounded-b-full border-b-2 border-white`} />
}

export function TriangleMascot({
  size = 'md',
  expression = 'happy',
  pose = 'wave',
  className = '',
}: TriangleMascotProps) {
  const scale = sizes[size]
  const isPeek = pose === 'peek'

  return (
    <div className={`relative inline-flex items-center justify-center ${isPeek ? 'overflow-hidden pt-4' : ''} ${className}`} aria-hidden="true">
      <span
        className={`absolute -left-4 top-1/2 h-2 w-8 -translate-y-1/2 rounded-full bg-orange-500 ${
          pose === 'point' ? 'rotate-[18deg]' : 'rotate-[-18deg]'
        }`}
      />
      <span
        className={`absolute -right-4 top-[42%] h-2 w-8 rounded-full bg-orange-500 ${
          pose === 'wave' ? 'rotate-[24deg]' : 'rotate-[-8deg]'
        }`}
      />
      <span className="absolute -top-2 right-2 h-6 w-2 rotate-[34deg] rounded-full bg-zinc-800" />
      <span className="absolute -top-4 right-0 h-2 w-7 rotate-[34deg] rounded-sm bg-amber-300" />

      <div
        className={`relative ${scale.body} bg-orange-500 shadow-[0_10px_0_rgba(234,88,12,0.18)] ${isPeek ? 'translate-y-5' : ''}`}
        style={{ clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)' }}
      >
        <div className="absolute left-1/2 top-[56%] flex -translate-x-1/2 -translate-y-1/2 gap-3">
          <Eyes expression={expression} eyeClass={scale.eye} />
        </div>
        <Mouth expression={expression} mouthClass={scale.mouth} />
      </div>

      <span className="absolute bottom-[-10px] left-[28%] h-4 w-2 rounded-full bg-orange-500" />
      <span className="absolute bottom-[-10px] right-[28%] h-4 w-2 rounded-full bg-orange-500" />
    </div>
  )
}

export function MascotNote({
  children,
  expression = 'happy',
  pose = 'wave',
  className = '',
}: {
  children: ReactNode
  expression?: TriangleMascotProps['expression']
  pose?: TriangleMascotProps['pose']
  className?: string
}) {
  return (
    <div className={`flex items-center gap-3 rounded-2xl border border-orange-100 bg-orange-50 p-3 ${className}`}>
      <TriangleMascot size="sm" expression={expression} pose={pose} />
      <p className="text-sm leading-6 text-zinc-700">{children}</p>
    </div>
  )
}
