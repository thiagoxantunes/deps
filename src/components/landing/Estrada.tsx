'use client'

import { useEffect, useRef } from 'react'

/**
 * Estrada do "como funciona": a faixa vai sendo pintada e o carro anda
 * conforme a pessoa rola a página (a posição vai na variável CSS --p).
 */
export default function Estrada() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.setProperty('--p', '1')
      return
    }
    let raf = 0
    const atualizar = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const alto = window.innerHeight
      // 0 quando a estrada entra por baixo, 1 quando chega a ~30% do topo
      const p = Math.min(Math.max((alto - r.top) / (alto * 0.75), 0), 1)
      el.style.setProperty('--p', p.toFixed(3))
    }
    const aoRolar = () => { if (!raf) raf = requestAnimationFrame(atualizar) }
    atualizar()
    window.addEventListener('scroll', aoRolar, { passive: true })
    window.addEventListener('resize', aoRolar)
    return () => {
      window.removeEventListener('scroll', aoRolar)
      window.removeEventListener('resize', aoRolar)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div ref={ref} aria-hidden="true" className="relative h-24 overflow-hidden rounded-2xl border-[3px] border-[#0d0d0d] bg-[#2a2a2a] sm:h-28">
      {/* acostamentos */}
      <div className="absolute inset-x-0 top-2 h-1 bg-[#f5f0e6]/70" />
      <div className="absolute inset-x-0 bottom-2 h-1 bg-[#f5f0e6]/70" />
      {/* faixa central sendo pintada */}
      <div className="lp-estrada-faixa absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2" />
      {/* carro */}
      <div className="lp-estrada-carro absolute top-1/2 w-20 -translate-y-[60%]">
        <svg viewBox="0 0 80 40" className="w-20 drop-shadow-[3px_3px_0_rgba(0,0,0,.5)]">
          <rect x="4" y="14" width="72" height="18" rx="6" fill="#ff5a00" stroke="#0d0d0d" strokeWidth="2.5" />
          <path d="M18 14 L28 4 H52 L62 14 Z" fill="#ff5a00" stroke="#0d0d0d" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M30 7 H40 V14 H24 Z M44 7 H51 L57 14 H44 Z" fill="#cfe7ff" />
          <circle cx="20" cy="32" r="6.5" fill="#0d0d0d" />
          <circle cx="60" cy="32" r="6.5" fill="#0d0d0d" />
          <circle cx="20" cy="32" r="2.5" fill="#f5f0e6" />
          <circle cx="60" cy="32" r="2.5" fill="#f5f0e6" />
          <rect x="72" y="18" width="5" height="4" rx="1" fill="#ffdf00" />
        </svg>
      </div>
      {/* chegada */}
      <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col items-center">
        <span className="lp-display rounded-md border-2 border-[#0d0d0d] bg-[#25d366] px-2 py-1 text-lg text-[#0d0d0d]">Resolvido</span>
      </div>
    </div>
  )
}
