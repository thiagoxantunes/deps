// Datas sempre no fuso do Brasil. `new Date().toISOString()` usa UTC, o que
// faz a data "virar" às 21h (horário de Brasília) e, no servidor da Vercel,
// o mês corrente ficar errado nas últimas horas do dia.

const FUSO = 'America/Sao_Paulo'

/** Data de hoje no Brasil, formato YYYY-MM-DD. */
export function hojeBR(): string {
  // en-CA formata como YYYY-MM-DD
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

/** Ano e mês (1-12) atuais no Brasil. */
export function mesAtualBR(): { ano: number; mes: number } {
  const [ano, mes] = hojeBR().split('-').map(Number)
  return { ano, mes }
}

/** Data "agora" com dia/mês/ano do Brasil (meio-dia local, seguro para date-fns). */
export function agoraBR(): Date {
  return new Date(`${hojeBR()}T12:00:00`)
}

/** "YYYY-MM-DD" → "dd/MM/yyyy", sem passar por fuso horário. */
export function dataBR(iso: string | null | undefined): string {
  if (!iso) return ''
  const [a, m, d] = iso.slice(0, 10).split('-')
  return `${d}/${m}/${a}`
}

/** Dias de hoje (Brasil) até a data "YYYY-MM-DD". Negativo = já passou. */
export function diasAte(iso: string): number {
  const [a1, m1, d1] = hojeBR().split('-').map(Number)
  const [a2, m2, d2] = iso.slice(0, 10).split('-').map(Number)
  return Math.round((Date.UTC(a2, m2 - 1, d2) - Date.UTC(a1, m1 - 1, d1)) / 86_400_000)
}
