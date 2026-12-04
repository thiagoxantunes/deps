import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      // Só a página inicial é pública; o sistema interno fica fora do Google
      // (/_next e os ícones liberados para o Google conseguir desenhar a página)
      allow: ['/$', '/opengraph-image', '/_next/', '/icons/', '/favicon.ico'],
      disallow: '/',
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
