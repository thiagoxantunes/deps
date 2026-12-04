import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { mesclarLanding } from '@/lib/landing'
import LandingPage from '@/components/landing/LandingPage'

export const metadata: Metadata = {
  title: 'Thiago Antunes | Assessoria de Trânsito — Despachante em Miracema',
  description:
    'Transferência de veículo, recurso de multas, licenciamento e muito mais. Resolva tudo pelo WhatsApp com a Thiago Antunes Assessoria de Trânsito.',
  openGraph: {
    title: 'Thiago Antunes | Assessoria de Trânsito',
    description: 'Sua documentação de veículo resolvida pelo WhatsApp, sem filas e sem burocracia.',
    locale: 'pt_BR',
    type: 'website',
  },
}

export default async function Home() {
  // Conteúdo editável salvo pelo editor em /landing (se não houver, usa o padrão)
  let salvo: unknown = null
  try {
    const supabase = await createClient()
    const { data } = await supabase.from('landing_config').select('data').maybeSingle()
    salvo = data?.data ?? null
  } catch {
    // sem configuração: usa o padrão
  }

  return <LandingPage data={mesclarLanding(salvo)} />
}
