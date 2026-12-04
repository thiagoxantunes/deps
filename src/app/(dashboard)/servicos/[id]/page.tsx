import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Pencil, User, Car, Calendar, DollarSign, FileText, Paperclip, Clock, CheckCircle, AlertCircle, ArrowRightLeft } from 'lucide-react'
import Button from '@/components/ui/Button'
import { Card, CardTitle } from '@/components/ui/Card'
import { STATUS_LABELS, STATUS_COLORS, PAGAMENTO_STATUS_LABELS, PAGAMENTO_STATUS_COLORS, formatCurrency } from '@/utils/cn'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import AnexosSection from './AnexosSection'
import PDFButton from './PDFButton'
import MarcarPagoButton from './MarcarPagoButton'
import MarcarConcluidoButton from './MarcarConcluidoButton'
import ExcluirServicoButton from './ExcluirServicoButton'
import WhatsAppServicoButton from '@/components/ui/WhatsAppServicoButton'
import TransferirVeiculoButton from '../../veiculos/[id]/TransferirVeiculoButton'
import { dataBR } from '@/utils/data'

const PAGAMENTO_ICONS = {
  pago: CheckCircle,
  a_receber: Clock,
  pendente: AlertCircle,
}

export default async function ServicoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: servico }, { data: anexos }] = await Promise.all([
    supabase.from('servicos')
      .select('*, cliente:clientes(id, nome, telefone, cpf_cnpj), veiculo:veiculos(id, placa, marca, modelo, ano), conta:contas_recebimento(id, nome)')
      .eq('id', id).single(),
    supabase.from('anexos').select('*').eq('servico_id', id).order('created_at'),
  ])

  if (!servico) notFound()

  const cliente = servico.cliente as { id: string; nome: string; telefone: string; cpf_cnpj: string } | null
  const veiculo = servico.veiculo as { id: string; placa: string; marca: string; modelo: string; ano: number } | null
  const conta = servico.conta as { id: string; nome: string } | null

  // Serviço de transferência concluído com veículo e ainda sem transferência registrada:
  // oferece registrar a transferência já preenchida
  let ofertaTransferencia: { clienteAtualId: string | null; recorrentes: number } | null = null
  if (
    servico.status === 'concluido' &&
    veiculo &&
    /transfer[eê]ncia de propriedade/i.test(servico.tipo_servico)
  ) {
    const [{ data: v }, { count: jaRegistradas, error: erroTransf }, { count: recorrentes }] = await Promise.all([
      supabase.from('veiculos').select('cliente_id, status_veiculo').eq('id', veiculo.id).single(),
      supabase.from('veiculo_transferencias').select('id', { count: 'exact', head: true }).eq('servico_id', id),
      supabase.from('servicos_recorrentes').select('id', { count: 'exact', head: true })
        .eq('veiculo_id', veiculo.id).eq('ativo', true),
    ])
    if (v && !erroTransf && !jaRegistradas) {
      ofertaTransferencia = {
        clienteAtualId: v.status_veiculo === 'transferido' ? null : v.cliente_id,
        recorrentes: recorrentes || 0,
      }
    }
  }

  const PagIcon = PAGAMENTO_ICONS[servico.pagamento_status as keyof typeof PAGAMENTO_ICONS] || AlertCircle

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link href="/servicos" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 mt-1">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{servico.tipo_servico}</h1>
              <span className={`text-sm px-3 py-1 rounded-full font-medium ${STATUS_COLORS[servico.status]}`}>
                {STATUS_LABELS[servico.status]}
              </span>
            </div>
            {cliente && (
              <Link href={`/clientes/${cliente.id}`} className="text-blue-600 dark:text-blue-400 hover:underline text-sm mt-1 block">
                {cliente.nome}
              </Link>
            )}
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {cliente && (
            <WhatsAppServicoButton
              cliente={{ id: cliente.id, nome: cliente.nome, telefone: cliente.telefone }}
              contexto={{
                servicoId: id,
                tipoServico: servico.tipo_servico,
                valor: servico.valor,
                placa: veiculo?.placa,
                comprovanteUrl: servico.comprovante_url,
              }}
            />
          )}
          {cliente && (
            <PDFButton
              servicoId={id}
              servico={{
                tipo_servico: servico.tipo_servico,
                descricao: servico.descricao,
                data_inicio: servico.data_inicio,
                data_conclusao: servico.data_conclusao,
                status: servico.status,
                valor: servico.valor,
                conta_nome: conta?.nome ?? null,
              }}
              cliente={{
                nome: cliente.nome,
                cpf_cnpj: cliente.cpf_cnpj,
                telefone: cliente.telefone,
              }}
              comprovanteUrl={servico.comprovante_url}
            />
          )}
          <Link href={`/servicos/${id}/editar`}>
            <Button variant="outline" size="sm">
              <Pencil className="w-4 h-4" />
              Editar
            </Button>
          </Link>
          <ExcluirServicoButton servicoId={id} />
        </div>
      </div>

      {/* Banner: status do serviço (sempre visível) */}
      <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border ${
        servico.status === 'concluido'
          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
          : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
      }`}>
        <div className="flex items-center gap-3">
          <CheckCircle className={`w-5 h-5 flex-shrink-0 ${servico.status === 'concluido' ? 'text-green-600 dark:text-green-400' : 'text-blue-600 dark:text-blue-400'}`} />
          <div>
            <p className={`font-semibold text-sm ${servico.status === 'concluido' ? 'text-green-800 dark:text-green-200' : 'text-blue-800 dark:text-blue-200'}`}>
              {servico.status === 'concluido' ? 'Serviço concluído' : 'Serviço em andamento'}
            </p>
            <p className={`text-xs ${servico.status === 'concluido' ? 'text-green-600 dark:text-green-400' : 'text-blue-600 dark:text-blue-400'}`}>
              {servico.status === 'concluido' ? 'Clique para desfazer a conclusão.' : 'Marque como concluído quando finalizar o atendimento.'}
            </p>
          </div>
        </div>
        <MarcarConcluidoButton servicoId={id} concluido={servico.status === 'concluido'} />
      </div>

      {/* Banner: registrar a transferência do veículo */}
      {ofertaTransferencia && veiculo && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800">
          <div className="flex items-center gap-3">
            <ArrowRightLeft className="w-5 h-5 flex-shrink-0 text-orange-600 dark:text-orange-400" />
            <div>
              <p className="font-semibold text-sm text-orange-800 dark:text-orange-200">
                Registrar a transferência do veículo {veiculo.placa}?
              </p>
              <p className="text-xs text-orange-700 dark:text-orange-300">
                O serviço foi concluído. Registre o novo dono para manter o histórico do veículo.
              </p>
            </div>
          </div>
          <TransferirVeiculoButton
            veiculoId={veiculo.id}
            placa={veiculo.placa}
            clienteAtualId={ofertaTransferencia.clienteAtualId}
            recorrentesAtivos={ofertaTransferencia.recorrentes}
            servicos={[{ id, label: `${servico.tipo_servico} — ${dataBR(servico.data_inicio)}` }]}
            inicial={{ servicoId: id, data: servico.data_conclusao || undefined, clienteNovoId: servico.cliente_id }}
            rotulo="Registrar transferência"
          />
        </div>
      )}

      {/* Banner: status do pagamento (sempre visível) */}
      <div className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl border ${
        servico.pagamento_status === 'pago'
          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
          : 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
      }`}>
        <div className="flex items-center gap-3">
          {servico.pagamento_status === 'pago' ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0 text-green-600 dark:text-green-400" />
          ) : (
            <Clock className="w-5 h-5 flex-shrink-0 text-orange-600 dark:text-orange-400" />
          )}
          <div>
            <p className={`font-semibold text-sm ${servico.pagamento_status === 'pago' ? 'text-green-800 dark:text-green-200' : 'text-orange-800 dark:text-orange-200'}`}>
              {servico.pagamento_status === 'pago' ? 'Pagamento recebido' : 'Pagamento pendente'}
            </p>
            <p className={`text-xs ${servico.pagamento_status === 'pago' ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
              {servico.pagamento_status === 'pago'
                ? `Clique para desfazer o pagamento${servico.valor ? ` de ${formatCurrency(servico.valor)}` : ''}.`
                : `Cliente ainda não efetuou o pagamento${servico.valor ? ` de ${formatCurrency(servico.valor)}` : ''}.`}
            </p>
          </div>
        </div>
        <MarcarPagoButton servicoId={id} pago={servico.pagamento_status === 'pago'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Info */}
        <div className="space-y-4">
          <Card>
            <CardTitle className="mb-4">Informações</CardTitle>
            <div className="space-y-4">
              {cliente && (
                <div className="flex items-start gap-3">
                  <User className="w-4 h-4 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Cliente</p>
                    <Link href={`/clientes/${cliente.id}`} className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
                      {cliente.nome}
                    </Link>
                  </div>
                </div>
              )}
              {veiculo && (
                <div className="flex items-start gap-3">
                  <Car className="w-4 h-4 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Veículo</p>
                    <Link href={`/veiculos/${veiculo.id}`} className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
                      {veiculo.placa} — {veiculo.marca} {veiculo.modelo} {veiculo.ano}
                    </Link>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Período</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {format(new Date(servico.data_inicio), "dd/MM/yyyy", { locale: ptBR })}
                    {servico.data_conclusao
                      ? ` → ${format(new Date(servico.data_conclusao), "dd/MM/yyyy", { locale: ptBR })}`
                      : ' → Em aberto'}
                  </p>
                </div>
              </div>

              {/* Pagamento */}
              <div className="flex items-start gap-3">
                <DollarSign className="w-4 h-4 text-gray-400 mt-0.5" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500 dark:text-gray-400">Financeiro</p>
                  {servico.valor ? (
                    <p className="text-sm font-bold text-gray-900 dark:text-white">
                      {formatCurrency(servico.valor)}
                    </p>
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400">Sem valor</p>
                  )}
                  {conta && (
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {conta.nome}
                    </p>
                  )}
                  <div className="mt-2">
                    <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${PAGAMENTO_STATUS_COLORS[servico.pagamento_status]}`}>
                      <PagIcon className="w-3.5 h-3.5" />
                      {PAGAMENTO_STATUS_LABELS[servico.pagamento_status]}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Descrição e Anexos */}
        <div className="lg:col-span-2 space-y-6">
          {servico.descricao && (
            <Card>
              <div className="flex items-center gap-2 mb-3">
                <FileText className="w-4 h-4 text-gray-400" />
                <CardTitle>Descrição</CardTitle>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                {servico.descricao}
              </p>
            </Card>
          )}

          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Paperclip className="w-4 h-4 text-gray-400" />
              <CardTitle>Anexos do Serviço</CardTitle>
            </div>
            <AnexosSection servicoId={id} anexos={anexos || []} />
          </Card>
        </div>
      </div>
    </div>
  )
}
