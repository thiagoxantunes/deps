import type { Metadata } from 'next'

/** Metadados do app instalável — só nas telas do sistema, não na landing */
export const METADATA_APP: Metadata = {
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Despachante',
  },
}
