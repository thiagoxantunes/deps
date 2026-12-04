'use client'

import { useState } from 'react'
import { linkWhatsApp } from '@/lib/landing'
import IconeWhatsApp from './IconeWhatsApp'

const campo =
  'w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-[#ff6b00] focus:bg-white/[0.06] focus:ring-4 focus:ring-[#ff6b00]/15'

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
          <span className="mb-1.5 block text-xs font-medium text-zinc-400">Seu nome</span>
          <input required value={nome} onChange={e => setNome(e.target.value)} placeholder="João Silva" className={campo} autoComplete="name" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-zinc-400">Placa (opcional)</span>
          <input
            value={placa}
            onChange={e => setPlaca(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7))}
            placeholder="ABC1D23"
            className={`${campo} font-mono tracking-widest uppercase`}
          />
        </label>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-zinc-400">Serviço</span>
        <select required value={servico} onChange={e => setServico(e.target.value)} className={`${campo} appearance-none`}>
          <option value="" disabled className="bg-zinc-900">Escolha o serviço</option>
          {servicos.map(s => (
            <option key={s} value={s} className="bg-zinc-900">{s}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-zinc-400">Conte o que precisa (opcional)</span>
        <textarea value={mensagem} onChange={e => setMensagem(e.target.value)} rows={3} placeholder="Ex.: comprei um carro e preciso transferir" className={`${campo} resize-none`} />
      </label>
      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-black transition hover:brightness-110 active:scale-[0.99]"
      >
        <IconeWhatsApp className="w-5 h-5" />
        Enviar pelo WhatsApp
      </button>
      <p className="text-center text-xs text-zinc-500">A mensagem abre pronta no seu WhatsApp. Você revisa antes de enviar.</p>
    </form>
  )
}
