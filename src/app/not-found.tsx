import Link from 'next/link'
import { headers } from 'next/headers'
import Button from '@/components/ui/Button'
import { Home } from 'lucide-react'
import { HOST_SITE } from '@/lib/site'

export default async function NotFound() {
  // Na landing o botão volta ao início; no sistema, ao dashboard
  const host = ((await headers()).get('host') ?? '').split(':')[0].toLowerCase()
  const naLanding = host === HOST_SITE

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <h1 className="text-8xl font-bold text-blue-600">404</h1>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mt-4">Página não encontrada</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2 mb-8">
          A página que você procura não existe ou foi movida.
        </p>
        <Link href={naLanding ? '/' : '/dashboard'}>
          <Button>
            <Home className="w-4 h-4" />
            {naLanding ? 'Voltar ao início' : 'Ir para o Dashboard'}
          </Button>
        </Link>
      </div>
    </div>
  )
}
