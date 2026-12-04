export function Cone({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 80" fill="none" className={className} aria-hidden="true">
      <polygon points="30,4 58,72 2,72" fill="#FF6B00" />
      <rect x="14" y="28" width="32" height="8" fill="white" rx="2" />
      <rect x="8" y="50" width="44" height="8" fill="white" rx="2" />
      <rect x="2" y="65" width="56" height="10" fill="#C24A00" rx="3" />
    </svg>
  )
}

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <Cone className="w-7 h-9" />
      <span className="leading-none">
        <span className="lp-display block text-[15px] font-extrabold text-white">
          Thiago <span className="text-[#ff6b00]">Antunes</span>
        </span>
        <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-zinc-400 mt-1">
          Assessoria de Trânsito
        </span>
      </span>
    </span>
  )
}
