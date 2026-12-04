/** Conteúdo editável da landing page (tabela landing_config, editado em /landing) */

export interface LandingService {
  icon: string
  title: string
  desc: string
}

export interface LandingData {
  wa: {
    primary: string
    primaryDisplay: string
    secondary: string
    secondaryDisplay: string
  }
  stats: {
    clients: number
    experience: number
    services: number
  }
  hero: {
    badge: string
    line1: string
    line2: string
    highlight: string
    desc: string
  }
  cta: {
    title: string
    sub: string
  }
  services: LandingService[]
}

export const LANDING_DEFAULTS: LandingData = {
  wa: {
    primary: '5522999020699',
    primaryDisplay: '(22) 99902-0699',
    secondary: '5522992917421',
    secondaryDisplay: '(22) 99291-7421',
  },
  stats: { clients: 500, experience: 10, services: 12 },
  hero: {
    badge: 'Atendimento disponível agora',
    line1: 'Sua documentação',
    line2: 'resolvida com',
    highlight: 'um clique',
    desc: 'Transferência, recurso de multas, licenciamento e muito mais. Sem filas, sem burocracia — tudo pelo WhatsApp com quem entende de trânsito.',
  },
  cta: {
    title: 'Comprou ou vendeu seu veículo?\nA transferência é urgente.',
    sub: 'Não corra risco de ser multado. Resolva hoje mesmo com a Antunes Assessoria.',
  },
  services: [
    { icon: '🔄', title: 'Transferência de Propriedade', desc: 'Comprou ou vendeu? Fazemos a transferência com toda a segurança.' },
    { icon: '📋', title: 'Licenciamento Anual', desc: 'Mantenha seu veículo regularizado com o licenciamento em dia.' },
    { icon: '⚖️', title: 'Recurso de Multas', desc: 'Recebeu uma multa? Fazemos o recurso administrativo por você.' },
    { icon: '📄', title: '2ª Via CRV / CRLV', desc: 'Perdeu ou danificou o documento? Emitimos a segunda via rapidamente.' },
    { icon: '🏙️', title: 'Transferência de Jurisdição', desc: 'Mudou de estado? Transferimos o registro com toda a documentação.' },
    { icon: '🏘️', title: 'Troca de Município', desc: 'Atualização do município de registro sem complicação.' },
    { icon: '📢', title: 'Comunicação de Venda', desc: 'Proteja-se após vender. Notificação oficial ao DETRAN.' },
    { icon: '🔧', title: 'Alteração de Características', desc: 'Modificou o veículo? Regularize as alterações na documentação.' },
    { icon: '🆕', title: '1ª Licença', desc: 'Veículo novo? Fazemos o primeiro emplacamento e licenciamento.' },
    { icon: '🔍', title: 'Vistoria Veicular', desc: 'Toda a documentação necessária para vistoria do seu veículo.' },
    { icon: '💰', title: 'IPVA', desc: 'Consulta, parcelamento e orientação sobre o pagamento do IPVA.' },
    { icon: '🚗', title: 'Outros Serviços', desc: 'Tem outra pendência? Entre em contato — resolvemos tudo.' },
  ],
}

/** Junta o que está salvo no banco com o padrão (campos faltando ficam com o padrão) */
export function mesclarLanding(salvo: unknown): LandingData {
  const d = LANDING_DEFAULTS
  if (!salvo || typeof salvo !== 'object') return d
  const s = salvo as Partial<LandingData>
  return {
    wa: { ...d.wa, ...(s.wa || {}) },
    stats: { ...d.stats, ...(s.stats || {}) },
    hero: { ...d.hero, ...(s.hero || {}) },
    cta: { ...d.cta, ...(s.cta || {}) },
    services: Array.isArray(s.services) && s.services.length ? s.services : d.services,
  }
}

/** Destaques que giram na faixa laranja da landing */
export const CTA_SLIDES = [
  { eye: '🚨 Multa no correio?', h: 'Não aceite calado — nós entramos com o recurso!', sub: 'Fazemos o processo de defesa administrativa por você. Rápido e sem burocracia.', cta: 'Recorrer agora' },
  { eye: '🔄 Transferência de veículo', h: 'Comprou ou vendeu? A transferência é urgente!', sub: 'As multas continuam chegando para quem está no documento. Regularize agora.', cta: 'Transferir agora' },
  { eye: '📋 Licenciamento anual', h: 'Seu CRLV está vencido?', sub: 'Circule sem medo. Regularize sem filas e sem estresse — tudo pelo WhatsApp.', cta: 'Licenciar agora' },
  { eye: '📄 Documento perdido?', h: 'Perdeu o CRV ou o CRLV?', sub: 'Emitimos a segunda via com agilidade, sem você sair de casa.', cta: 'Pedir 2ª via' },
  { eye: '🏙️ Mudou de estado?', h: 'Transfira o registro do seu veículo', sub: 'Cuidamos de toda a documentação da transferência de jurisdição.', cta: 'Regularizar agora' },
  { eye: '🆕 Veículo novo?', h: 'Faça o primeiro emplacamento!', sub: 'Primeiro licenciamento com agilidade e sem complicação.', cta: 'Emplacar agora' },
]

export function linkWhatsApp(numero: string, texto = 'Olá! Vim pelo site e gostaria de um orçamento.') {
  return `https://wa.me/${numero.replace(/\D/g, '')}?text=${encodeURIComponent(texto)}`
}
