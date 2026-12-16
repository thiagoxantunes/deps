/**
 * Instalação do sistema como aplicativo (PWA).
 * - Chrome/Edge (PC e Android): o navegador avisa com "beforeinstallprompt" e o app
 *   mostra a janela de instalação ao clicar no botão.
 * - iPhone/iPad: não existe essa janela; o jeito é Compartilhar → "Adicionar à Tela de Início".
 */

type EventoInstalar = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

/** pronto: dá para instalar com um clique · ios: precisa do passo a passo · nada: já instalado ou sem suporte */
export type SituacaoInstalar = 'pronto' | 'ios' | 'nada'

let evento: EventoInstalar | null = null
let acabouDeInstalar = false
const ouvintes = new Set<() => void>()

function avisar() {
  ouvintes.forEach(f => f())
}

// Escuta desde o carregamento do módulo para não perder o aviso do navegador
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault()
    evento = e as EventoInstalar
    avisar()
  })
  window.addEventListener('appinstalled', () => {
    evento = null
    acabouDeInstalar = true
    avisar()
  })
}

function abertoComoApp() {
  return window.matchMedia('(display-mode: standalone)').matches
    || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

function ehIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

export function assinarInstalar(callback: () => void) {
  ouvintes.add(callback)
  return () => { ouvintes.delete(callback) }
}

export function situacaoInstalar(): SituacaoInstalar {
  if (acabouDeInstalar || abertoComoApp()) return 'nada'
  if (evento) return 'pronto'
  if (ehIOS()) return 'ios'
  return 'nada'
}

export const situacaoInstalarServidor = (): SituacaoInstalar => 'nada'

/** Abre a janela de instalação do navegador. Retorna true se a pessoa aceitou. */
export async function instalarApp(): Promise<boolean> {
  if (!evento) return false
  const e = evento
  await e.prompt()
  const { outcome } = await e.userChoice
  // O mesmo aviso não pode ser usado duas vezes
  evento = null
  avisar()
  return outcome === 'accepted'
}
