export const revalidate = 60

import { createClient } from '@/lib/supabase/server'
import { Wallet, TrendingUp, Scale } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { formatCurrency } from '@/utils/cn'
import ContasManager from './ContasManager'
import DashboardFinanceiro from './DashboardFinanceiro'
import SaldoRealContas from './SaldoRealContas'
import MovimentacaoButton from './MovimentacaoButton'
import MovimentacoesHistorico from './MovimentacoesHistorico'
import { hojeBR } from '@/utils/data'
import { buscarTodos } from '@/lib/supabase/paginar'

export default async function ContasPage() {
  const supabase = await createClient()

  const inicioDeMes = hojeBR().slice(0, 8) + '01'

  const [
    { data: contas },
    totalGeral,
    totalMes,
    depositosGeral,
    depositosMes,
  ] = await Promise.all([
    supabase.from('contas_recebimento').select('*').order('created_at'),
    // buscarTodos: passa do limite de 1000 linhas do Supabase
    buscarTodos<{ valor: number | null }>((de, ate) => supabase.from('servicos').select('valor')
      .eq('pagamento_status', 'pago').order('id').range(de, ate)),
    // Faturamento do mês pela data do pagamento (igual ao Dashboard)
    buscarTodos<{ valor: number | null }>((de, ate) => supabase.from('servicos').select('valor')
      .eq('pagamento_status', 'pago')
      .gte('data_pagamento', inicioDeMes).order('id').range(de, ate)),
    // Depósitos externos (sem conta de origem) — histórico
    buscarTodos<{ valor: number | null }>((de, ate) => supabase.from('movimentacoes').select('valor')
      .is('conta_origem_id', null).order('id').range(de, ate)),
    // Depósitos externos do mês
    buscarTodos<{ valor: number | null }>((de, ate) => supabase.from('movimentacoes').select('valor')
      .is('conta_origem_id', null).gte('data', inicioDeMes).order('id').range(de, ate)),
  ])

  const faturamentoTotal = (totalGeral   || []).reduce((s, r) => s + (r.valor || 0), 0)
                         + (depositosGeral || []).reduce((s, r) => s + (r.valor || 0), 0)
  const faturamentoMes   = (totalMes     || []).reduce((s, r) => s + (r.valor || 0), 0)
                         + (depositosMes  || []).reduce((s, r) => s + (r.valor || 0), 0)

  const contasList = (contas || []) as { id: string; nome: string; descricao: string | null; ativo: boolean }[]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Wallet className="w-7 h-7 text-orange-500" />
            Contas de Recebimento
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Gerencie suas contas e acompanhe o faturamento por forma de pagamento
          </p>
        </div>
        <MovimentacaoButton />
      </div>

      {/* KPIs rápidos */}
      <div className="grid grid-cols-2 gap-3">
        <Card className="!p-3">
          <div className="flex flex-col gap-2">
            <div className="p-2 rounded-xl bg-orange-50 dark:bg-orange-900/20 w-fit">
              <TrendingUp className="w-4 h-4 text-orange-600 dark:text-orange-400" />
            </div>
            <div className="min-w-0">
              <p className="text-base sm:text-xl font-bold text-gray-900 dark:text-white truncate">{formatCurrency(faturamentoMes)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">Recebido este mês</p>
            </div>
          </div>
        </Card>
        <Card className="!p-3">
          <div className="flex flex-col gap-2">
            <div className="p-2 rounded-xl bg-green-50 dark:bg-green-900/20 w-fit">
              <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
            </div>
            <div className="min-w-0">
              <p className="text-base sm:text-xl font-bold text-gray-900 dark:text-white truncate">{formatCurrency(faturamentoTotal)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-tight">Total histórico</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Faturamento por período — linha inteira */}
      <Card>
        <DashboardFinanceiro contas={contasList.map(c => ({ id: c.id, nome: c.nome }))} />
      </Card>

      {/* Histórico de movimentações */}
      <Card>
        <MovimentacoesHistorico />
      </Card>

      {/* Contas cadastradas + Saldo Real */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Contas Cadastradas</CardTitle>
            <span className="text-xs text-gray-500 dark:text-gray-400">{contasList.filter(c => c.ativo).length} ativas</span>
          </CardHeader>
          <ContasManager contas={contasList} />
        </Card>

        <Card>
          <SaldoRealContas />
        </Card>
      </div>
    </div>
  )
}
