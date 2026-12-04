import type { Metadata } from 'next'
import { METADATA_APP } from '@/lib/pwa'

export const metadata: Metadata = {
  ...METADATA_APP,
  description: 'Sistema interno de gestão de serviços de despachante',
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children
}
