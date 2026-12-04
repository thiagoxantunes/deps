// Monta o filtro .or() das buscas de forma segura e mais esperta:
// - o texto vai entre aspas, então vírgula e parênteses não quebram a busca;
// - campos guardados só com números (CPF, telefone, RENAVAM) são buscados
//   pelos dígitos do que foi digitado ("123.456.789-00" acha "12345678900");
// - placa é buscada sem traço e em maiúsculas ("abc-1d23" acha "ABC1D23");
// - texto é buscado na coluna "busca" (migration 20), que fica sem acento e
//   em minúsculas, então "josé" acha "JOSE" e vice-versa.

interface CamposBusca {
  texto?: string[]
  digitos?: string[]
  placa?: string[]
}

/** Tira caracteres que mexem com a sintaxe do filtro ou do LIKE. */
function limpar(valor: string) {
  return valor.replace(/["\\%_]/g, '').trim()
}

/** Tira acentos e deixa em minúsculas (igual à coluna "busca" do banco). */
export function semAcento(valor: string) {
  return valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

/** Devolve o texto para `.or(...)`, ou null se não sobrar nada para buscar. */
export function filtroBusca(q: string, campos: CamposBusca): string | null {
  const partes: string[] = []

  const texto = semAcento(limpar(q))
  if (texto) {
    for (const c of campos.texto ?? []) partes.push(`${c}.ilike."%${texto}%"`)
  }

  const digitos = q.replace(/\D/g, '')
  if (digitos.length >= 3) {
    for (const c of campos.digitos ?? []) partes.push(`${c}.ilike."%${digitos}%"`)
  }

  const placa = q.toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (placa.length >= 2) {
    for (const c of campos.placa ?? []) partes.push(`${c}.ilike."%${placa}%"`)
  }

  return partes.length ? partes.join(',') : null
}

export const CAMPOS_CLIENTE: CamposBusca = { texto: ['busca'], digitos: ['cpf_cnpj', 'telefone'] }
export const CAMPOS_VEICULO: CamposBusca = { texto: ['busca'], placa: ['placa'], digitos: ['renavam'] }
export const CAMPOS_SERVICO: CamposBusca = { texto: ['busca'] }
