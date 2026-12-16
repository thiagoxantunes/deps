'use client'

import { useState, useSyncExternalStore } from 'react'
import { Download, Share, SquarePlus, X } from 'lucide-react'
import toast from 'react-hot-toast'
import Modal from '@/components/ui/Modal'
import {
  assinarInstalar, instalarApp, situacaoInstalar, situacaoInstalarServidor,
} from '@/lib/instalarApp'

const CHAVE_DISPENSADO = 'instalar-app-dispensado-ate'
const EVENTO_DISPENSADO = 'instalar-app-dispensado'
const DIAS_SEM_AVISO = 30

function assinarDispensado(callback: () => void) {
  window.addEventListener(EVENTO_DISPENSADO, callback)
  window.addEventListener('storage', callback)
  return () => {
    window.removeEventListener(EVENTO_DISPENSADO, callback)
    window.removeEventListener('storage', callback)
  }
}

function avisoDispensado() {
  return Number(localStorage.getItem(CHAVE_DISPENSADO) || 0) > Date.now()
}

function useInstalar() {
  const situacao = useSyncExternalStore(assinarInstalar, situacaoInstalar, situacaoInstalarServidor)
  const [passoAPasso, setPassoAPasso] = useState(false)

  const instalar = async () => {
    if (situacao === 'ios') {
      setPassoAPasso(true)
      return
    }
    if (await instalarApp()) toast.success('Aplicativo instalado!')
  }

  const modal = (
    <Modal isOpen={passoAPasso} onClose={() => setPassoAPasso(false)} title="Instalar no iPhone" size="sm">
      <ol className="space-y-4 text-sm text-gray-700 dark:text-gray-300">
        <li className="flex items-start gap-3">
          <span className="w-6 h-6 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">1</span>
          <span>
            Toque em <strong>Compartilhar</strong>{' '}
            <Share className="inline w-4 h-4 -mt-1 text-blue-500" aria-hidden />{' '}
            na barra do Safari (embaixo ou no topo da tela).
          </span>
        </li>
        <li className="flex items-start gap-3">
          <span className="w-6 h-6 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">2</span>
          <span>
            Role e toque em <strong>Adicionar à Tela de Início</strong>{' '}
            <SquarePlus className="inline w-4 h-4 -mt-1" aria-hidden />.
          </span>
        </li>
        <li className="flex items-start gap-3">
          <span className="w-6 h-6 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">3</span>
          <span>Toque em <strong>Adicionar</strong>. O ícone do Despachante aparece junto dos outros apps.</span>
        </li>
      </ol>
    </Modal>
  )

  return { situacao, instalar, modal }
}

/** Botão "Instalar aplicativo" do menu lateral (some quando já está instalado) */
export function BotaoInstalarApp({ aoClicar }: { aoClicar?: () => void }) {
  const { situacao, instalar, modal } = useInstalar()
  if (situacao === 'nada') return null

  return (
    <>
      <button
        onClick={() => { aoClicar?.(); instalar() }}
        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 w-full transition-colors"
      >
        <Download className="w-5 h-5" />
        Instalar aplicativo
      </button>
      {modal}
    </>
  )
}

/** Aviso flutuante oferecendo a instalação; "Agora não" esconde por 30 dias */
export function AvisoInstalarApp() {
  const { situacao, instalar, modal } = useInstalar()
  const dispensado = useSyncExternalStore(assinarDispensado, avisoDispensado, () => true)

  const dispensar = () => {
    localStorage.setItem(CHAVE_DISPENSADO, String(Date.now() + DIAS_SEM_AVISO * 86_400_000))
    window.dispatchEvent(new Event(EVENTO_DISPENSADO))
  }

  if (situacao === 'nada') return null

  return (
    <>
      {!dispensado && (
        <div className="fixed z-50 bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:w-96 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-xl p-4 flex items-start gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon-96.png" alt="" className="w-12 h-12 rounded-xl flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-sm text-gray-900 dark:text-white">Instale o aplicativo</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Abra o sistema direto pelo ícone, em tela cheia, no {situacao === 'ios' ? 'iPhone' : 'computador ou celular'}.
            </p>
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => { instalar(); if (situacao !== 'ios') dispensar() }}
                className="px-3 py-1.5 rounded-lg bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Instalar
              </button>
              <button
                onClick={dispensar}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                Agora não
              </button>
            </div>
          </div>
          <button onClick={dispensar} aria-label="Fechar" className="p-1 -m-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {modal}
    </>
  )
}
