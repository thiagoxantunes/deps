/** Domínio próprio */
export const DOMINIO = 'thiagoantunes.com.br'
/** Endereço da landing page (só a página pública): o domínio principal */
export const HOST_SITE = DOMINIO
/** Subdomínio do sistema interno (login e painel) */
export const HOST_ADMIN = `admin.${DOMINIO}`

/** Endereço público do site: a landing em produção; nas prévias e no PC, o endereço delas */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL
  || (process.env.VERCEL_ENV === 'production'
    ? `https://${HOST_SITE}`
    : process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')

export const NOME_EMPRESA = 'Thiago Antunes Assessoria de Trânsito'

export const ENDERECO = {
  rua: 'Praça Ary Parreiras, 174 - Loja C - Centro',
  cidade: 'Miracema',
  estado: 'RJ',
  cep: '28460-000',
  latitude: -21.412371,
  longitude: -42.196294,
  completo: 'Praça Ary Parreiras, 174 - Loja C - Centro, Miracema - RJ, 28460-000',
}
