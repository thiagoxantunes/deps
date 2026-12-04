'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { Undo2 } from 'lucide-react'
import ConfirmComSenhaDialog from '@/components/ui/ConfirmComSenhaDialog'
import { desfazerUltimaTransferencia } from './actions'

export default function DesfazerTransferenciaButton({ veiculoId, descricao }: { veiculoId: string; descricao: string }) {
  const router = useRouter()
  const [aberto, setAberto] = useState(false)
  const [salvando, setSalvando] = useState(false)

  const confirmar = async () => {
    setSalvando(true)
    const r = await desfazerUltimaTransferencia(veiculoId)
    setSalvando(false)
    if (!r.ok) { toast.error(r.erro); return }
    toast.success('Transferência desfeita.')
    setAberto(false)
    router.refresh()
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 dark:hover:text-red-400"
      >
        <Undo2 className="w-3.5 h-3.5" />
        Desfazer última transferência
      </button>
      <ConfirmComSenhaDialog
        isOpen={aberto}
        onClose={() => setAberto(false)}
        onConfirm={confirmar}
        loading={salvando}
        title="Desfazer transferência"
        message={`${descricao} O veículo volta para o dono anterior. Serviços recorrentes que foram passados ou desativados não voltam sozinhos.`}
        confirmLabel="Desfazer"
      />
    </>
  )
}
