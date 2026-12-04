import { ImageResponse } from 'next/og'

export const alt = 'Thiago Antunes Assessoria de Trânsito — documentação de veículos pelo WhatsApp'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const TEXTOS = ['Thiago', 'Antunes', 'ASSESSORIA DE TRÂNSITO', 'Documentação de veículo pelo WhatsApp', 'Miracema - RJ']

/** Baixa a fonte do Google Fonts só com as letras usadas (se falhar, usa a padrão) */
async function carregarFonte(peso: number): Promise<ArrayBuffer | null> {
  try {
    const texto = encodeURIComponent(TEXTOS.join(''))
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@${peso}&text=${texto}`)
    ).text()
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1]
    if (!url) return null
    const res = await fetch(url)
    return res.ok ? await res.arrayBuffer() : null
  } catch {
    return null
  }
}

/**
 * Imagem que aparece ao compartilhar o link (WhatsApp, Facebook...).
 * Tudo que importa fica no quadrado do meio, porque a miniatura do
 * WhatsApp corta só o centro da imagem.
 */
export default async function Image() {
  const [negrito, medio] = await Promise.all([carregarFonte(800), carregarFonte(600)])
  const fonts = [
    ...(negrito ? [{ name: 'Bricolage', data: negrito, weight: 800 as const, style: 'normal' as const }] : []),
    ...(medio ? [{ name: 'Bricolage', data: medio, weight: 600 as const, style: 'normal' as const }] : []),
  ]

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(circle at 50% 38%, #5a2300 0%, #1a0d05 38%, #09090b 70%)',
          color: 'white',
          fontFamily: fonts.length ? 'Bricolage' : 'sans-serif',
        }}
      >
        <svg width="150" height="200" viewBox="0 0 60 80">
          <polygon points="30,4 58,72 2,72" fill="#FF6B00" />
          <rect x="14" y="28" width="32" height="8" fill="white" rx="2" />
          <rect x="8" y="50" width="44" height="8" fill="white" rx="2" />
          <rect x="2" y="65" width="56" height="10" fill="#C24A00" rx="3" />
        </svg>

        <div style={{ display: 'flex', fontSize: 76, fontWeight: 800, marginTop: 26, letterSpacing: -2, lineHeight: 1 }}>
          <span>Thiago&nbsp;</span>
          <span style={{ color: '#ff6b00' }}>Antunes</span>
        </div>

        <div style={{ display: 'flex', fontSize: 26, fontWeight: 600, marginTop: 18, letterSpacing: 6, color: '#d4d4d8' }}>
          ASSESSORIA DE TRÂNSITO
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            marginTop: 40,
            padding: '12px 26px',
            borderRadius: 999,
            background: '#25D366',
            color: '#052e16',
            fontSize: 24,
            fontWeight: 600,
          }}
        >
          Documentação de veículo pelo WhatsApp
        </div>

        <div style={{ display: 'flex', marginTop: 22, fontSize: 22, fontWeight: 600, color: '#a1a1aa' }}>
          Miracema - RJ
        </div>
      </div>
    ),
    { ...size, fonts },
  )
}
