import { createClient } from '@/lib/supabase/server'
import { filtroBusca, CAMPOS_VEICULO } from '@/lib/supabase/busca'
import Link from 'next/link'
import { Plus, Car } from 'lucide-react'
import Button from '@/components/ui/Button'
import VeiculosTable from './VeiculosTable'
import Paginacao, { lerPagina, voltarSeForaDoLimite } from '@/components/ui/Paginacao'

export default async function VeiculosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tipo?: string; status?: string; pagina?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const { pagina, de, ate } = lerPagina(params.pagina)

  let query = supabase
    .from('veiculos')
    .select('*, cliente:clientes(id, nome)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .order('id')

  if (params.q) {
    const filtro = filtroBusca(params.q, CAMPOS_VEICULO)
    if (filtro) query = query.or(filtro)
  }

  if (params.tipo) {
    query = query.eq('tipo', params.tipo)
  }

  if (params.status && ['ativo', 'antigo', 'transferido'].includes(params.status)) {
    query = query.eq('status_veiculo', params.status)
  }

  const { data: veiculos, count } = await query.range(de, ate)
  voltarSeForaDoLimite('/veiculos', params, pagina, veiculos?.length ?? 0)
  const total = count ?? veiculos?.length ?? 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Car className="w-7 h-7 text-blue-600" />
            Veículos
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {total} veículo{total !== 1 ? 's' : ''} {params.q || params.tipo || params.status ? 'encontrado' : 'cadastrado'}{total !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href="/veiculos/novo">
          <Button>
            <Plus className="w-4 h-4" />
            Novo Veículo
          </Button>
        </Link>
      </div>
      <VeiculosTable veiculos={veiculos || []} searchQuery={params.q || ''} tipoFilter={params.tipo || ''} statusFilter={params.status || ''} />
      <Paginacao basePath="/veiculos" params={params} pagina={pagina} total={total} />
    </div>
  )
}
