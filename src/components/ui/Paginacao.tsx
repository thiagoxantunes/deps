import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/utils/cn'

export const POR_PAGINA = 50

/** Lê ?pagina= (começa em 1) e devolve a página e o intervalo para .range() */
export function lerPagina(valor: string | undefined) {
  const n = Number.parseInt(valor || '1', 10)
  const pagina = Number.isFinite(n) && n > 0 ? n : 1
  const de = (pagina - 1) * POR_PAGINA
  return { pagina, de, ate: de + POR_PAGINA - 1 }
}

function montarHref(basePath: string, params: Record<string, string | undefined>, p: number) {
  const sp = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v && k !== 'pagina') sp.set(k, v)
  if (p > 1) sp.set('pagina', String(p))
  const qs = sp.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

/**
 * Página pedida passou do fim (ex.: ?pagina=9 com 2 páginas):
 * volta para a primeira página mantendo os filtros.
 */
export function voltarSeForaDoLimite(
  basePath: string, params: Record<string, string | undefined>, pagina: number, linhas: number,
) {
  if (pagina > 1 && linhas === 0) redirect(montarHref(basePath, params, 1))
}

interface Props {
  basePath: string
  /** Filtros atuais da URL (mantidos ao trocar de página) */
  params: Record<string, string | undefined>
  pagina: number
  total: number
}

export default function Paginacao({ basePath, params, pagina, total }: Props) {
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA))
  if (totalPaginas <= 1) return null

  const href = (p: number) => montarHref(basePath, params, p)

  const inicio = (pagina - 1) * POR_PAGINA + 1
  const fim = Math.min(pagina * POR_PAGINA, total)

  const botao = 'inline-flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-gray-700'
  const ativo = 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
  const inativo = 'opacity-40 pointer-events-none text-gray-400'

  return (
    <nav className="flex items-center justify-between gap-3 pt-2" aria-label="Paginação">
      <p className="text-sm text-gray-500 dark:text-gray-400">
        {inicio}–{fim} de {total}
      </p>
      <div className="flex items-center gap-2">
        <Link href={href(pagina - 1)} className={cn(botao, pagina > 1 ? ativo : inativo)} aria-disabled={pagina <= 1}>
          <ChevronLeft className="w-4 h-4" /> Anterior
        </Link>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {pagina} / {totalPaginas}
        </span>
        <Link href={href(pagina + 1)} className={cn(botao, pagina < totalPaginas ? ativo : inativo)} aria-disabled={pagina >= totalPaginas}>
          Próxima <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </nav>
  )
}
