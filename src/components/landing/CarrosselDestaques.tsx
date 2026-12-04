'use client'

import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { CTA_SLIDES, linkWhatsApp } from '@/lib/landing'
import IconeWhatsApp from './IconeWhatsApp'

const DURACAO = 5500

export default function CarrosselDestaques({ numero }: { numero: string }) {
  const [idx, setIdx] = useState(0)
  const [pausado, setPausado] = useState(false)

  useEffect(() => {
    if (pausado) return
    const t = setTimeout(() => setIdx(i => (i + 1) % CTA_SLIDES.length), DURACAO)
    return () => clearTimeout(t)
  }, [idx, pausado])

  const s = CTA_SLIDES[idx]
  const href = linkWhatsApp(numero, `Olá! Vi no site: "${s.h}". Quero mais informações.`)

  return (
    <div
      className={`relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#ffb020] via-[#ff6b00] to-[#e03a00] p-8 sm:p-12 lg:p-16 text-black ${pausado ? 'lp-pausado' : ''}`}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      {/* Desenho de fundo: faixas de cone */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full border-[48px] border-white/15" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-6 bottom-[-9rem] h-72 w-72 rounded-full bg-black/10 blur-2xl" />

      <div className="relative min-h-[15rem] sm:min-h-[13rem] max-w-3xl" aria-live="polite">
        <div key={idx} className="lp-slide">
          <span className="inline-flex rounded-full bg-black/85 px-3.5 py-1.5 text-xs font-semibold text-white">
            {s.eye}
          </span>
          <h2 className="lp-display mt-5 text-3xl font-extrabold leading-[1.05] sm:text-5xl">
            {s.h}
          </h2>
          <p className="mt-4 max-w-xl text-base font-medium text-black/75 sm:text-lg">{s.sub}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-black px-6 py-3.5 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors"
            >
              <IconeWhatsApp className="w-4 h-4 text-[#25D366]" />
              {s.cta}
            </a>
            <a
              href="#contato"
              className="inline-flex items-center gap-2 rounded-full border border-black/25 px-6 py-3.5 text-sm font-semibold hover:bg-black/10 transition-colors"
            >
              Pedir orçamento
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="relative mt-10 flex gap-2" role="tablist" aria-label="Destaques">
        {CTA_SLIDES.map((sl, i) => (
          <button
            key={sl.h}
            type="button"
            role="tab"
            aria-selected={i === idx}
            aria-label={sl.eye}
            onClick={() => setIdx(i)}
            className="relative h-1.5 flex-1 max-w-16 overflow-hidden rounded-full bg-black/20"
          >
            {i < idx && <span className="absolute inset-0 bg-black/70" />}
            {i === idx && (
              <span
                key={idx}
                className="lp-progresso absolute inset-0 bg-black/80"
                style={{ ['--dur' as string]: `${DURACAO}ms` }}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
