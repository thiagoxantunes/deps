export function Cone({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 80" fill="none" className={className} aria-hidden="true">
      <polygon points="30,4 58,72 2,72" fill="#FF5A00" stroke="#0d0d0d" strokeWidth="3" strokeLinejoin="round" />
      <rect x="14" y="28" width="32" height="8" fill="white" rx="2" />
      <rect x="8" y="50" width="44" height="8" fill="white" rx="2" />
      <rect x="2" y="65" width="56" height="10" fill="#0d0d0d" rx="3" />
    </svg>
  )
}

export default function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <Cone className="h-9 w-7" />
      <span className="leading-none">
        <span className={`lp-display block text-[1.35rem] ${claro ? 'text-[#f5f0e6]' : 'text-[#0d0d0d]'}`}>
          Thiago <span className="text-[#ff5a00]">Antunes</span>
        </span>
        <span className={`lp-placa-fonte mt-0.5 block text-[10px] font-bold uppercase tracking-[0.22em] ${claro ? 'text-[#f5f0e6]/60' : 'text-[#0d0d0d]/60'}`}>
          Assessoria de Trânsito
        </span>
      </span>
    </span>
  )
}
