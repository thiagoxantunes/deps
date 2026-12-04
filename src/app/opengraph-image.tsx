import { ImageResponse } from 'next/og'

export const alt = 'Thiago Antunes Assessoria de Trânsito — documentação de veículos pelo WhatsApp'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Imagem que aparece ao compartilhar o link (WhatsApp, Facebook...)
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 90px',
          background: 'radial-gradient(circle at 75% 20%, #4a1d00 0%, #09090b 55%)',
          color: 'white',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 720 }}>
          <div style={{ display: 'flex', fontSize: 30, color: '#ff8a2a', fontWeight: 700, letterSpacing: 4 }}>
            ASSESSORIA DE TRÂNSITO
          </div>
          <div style={{ display: 'flex', fontSize: 86, fontWeight: 800, marginTop: 18, lineHeight: 1 }}>
            Thiago Antunes
          </div>
          <div style={{ display: 'flex', fontSize: 38, color: '#d4d4d8', marginTop: 30, lineHeight: 1.3 }}>
            Transferência, recurso de multas, licenciamento e mais — tudo pelo WhatsApp.
          </div>
          <div style={{ display: 'flex', fontSize: 28, color: '#a1a1aa', marginTop: 34 }}>
            Miracema - RJ
          </div>
        </div>
        <svg width="260" height="347" viewBox="0 0 60 80">
          <polygon points="30,4 58,72 2,72" fill="#FF6B00" />
          <rect x="14" y="28" width="32" height="8" fill="white" rx="2" />
          <rect x="8" y="50" width="44" height="8" fill="white" rx="2" />
          <rect x="2" y="65" width="56" height="10" fill="#C24A00" rx="3" />
        </svg>
      </div>
    ),
    size,
  )
}
