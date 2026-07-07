interface TriangleMascotProps {
  size?: 'sm' | 'md' | 'lg'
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

export function TriangleMascot({ size = 'md', className = '' }: TriangleMascotProps) {
  const scale = sizes[size]

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} aria-hidden="true">
      <span className="absolute -left-4 top-1/2 h-2 w-8 -translate-y-1/2 rotate-[-18deg] rounded-full bg-orange-500" />
      <span className="absolute -right-4 top-[42%] h-2 w-8 rotate-[24deg] rounded-full bg-orange-500" />
      <span className="absolute -top-2 right-2 h-6 w-2 rotate-[34deg] rounded-full bg-zinc-800" />
      <span className="absolute -top-4 right-0 h-2 w-7 rotate-[34deg] rounded-sm bg-amber-300" />

      <div
        className={`relative ${scale.body} bg-orange-500 shadow-[0_10px_0_rgba(234,88,12,0.18)]`}
        style={{ clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)' }}
      >
        <div className="absolute left-1/2 top-[56%] flex -translate-x-1/2 -translate-y-1/2 gap-3">
          <span className={`${scale.eye} rounded-full bg-white`} />
          <span className={`${scale.eye} rounded-full bg-white`} />
        </div>
        <span
          className={`absolute left-1/2 top-[68%] ${scale.mouth} -translate-x-1/2 rounded-b-full border-b-2 border-white`}
        />
      </div>

      <span className="absolute bottom-[-10px] left-[28%] h-4 w-2 rounded-full bg-orange-500" />
      <span className="absolute bottom-[-10px] right-[28%] h-4 w-2 rounded-full bg-orange-500" />
    </div>
  )
}
