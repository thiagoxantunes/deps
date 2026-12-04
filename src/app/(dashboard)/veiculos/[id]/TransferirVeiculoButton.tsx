'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { ArrowRightLeft, UserPlus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import Input from '@/components/ui/Input'
import Select from '@/components/ui/Select'
import Textarea from '@/components/ui/Textarea'
import SearchableSelect from '@/components/ui/SearchableSelect'
import NovoClienteRapidoModal from '@/components/ui/NovoClienteRapidoModal'
import { hojeBR } from '@/utils/data'
import { cn } from '@/utils/cn'
import { transferirVeiculo } from './actions'

interface Props {
  veiculoId: string
  placa: string
  /** Cliente dono atual (null quando o veículo já está com alguém que não é cliente) */
  clienteAtualId: string | null
  servicos: { id: string; label: string }[]
  recorrentesAtivos: number
}

type Recorrentes = 'passar' | 'desativar' | 'manter'

export default function TransferirVeiculoButton({
  veiculoId, placa, clienteAtualId, servicos, recorrentesAtivos,
}: Props) {
  const router = useRouter()
  const [aberto, setAberto] = useState(false)
  const [modalClienteAberto, setModalClienteAberto] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [clientes, setClientes] = useState<{ id: string; nome: string }[]>([])
  const [erros, setErros] = useState<Record<string, string>>({})

  const formInicial = {
    data: hojeBR(),
    ehCliente: true,
    clienteNovoId: '',
    novoDonoNome: '',
    servicoId: '',
    observacoes: '',
    recorrentes: 'passar' as Recorrentes,
  }
  const [form, setForm] = useState(formInicial)

  const abrir = () => {
    setForm({ ...formInicial, data: hojeBR() })
    setErros({})
    setAberto(true)
    createClient().from('clientes').select('id, nome').order('nome')
      .then(({ data }) => { if (data) setClientes(data) })
  }

  const set = <K extends keyof typeof form>(campo: K, valor: (typeof form)[K]) => {
    setForm(prev => ({ ...prev, [campo]: valor }))
    if (erros[campo as string]) setErros(prev => ({ ...prev, [campo]: '' }))
  }

  // "Passar para o novo dono" só faz sentido quando o novo dono é cliente
  const recorrentesEfetivo: Recorrentes =
    !form.ehCliente && form.recorrentes === 'passar' ? 'desativar' : form.recorrentes

  const handleClienteCriado = (novo: { id: string; nome: string }) => {
    setClientes(prev => [...prev, novo].sort((a, b) => a.nome.localeCompare(b.nome)))
    set('clienteNovoId', novo.id)
  }

  const confirmar = async () => {
    const e: Record<string, string> = {}
    if (!form.data) e.data = 'Informe a data'
    if (form.ehCliente && !form.clienteNovoId) e.clienteNovoId = 'Selecione o novo dono'
    if (!form.ehCliente && !form.novoDonoNome.trim()) e.novoDonoNome = 'Informe o nome do novo dono'
    if (Object.keys(e).length) { setErros(e); return }

    setSalvando(true)
    const r = await transferirVeiculo({
      veiculoId,
      data: form.data,
      clienteNovoId: form.ehCliente ? form.clienteNovoId : null,
      novoDonoNome: form.ehCliente ? null : form.novoDonoNome.trim(),
      servicoId: form.servicoId || null,
      observacoes: form.observacoes.trim() || null,
      recorrentes: recorrentesAtivos > 0 ? recorrentesEfetivo : 'manter',
    })
    setSalvando(false)

    if (!r.ok) { toast.error(r.erro); return }
    toast.success('Transferência registrada!')
    setAberto(false)
    router.refresh()
  }

  const opcoesClientes = clientes
    .filter(c => c.id !== clienteAtualId)
    .map(c => ({ value: c.id, label: c.nome }))

  const opcoesRecorrentes: { value: Recorrentes; label: string; desc: string; disabled?: boolean }[] = [
    { value: 'passar', label: 'Passar para o novo dono', desc: 'Os alertas continuam, no nome do novo dono', disabled: !form.ehCliente },
    { value: 'desativar', label: 'Desativar', desc: 'Param os alertas de vencimento' },
    { value: 'manter', label: 'Manter como está', desc: 'Continuam no nome do dono antigo' },
  ]

  return (
    <>
      <Button variant="outline" size="sm" onClick={abrir}>
        <ArrowRightLeft className="w-4 h-4" />
        Transferir
      </Button>

      <Modal isOpen={aberto} onClose={() => !salvando && setAberto(false)} title={`Transferir ${placa}`} size="md">
        <div className="space-y-4">
          <Input
            id="data_transferencia"
            type="date"
            label="Data da transferência *"
            value={form.data}
            onChange={e => set('data', e.target.value)}
            error={erros.data}
          />

          {/* Novo dono */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Novo dono *</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { valor: true, label: 'É cliente' },
                { valor: false, label: 'Não é cliente' },
              ].map(op => (
                <button
                  key={op.label}
                  type="button"
                  onClick={() => set('ehCliente', op.valor)}
                  className={cn(
                    'px-3 py-2 rounded-lg border-2 text-sm font-medium transition-colors',
                    form.ehCliente === op.valor
                      ? 'border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400'
                      : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-300',
                  )}
                >
                  {op.label}
                </button>
              ))}
            </div>

            {form.ehCliente ? (
              <div>
                <div className="flex justify-end mb-1">
                  <button
                    type="button"
                    onClick={() => setModalClienteAberto(true)}
                    className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline font-medium"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    Cadastrar novo
                  </button>
                </div>
                <SearchableSelect
                  id="cliente_novo"
                  options={opcoesClientes}
                  value={form.clienteNovoId}
                  onChange={v => set('clienteNovoId', v)}
                  placeholder="Selecione o novo dono"
                  error={erros.clienteNovoId}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  O veículo passa para a ficha do novo dono. No dono antigo fica o registro da transferência.
                </p>
              </div>
            ) : (
              <Input
                id="novo_dono_nome"
                placeholder="Nome do comprador"
                value={form.novoDonoNome}
                onChange={e => set('novoDonoNome', e.target.value)}
                error={erros.novoDonoNome}
                hint="O veículo continua na ficha do cliente atual, marcado como transferido."
              />
            )}
          </div>

          {servicos.length > 0 && (
            <Select
              id="servico_transferencia"
              label="Serviço da transferência (opcional)"
              placeholder="Nenhum"
              options={servicos.map(s => ({ value: s.id, label: s.label }))}
              value={form.servicoId}
              onChange={e => set('servicoId', e.target.value)}
            />
          )}

          <Textarea
            id="obs_transferencia"
            label="Observações"
            placeholder="Valor da venda, detalhes..."
            rows={2}
            value={form.observacoes}
            onChange={e => set('observacoes', e.target.value)}
          />

          {recorrentesAtivos > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Este veículo tem {recorrentesAtivos} serviço{recorrentesAtivos > 1 ? 's' : ''} recorrente{recorrentesAtivos > 1 ? 's' : ''} ativo{recorrentesAtivos > 1 ? 's' : ''}
              </p>
              {opcoesRecorrentes.map(op => (
                <label
                  key={op.value}
                  className={cn(
                    'flex items-start gap-2 p-2 rounded-lg border cursor-pointer',
                    recorrentesEfetivo === op.value
                      ? 'border-orange-400 bg-orange-50 dark:bg-orange-900/20'
                      : 'border-gray-200 dark:border-gray-600',
                    op.disabled && 'opacity-40 cursor-not-allowed',
                  )}
                >
                  <input
                    type="radio"
                    name="recorrentes"
                    className="mt-1"
                    checked={recorrentesEfetivo === op.value}
                    disabled={op.disabled}
                    onChange={() => set('recorrentes', op.value)}
                  />
                  <span>
                    <span className="block text-sm font-medium text-gray-900 dark:text-white">{op.label}</span>
                    <span className="block text-xs text-gray-500 dark:text-gray-400">{op.desc}</span>
                  </span>
                </label>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={() => setAberto(false)} disabled={salvando}>Cancelar</Button>
            <Button onClick={confirmar} loading={salvando}>
              <ArrowRightLeft className="w-4 h-4" />
              Confirmar transferência
            </Button>
          </div>
        </div>
      </Modal>

      <NovoClienteRapidoModal
        isOpen={modalClienteAberto}
        onClose={() => setModalClienteAberto(false)}
        onClienteCriado={handleClienteCriado}
      />
    </>
  )
}
