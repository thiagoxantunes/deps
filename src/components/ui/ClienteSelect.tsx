'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Loader2, Search, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { filtroBusca, CAMPOS_CLIENTE } from '@/lib/supabase/busca'
import { formatPhone, cn } from '@/utils/cn'

interface ClienteOpcao { id: string; nome: string; telefone?: string | null; placa?: string }

interface Props {
  id?: string
  value: string
  onChange: (id: string) => void
  placeholder?: string
  error?: string
  disabled?: boolean
  /** Esconde um cliente da lista (ex.: o dono atual numa transferência) */
  excluirId?: string | null
}

const LIMITE = 20

/**
 * Seletor de cliente que busca no banco enquanto você digita
 * (nome, e-mail, CPF, telefone ou placa de um veículo), em vez de carregar todos os clientes.
 */
export default function ClienteSelect({
  id, value, onChange, placeholder = 'Selecione o cliente', error, disabled, excluirId,
}: Props) {
  const [aberto, setAberto] = useState(false)
  const [termo, setTermo] = useState('')
  const [opcoes, setOpcoes] = useState<ClienteOpcao[]>([])
  const [carregando, setCarregando] = useState(false)
  const [destacado, setDestacado] = useState(0)
  // Nome do cliente selecionado (guardado junto com o id a que pertence)
  const [selecionado, setSelecionado] = useState<ClienteOpcao | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const nomeSelecionado = selecionado && selecionado.id === value ? selecionado.nome : ''

  // Busca o nome quando o valor vem de fora (edição, cliente recém-criado)
  useEffect(() => {
    if (!value || selecionado?.id === value) return
    let ativo = true
    createClient().from('clientes').select('id, nome, telefone').eq('id', value).maybeSingle()
      .then(({ data }) => { if (ativo && data) setSelecionado(data) })
    return () => { ativo = false }
  }, [value, selecionado?.id])

  // Busca com espera de 250 ms depois da última tecla
  useEffect(() => {
    if (!aberto) return
    let ativo = true
    const t = setTimeout(() => {
      setCarregando(true)
      const supabase = createClient()
      let q = supabase.from('clientes').select('id, nome, telefone').order('nome').limit(LIMITE)
      const filtro = termo.trim() ? filtroBusca(termo, CAMPOS_CLIENTE) : null
      if (filtro) q = q.or(filtro)

      // Parece placa (letras e números)? Busca também o dono do veículo
      const placa = termo.toUpperCase().replace(/[^A-Z0-9]/g, '')
      const parecePlaca = placa.length >= 3 && /[A-Z]/.test(placa) && /\d/.test(placa)
      const qPlaca = parecePlaca
        ? supabase.from('veiculos').select('placa, cliente:clientes(id, nome, telefone)').ilike('placa', `%${placa}%`).limit(10)
        : Promise.resolve({ data: [] as { placa: string; cliente: unknown }[] })

      Promise.all([q, qPlaca]).then(([clientes, veiculos]) => {
        if (!ativo) return
        const porPlaca: ClienteOpcao[] = []
        for (const v of veiculos.data || []) {
          const c = (Array.isArray(v.cliente) ? v.cliente[0] : v.cliente) as ClienteOpcao | null
          if (c && !porPlaca.some(p => p.id === c.id)) porPlaca.push({ ...c, placa: v.placa })
        }
        const lista = [...porPlaca, ...(clientes.data || []).filter(c => !porPlaca.some(p => p.id === c.id))]
        setOpcoes(lista.filter(c => c.id !== excluirId))
        setDestacado(0)
        setCarregando(false)
      })
    }, 250)
    return () => { ativo = false; clearTimeout(t) }
  }, [termo, aberto, excluirId])

  // Fecha ao clicar fora
  useEffect(() => {
    const fora = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setAberto(false)
        setTermo('')
      }
    }
    document.addEventListener('mousedown', fora)
    return () => document.removeEventListener('mousedown', fora)
  }, [])

  const abrir = () => {
    if (disabled) return
    setAberto(true)
    setTimeout(() => inputRef.current?.focus(), 10)
  }

  const escolher = (c: ClienteOpcao) => {
    setSelecionado(c)
    onChange(c.id)
    setAberto(false)
    setTermo('')
  }

  const teclado = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setDestacado(d => Math.min(d + 1, opcoes.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setDestacado(d => Math.max(d - 1, 0)) }
    else if (e.key === 'Enter') { e.preventDefault(); if (opcoes[destacado]) escolher(opcoes[destacado]) }
    else if (e.key === 'Escape') { setAberto(false); setTermo('') }
  }

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => (aberto ? setAberto(false) : abrir())}
        className={cn(
          'w-full flex items-center justify-between px-3 py-2 text-sm border rounded-lg transition-colors text-left',
          'bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent',
          error ? 'border-red-400' : 'border-gray-300 dark:border-gray-600',
          disabled && 'opacity-50 cursor-not-allowed',
        )}
      >
        <span className={cn('truncate', nomeSelecionado ? 'text-gray-900 dark:text-gray-100' : 'text-gray-400')}>
          {nomeSelecionado || (value ? 'Carregando...' : placeholder)}
        </span>
        <span className="flex items-center gap-1 flex-shrink-0">
          {value && !disabled && (
            <span
              role="button"
              aria-label="Limpar"
              onClick={e => { e.stopPropagation(); onChange('') }}
              className="p-0.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown className={cn('w-4 h-4 text-gray-400 transition-transform', aberto && 'rotate-180')} />
        </span>
      </button>

      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}

      {aberto && (
        <div className="absolute z-50 mt-1 w-full min-w-[16rem] max-w-[90vw] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl shadow-lg overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100 dark:border-gray-700">
            <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <input
              ref={inputRef}
              type="text"
              value={termo}
              onChange={e => setTermo(e.target.value)}
              onKeyDown={teclado}
              placeholder="Nome, CPF, telefone ou placa..."
              className="flex-1 text-sm bg-transparent outline-none text-gray-900 dark:text-gray-100 placeholder:text-gray-400"
            />
            {carregando && <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />}
          </div>
          <ul className="max-h-60 overflow-y-auto py-1">
            {!carregando && opcoes.length === 0 && (
              <li className="px-3 py-2 text-sm text-gray-400">Nenhum cliente encontrado</li>
            )}
            {opcoes.map((c, i) => (
              <li key={c.id}>
                <button
                  type="button"
                  onMouseEnter={() => setDestacado(i)}
                  onClick={() => escolher(c)}
                  className={cn(
                    'w-full text-left px-3 py-2 text-sm flex items-center justify-between gap-2',
                    i === destacado ? 'bg-orange-50 dark:bg-orange-900/20' : '',
                    c.id === value && 'font-semibold',
                  )}
                >
                  <span className="truncate text-gray-900 dark:text-gray-100">{c.nome}</span>
                  {c.placa ? (
                    <span className="text-[11px] font-mono font-semibold tracking-wider px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 flex-shrink-0">
                      {c.placa}
                    </span>
                  ) : c.telefone && <span className="text-xs text-gray-400 flex-shrink-0">{formatPhone(c.telefone)}</span>}
                </button>
              </li>
            ))}
            {opcoes.length === LIMITE && (
              <li className="px-3 py-1.5 text-xs text-gray-400">Mostrando {LIMITE}. Digite para refinar.</li>
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
