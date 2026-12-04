export const revalidate = 60

import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Plus, ClipboardList } from 'lucide-react'
import Button from '@/components/ui/Button'
import OrcamentosTable from './OrcamentosTable'
import Paginacao, { lerPagina, voltarSeForaDoLimite } from '@/components/ui/Paginacao'
import { semAcento } from '@/lib/supabase/busca'

export default async function OrcamentosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; pagina?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const { pagina, de, ate } = lerPagina(params.pagina)

  // Busca no servidor (para funcionar com paginação):
  // só números → número do orçamento; texto → nome do cliente
  const q = (params.q || '').trim()
  const buscaNumero = /^\d+$/.test(q) ? Number(q) : null
  const buscaNome = q && buscaNumero === null ? q.replace(/["\\%_]/g, '') : ''

  let query = supabase
    .from('orcamentos')
    .select(
      `*, cliente:clientes${buscaNome ? '!inner' : ''}(id, nome, telefone), veiculo:veiculos(placa, modelo)`,
      { count: 'exact' },
    )
    .order('created_at', { ascending: false })
    .order('id')

  if (params.status) {
    query = query.eq('status', params.status)
  }
  if (buscaNumero !== null) query = query.eq('numero', buscaNumero)
  if (buscaNome) query = query.ilike('cliente.busca', `%${semAcento(buscaNome)}%`)

  const { data: orcamentos, count } = await query.range(de, ate)
  voltarSeForaDoLimite('/orcamentos', params, pagina, orcamentos?.length ?? 0)

  const filtrados = orcamentos || []
  const total = count ?? filtrados.length

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <ClipboardList className="w-7 h-7 text-orange-500" />
            Orçamentos
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {total} orçamento{total !== 1 ? 's' : ''} encontrado{total !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href="/orcamentos/novo">
          <Button>
            <Plus className="w-4 h-4" />
            Novo Orçamento
          </Button>
        </Link>
      </div>
      <OrcamentosTable
        orcamentos={filtrados}
        searchQuery={params.q || ''}
        statusFilter={params.status || ''}
      />
      <Paginacao basePath="/orcamentos" params={params} pagina={pagina} total={total} />
    </div>
  )
}
