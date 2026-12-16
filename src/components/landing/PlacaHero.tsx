'use client'

import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { linkWhatsApp } from '@/lib/landing'
import IconeWhatsApp from './IconeWhatsApp'

const ASSUNTOS = ['Transferência', 'Recurso de multa', 'Licenciamento', '2ª via do documento', 'Outro serviço']

/** Placa Mercosul onde a pessoa digita a placa e escolhe o assunto; abre o WhatsApp pronto */
export default function PlacaHero({ numero }: { numero: string }) {
  const [placa, setPlaca] = useState('')
  const [assunto, setAssunto] = useState(ASSUNTOS[0])

  const texto = [
    'Olá! Vim pelo site.',
    `📋 Preciso de: *${assunto}*`,
    placa.length >= 7 ? `🚗 Placa: *${placa}*` : null,
  ].filter(Boolean).join('\n')

  return (
    <div className="lp-caixa relative rounded-[1.75rem] bg-white p-5 sm:p-7">
      <p className="lp-placa-fonte text-sm font-bold uppercase tracking-[0.2em] text-[#ff5a00]">Comece por aqui</p>
      <p className="lp-display mt-1 pr-20 text-4xl leading-[1] sm:pr-24 sm:text-5xl">Qual a placa do seu veículo?</p>

      {/* Placa Mercosul */}
      <label className="mt-5 block overflow-hidden rounded-xl border-[3px] border-[#0d0d0d] bg-white shadow-[inset_0_0_0_3px_#fff,inset_0_0_0_5px_#0d0d0d]">
        <span className="flex items-center justify-between bg-[#0b3ea8] px-3 py-1.5 text-white">
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="relative h-3.5 w-5 overflow-hidden rounded-[2px] bg-[#009c3b]">
              <span className="absolute inset-0 m-auto h-2.5 w-2.5 rotate-45 bg-[#ffdf00]" />
              <span className="absolute inset-0 m-auto h-1.5 w-1.5 rounded-full bg-[#002776]" />
            </span>
            <span className="lp-placa-fonte text-[11px] font-bold">BR</span>
          </span>
          <span className="lp-placa-fonte text-sm font-bold tracking-[0.35em]">BRASIL</span>
          <span aria-hidden="true" className="w-8" />
        </span>
        <span className="relative block">
          <input
            value={placa}
            onChange={e => setPlaca(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7))}
            placeholder="ABC1D23"
            aria-label="Placa do veículo (opcional)"
            autoComplete="off"
            spellCheck={false}
            className="lp-placa-fonte block w-full bg-transparent py-2 text-center text-[3.4rem] font-bold leading-none tracking-[0.12em] text-[#0d0d0d] outline-none placeholder:text-[#0d0d0d]/15 sm:text-[4.2rem]"
          />
        </span>
      </label>
      <p className="mt-2 text-xs text-zinc-500">A placa é opcional. Ajuda a gente a já olhar o seu caso.</p>

      {/* Assunto */}
      <div className="mt-5 flex flex-wrap gap-2" role="radiogroup" aria-label="O que você precisa">
        {ASSUNTOS.map(a => {
          const ativo = a === assunto
          return (
            <button
              key={a}
              type="button"
              role="radio"
              aria-checked={ativo}
              onClick={() => setAssunto(a)}
              className={`rounded-full border-2 border-[#0d0d0d] px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                ativo ? 'bg-[#0d0d0d] text-[#f5f0e6]' : 'bg-transparent hover:bg-[#0d0d0d]/5'
              }`}
            >
              {a}
            </button>
          )
        })}
      </div>

      <a
        href={linkWhatsApp(numero, texto)}
        target="_blank"
        rel="noopener noreferrer"
        className="lp-botao group mt-6 flex items-center justify-center gap-2.5 rounded-2xl bg-[#25d366] px-4 py-4 text-base font-extrabold whitespace-nowrap text-[#0d0d0d]"
      >
        <IconeWhatsApp className="h-5 w-5" />
        Resolver pelo WhatsApp
        <ArrowRight className="hidden h-5 w-5 transition-transform group-hover:translate-x-1 min-[400px]:block" />
      </a>
    </div>
  )
}
