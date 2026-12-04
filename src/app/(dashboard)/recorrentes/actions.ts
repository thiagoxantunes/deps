'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { addMonths, format } from 'date-fns'
import { PERIODICIDADE_MESES } from '@/utils/cn'
import { hojeBR } from '@/utils/data'

// Erros voltam como valor: em produção o Next esconde a mensagem de erros lançados
type Resultado =
  | { ok: true; novoVencimento: string }
  | { ok: false; erro: string }

/**
 * Gera o serviço do recorrente e avança o vencimento.
 * Primeiro "trava" avançando o vencimento só se ele ainda for o mesmo:
 * um segundo clique (ou outra aba) não acha a linha e não duplica o serviço.
 */
export async function registrarRecorrente(id: string): Promise<Resultado> {
  const supabase = await createClient()

  const { data: rec, error: fetchError } = await supabase
    .from('servicos_recorrentes')
    .select('id, cliente_id, veiculo_id, tipo_servico, descricao, valor, periodicidade, proximo_vencimento')
    .eq('id', id)
    .single()

  if (fetchError || !rec) return { ok: false, erro: 'Serviço recorrente não encontrado.' }

  const meses = PERIODICIDADE_MESES[rec.periodicidade] || 12
  const atual = rec.proximo_vencimento as string
  const novoVencimento = format(addMonths(new Date(`${atual}T12:00:00`), meses), 'yyyy-MM-dd')

  const { data: travado, error: travaError } = await supabase
    .from('servicos_recorrentes')
    .update({ proximo_vencimento: novoVencimento, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('proximo_vencimento', atual)
    .select('id')

  if (travaError) return { ok: false, erro: 'Erro ao registrar serviço.' }
  if (!travado?.length) {
    return { ok: false, erro: 'Este vencimento já foi registrado. Atualize a página.' }
  }

  const temValor = Number(rec.valor) > 0
  const { error: insertError } = await supabase.from('servicos').insert({
    cliente_id: rec.cliente_id,
    veiculo_id: rec.veiculo_id || null,
    tipo_servico: rec.tipo_servico,
    descricao: rec.descricao || null,
    valor: rec.valor || null,
    data_inicio: hojeBR(),
    status: 'pendente',
    // Com valor, entra em "A receber" (antes ficava como "Sem cobrança")
    pagamento_status: temValor ? 'a_receber' : 'pendente',
  })

  if (insertError) {
    // Desfaz o avanço para poder tentar de novo
    await supabase
      .from('servicos_recorrentes')
      .update({ proximo_vencimento: atual })
      .eq('id', id)
      .eq('proximo_vencimento', novoVencimento)
    return { ok: false, erro: 'Erro ao registrar serviço.' }
  }

  revalidatePath('/recorrentes')
  revalidatePath('/servicos')
  revalidatePath('/dashboard')
  return { ok: true, novoVencimento }
}
