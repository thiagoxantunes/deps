'use client'

import { useState } from 'react'
import { linkWhatsApp } from '@/lib/landing'
import IconeWhatsApp from './IconeWhatsApp'

const campo =
  'w-full rounded-xl border-2 border-[#0d0d0d] bg-white px-4 py-3 text-sm text-[#0d0d0d] placeholder:text-zinc-400 outline-none transition focus:shadow-[3px_3px_0_#ff5a00] focus:-translate-x-px focus:-translate-y-px'

export default function FormOrcamento({ numero, servicos }: { numero: string; servicos: string[] }) {
  const [nome, setNome] = useState('')
  const [placa, setPlaca] = useState('')
  const [servico, setServico] = useState('')
  const [mensagem, setMensagem] = useState('')

  const enviar = (e: React.FormEvent) => {
    e.preventDefault()
    const texto = [
      `Olá! Meu nome é *${nome.trim()}*.`,
      '',
      `📋 *Serviço:* ${servico}`,
      placa ? `🚗 *Placa:* ${placa}` : null,
      mensagem.trim() ? `💬 *Mensagem:* ${mensagem.trim()}` : null,
      '',
      'Vim pelo site e gostaria de um orçamento!',
    ].filter(l => l !== null).join('\n')
    window.open(linkWhatsApp(numero, texto), '_blank', 'noopener')
  }

  return (
    <form onSubmit={enviar} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#0d0d0d]/70">Seu nome</span>
          <input required value={nome} onChange={e => setNome(e.target.value)} placeholder="João Silva" className={campo} autoComplete="name" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#0d0d0d]/70">Placa (opcional)</span>
          <input
            value={placa}
            onChange={e => setPlaca(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7))}
            placeholder="ABC1D23"
            className={`${campo} font-mono tracking-widest uppercase`}
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#0d0d0d]/70">Serviço</span>
        <select required value={servico} onChange={e => setServico(e.target.value)} className={`${campo} appearance-none`}>
          <option value="" disabled>Escolha o serviço</option>
          {servicos.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#0d0d0d]/70">Conte o que precisa (opcional)</span>
        <textarea value={mensagem} onChange={e => setMensagem(e.target.value)} rows={3} placeholder="Ex.: comprei um carro e preciso transferir" className={`${campo} resize-none`} />
      </label>
      <button
        type="submit"
        className="lp-botao flex w-full items-center justify-center gap-2 rounded-xl bg-[#25d366] px-5 py-4 text-base font-extrabold text-[#0d0d0d]"
      >
        <IconeWhatsApp className="w-5 h-5" />
        Enviar pelo WhatsApp
      </button>
      <p className="text-center text-xs text-zinc-600">A mensagem abre pronta no seu WhatsApp. Você revisa antes de enviar.</p>
    </form>
  )
}
