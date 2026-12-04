/** Endereço público do site (a Vercel informa o domínio de produção) */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')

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
