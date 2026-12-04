import Link from 'next/link'
import { ArrowRightLeft, User, ExternalLink } from 'lucide-react'
import { STATUS_LABELS, STATUS_COLORS, formatCurrency, cn } from '@/utils/cn'
import type { VeiculoTransferencia } from '@/types'
import { dataBR } from '@/utils/data'

export type TransferenciaComNomes = VeiculoTransferencia & {
  cliente_anterior: { id: string; nome: string } | null
  cliente_novo: { id: string; nome: string } | null
  servico: { id: string; tipo_servico: string } | null
}

export interface ServicoHistorico {
  id: string
  tipo_servico: string
  status: string
  valor: number | null
  data_inicio: string
  cliente_id: string
  cliente: { id: string; nome: string } | null
}

interface Bloco {
  chave: string
  clienteId: string | null
  nome: string
  desde: string | null
  ate: string | null
  atual: boolean
  saida: TransferenciaComNomes | null // transferência que encerrou este dono
  servicos: ServicoHistorico[]
}

const nomeNovo = (t: TransferenciaComNomes) => t.cliente_novo?.nome ?? t.novo_dono_nome ?? 'Novo dono'
const nomeAnterior = (t: TransferenciaComNomes) => t.cliente_anterior?.nome ?? t.dono_anterior_nome ?? 'Dono anterior'

/** Monta um bloco por dono, do primeiro ao atual, e distribui os serviços. */
export function montarBlocos(transferencias: TransferenciaComNomes[], servicos: ServicoHistorico[]): Bloco[] {
  const ts = [...transferencias].sort((a, b) =>
    a.data === b.data ? a.created_at.localeCompare(b.created_at) : a.data.localeCompare(b.data))
  if (ts.length === 0) return []

  const blocos: Bloco[] = [{
    chave: 'inicio',
    clienteId: ts[0].cliente_anterior_id,
    nome: nomeAnterior(ts[0]),
    desde: null,
    ate: ts[0].data,
    atual: false,
    saida: ts[0],
    servicos: [],
  }]
  ts.forEach((t, i) => {
    blocos.push({
      chave: t.id,
      clienteId: t.cliente_novo_id,
      nome: nomeNovo(t),
      desde: t.data,
      ate: ts[i + 1]?.data ?? null,
      atual: i === ts.length - 1,
      saida: ts[i + 1] ?? null,
      servicos: [],
    })
  })

  // Último bloco cujo início é <= data do serviço
  const porData = (lista: Bloco[], data: string) =>
    [...lista].reverse().find(b => !b.desde || b.desde <= data) ?? lista[0]

  for (const s of servicos) {
    const doCliente = blocos.filter(b => b.clienteId && b.clienteId === s.cliente_id)
    const alvo = doCliente.length === 1
      ? doCliente[0]
      : porData(doCliente.length > 1 ? doCliente : blocos, s.data_inicio)
    alvo.servicos.push(s)
  }
  for (const b of blocos) b.servicos.sort((x, y) => y.data_inicio.localeCompare(x.data_inicio))

  return blocos.reverse() // dono atual primeiro
}

export function ListaServicos({ servicos, mostrarCliente }: { servicos: ServicoHistorico[]; mostrarCliente?: boolean }) {
  if (servicos.length === 0) {
    return <p className="text-xs text-gray-400 py-2">Nenhum serviço neste período</p>
  }
  return (
    <div className="space-y-2">
      {servicos.map(s => (
        <Link key={s.id} href={`/servicos/${s.id}`}>
          <div className="flex items-start justify-between gap-3 p-3 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-medium text-gray-900 dark:text-white">{s.tipo_servico}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[s.status]}`}>
                  {STATUS_LABELS[s.status]}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {dataBR(s.data_inicio)}
                {mostrarCliente && s.cliente && <> • pedido por {s.cliente.nome}</>}
              </p>
            </div>
            {s.valor ? (
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 whitespace-nowrap">
                {formatCurrency(s.valor)}
              </span>
            ) : null}
          </div>
        </Link>
      ))}
    </div>
  )
}

export default function HistoricoDonos({ blocos }: { blocos: Bloco[] }) {
  return (
    <div className="space-y-5 border-l-2 border-gray-200 dark:border-gray-700 ml-1.5">
      {blocos.map(b => (
        <div key={b.chave} className="relative pl-5">
          {/* Linha do tempo */}
          <span className={cn(
            'absolute -left-[7px] top-1.5 w-3 h-3 rounded-full border-2',
            b.atual ? 'bg-orange-500 border-orange-500' : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600',
          )} />

          <div className="flex items-center gap-2 flex-wrap mb-1">
            <User className="w-4 h-4 text-gray-400" />
            {b.clienteId ? (
              <Link href={`/clientes/${b.clienteId}`} className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                {b.nome}
              </Link>
            ) : (
              <span className="font-semibold text-gray-900 dark:text-white">
                {b.nome} <span className="text-xs font-normal text-gray-400">(não é cliente)</span>
              </span>
            )}
            {b.atual && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 font-medium">
                Dono atual
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
            {b.desde ? `Desde ${dataBR(b.desde)}` : 'Primeiro dono registrado'}
            {b.ate && ` até ${dataBR(b.ate)}`}
          </p>

          <ListaServicos servicos={b.servicos} mostrarCliente />

          {b.saida && (
            <div className="mt-2 flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/40 rounded-lg p-2">
              <ArrowRightLeft className="w-3.5 h-3.5 mt-0.5 text-orange-500 flex-shrink-0" />
              <div>
                Transferido para <strong>{nomeNovo(b.saida)}</strong> em {dataBR(b.saida.data)}
                {b.saida.servico && (
                  <> • <Link href={`/servicos/${b.saida.servico.id}`} className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-0.5">
                    {b.saida.servico.tipo_servico} <ExternalLink className="w-3 h-3" />
                  </Link></>
                )}
                {b.saida.observacoes && <p className="mt-0.5 text-gray-500">{b.saida.observacoes}</p>}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
