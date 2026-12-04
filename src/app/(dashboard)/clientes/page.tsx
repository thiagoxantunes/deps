export const revalidate = 60

import { createClient } from '@/lib/supabase/server'
import { filtroBusca, CAMPOS_CLIENTE } from '@/lib/supabase/busca'
import Link from 'next/link'
import { Plus, Users } from 'lucide-react'
import Button from '@/components/ui/Button'
import ClientesTable from './ClientesTable'
import Paginacao, { lerPagina, voltarSeForaDoLimite } from '@/components/ui/Paginacao'

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string; pagina?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const { pagina, de, ate } = lerPagina(params.pagina)

  let query = supabase
    .from('clientes')
    .select('id, nome, telefone, whatsapp, email, cpf_cnpj, tags, created_at', { count: 'exact' })
    .order('nome')
    .order('id')

  if (params.q) {
    const filtro = filtroBusca(params.q, CAMPOS_CLIENTE)
    if (filtro) query = query.or(filtro)
  }

  if (params.tag) {
    query = query.contains('tags', [params.tag])
  }

  const { data: clientes, count } = await query.range(de, ate)
  voltarSeForaDoLimite('/clientes', params, pagina, clientes?.length ?? 0)
  const total = count ?? clientes?.length ?? 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Users className="w-7 h-7 text-blue-600" />
            Clientes
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {total} cliente{total !== 1 ? 's' : ''} {params.q || params.tag ? 'encontrado' : 'cadastrado'}{total !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href="/clientes/novo">
          <Button>
            <Plus className="w-4 h-4" />
            Novo Cliente
          </Button>
        </Link>
      </div>

      <ClientesTable clientes={clientes || []} searchQuery={params.q || ''} tagFilter={params.tag || ''} />
      <Paginacao basePath="/clientes" params={params} pagina={pagina} total={total} />
    </div>
  )
}
