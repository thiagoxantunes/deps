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
