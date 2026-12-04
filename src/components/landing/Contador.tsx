'use client'

import { useEffect, useRef } from 'react'

/** Número que conta de 0 até o valor quando aparece na tela */
export default function Contador({ valor, sufixo = '+' }: { valor: number; sufixo?: string }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Já está na tela ao carregar: deixa o número final
    if (el.getBoundingClientRect().top < window.innerHeight) return

    el.textContent = '0'
    let raf = 0
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      obs.disconnect()
      const inicio = performance.now()
      const dur = 1600
      const passo = (t: number) => {
        const p = Math.min((t - inicio) / dur, 1)
        const suave = 1 - Math.pow(1 - p, 4)
        el.textContent = String(Math.round(valor * suave)) + (p === 1 ? sufixo : '')
        if (p < 1) raf = requestAnimationFrame(passo)
      }
      raf = requestAnimationFrame(passo)
    }, { threshold: 0.5 })
    obs.observe(el)
    return () => { obs.disconnect(); cancelAnimationFrame(raf) }
  }, [valor, sufixo])

  return <span ref={ref}>{valor}{sufixo}</span>
}
