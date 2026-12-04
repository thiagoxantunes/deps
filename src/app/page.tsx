import type { Metadata, Viewport } from 'next'
import { createClient } from '@supabase/supabase-js'
import { mesclarLanding } from '@/lib/landing'
import { SITE_URL } from '@/lib/site'
import LandingPage from '@/components/landing/LandingPage'

// Página pronta em cache; o editor (/landing) atualiza na hora ao salvar
export const revalidate = 3600

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Thiago Antunes | Assessoria de Trânsito — Despachante em Miracema',
  description:
    'Transferência de veículo, recurso de multas, licenciamento e muito mais. Resolva tudo pelo WhatsApp com a Thiago Antunes Assessoria de Trânsito, em Miracema - RJ.',
  alternates: { canonical: '/' },
  openGraph: {
    title: 'Thiago Antunes | Assessoria de Trânsito',
    description: 'Sua documentação de veículo resolvida pelo WhatsApp, sem filas e sem burocracia.',
    locale: 'pt_BR',
    type: 'website',
    url: '/',
    siteName: 'Thiago Antunes Assessoria de Trânsito',
  },
}

// Na landing o zoom fica liberado (no sistema continua travado)
export const viewport: Viewport = {
  themeColor: '#09090b',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
}

async function lerConteudo(): Promise<unknown> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !chave) return null
  try {
    // Cliente sem cookies: a leitura é pública e permite guardar a página em cache
    const supabase = createClient(url, chave, { auth: { persistSession: false } })
    const { data } = await supabase.from('landing_config').select('data').maybeSingle()
    return data?.data ?? null
  } catch {
    return null
  }
}

export default async function Home() {
  return <LandingPage data={mesclarLanding(await lerConteudo())} />
}
