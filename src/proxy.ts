import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { HOST_ADMIN, HOST_SITE } from '@/lib/site'

// Páginas e arquivos públicos: não precisam consultar o login
const PUBLICO = /^\/(?:$|robots\.txt$|sitemap\.xml$|opengraph-image|twitter-image)/

export async function proxy(request: NextRequest) {
  const caminho = request.nextUrl.pathname
  const host = (request.headers.get('host') ?? '').split(':')[0].toLowerCase()

  if (host === HOST_ADMIN) {
    // Sistema interno: sem landing e fora do Google
    if (caminho === '/') return NextResponse.redirect(new URL('/dashboard', request.url))
    if (caminho === '/robots.txt') {
      return new NextResponse('User-agent: *\nDisallow: /\n', { headers: { 'content-type': 'text/plain' } })
    }
  } else if (PUBLICO.test(caminho)) {
    return NextResponse.next()
  } else if (host === HOST_SITE) {
    // Landing: nenhum caminho leva ao sistema (vira "página não encontrada")
    return NextResponse.rewrite(new URL('/_sem-pagina', request.url))
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  const isAuthPage = request.nextUrl.pathname.startsWith('/auth')
  const isPublicFile = /^\/(manifest\.json|sw\.js|offline\.html|icons\/)/.test(request.nextUrl.pathname)

  if (!user && !isAuthPage && !isPublicFile) {
    return NextResponse.redirect(new URL('/auth/login', request.url))
  }

  if (user && isAuthPage) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|manifest\\.json|sw\\.js|offline\\.html|icons/.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
