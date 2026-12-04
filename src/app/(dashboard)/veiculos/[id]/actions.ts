'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export interface TransferirPayload {
  veiculoId: string
  data: string
  clienteNovoId: string | null
  novoDonoNome: string | null
  servicoId: string | null
  observacoes: string | null
  recorrentes: 'passar' | 'desativar' | 'manter'
}

// Erros voltam como valor: em produção o Next esconde a mensagem de erros lançados
export type Resultado = { ok: true } | { ok: false; erro: string }

function revalidarVeiculo(veiculoId: string, clientes: (string | null | undefined)[]) {
  revalidatePath(`/veiculos/${veiculoId}`)
  revalidatePath('/veiculos')
  revalidatePath('/recorrentes')
  revalidatePath('/dashboard')
  for (const c of clientes) if (c) revalidatePath(`/clientes/${c}`)
}

/** Registra a transferência (tudo numa transação no banco: migration 19). */
export async function transferirVeiculo(p: TransferirPayload): Promise<Resultado> {
  const supabase = await createClient()

  const { data: antes } = await supabase
    .from('veiculos').select('cliente_id').eq('id', p.veiculoId).single()

  const { error } = await supabase.rpc('transferir_veiculo', {
    p_veiculo_id: p.veiculoId,
    p_data: p.data,
    p_cliente_novo_id: p.clienteNovoId,
    p_novo_dono_nome: p.novoDonoNome,
    p_servico_id: p.servicoId,
    p_observacoes: p.observacoes,
    p_recorrentes: p.recorrentes,
  })

  if (error) {
    console.error('[transferirVeiculo]', error)
    // Mensagens das validações da função (RAISE EXCEPTION) são seguras para mostrar
    return { ok: false, erro: error.code === 'P0001' ? error.message : 'Erro ao transferir veículo' }
  }

  revalidarVeiculo(p.veiculoId, [antes?.cliente_id, p.clienteNovoId])
  return { ok: true }
}

/** Desfaz a transferência mais recente do veículo. */
export async function desfazerUltimaTransferencia(veiculoId: string): Promise<Resultado> {
  const supabase = await createClient()

  const { data: ultima } = await supabase
    .from('veiculo_transferencias')
    .select('cliente_anterior_id, cliente_novo_id')
    .eq('veiculo_id', veiculoId)
    .order('data', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  const { error } = await supabase.rpc('desfazer_ultima_transferencia', { p_veiculo_id: veiculoId })
  if (error) {
    console.error('[desfazerUltimaTransferencia]', error)
    return { ok: false, erro: error.code === 'P0001' ? error.message : 'Erro ao desfazer transferência' }
  }

  revalidarVeiculo(veiculoId, [ultima?.cliente_anterior_id, ultima?.cliente_novo_id])
  return { ok: true }
}
