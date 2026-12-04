'use client'

import { useEffect } from 'react'

/**
 * Faz os elementos com [data-revelar] aparecerem ao rolar a página.
 * Sem JavaScript tudo continua visível (a classe lp-js só entra aqui).
 */
export default function Revelar() {
  useEffect(() => {
    const html = document.documentElement
    html.classList.add('lp-js')
    const obs = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.setAttribute('data-visivel', '')
          obs.unobserve(e.target)
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    document.querySelectorAll('[data-revelar]').forEach(el => obs.observe(el))
    return () => {
      obs.disconnect()
      html.classList.remove('lp-js')
    }
  }, [])
  return null
}
