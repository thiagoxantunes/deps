'use client'

import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import Logo from './Logo'
import IconeWhatsApp from './IconeWhatsApp'

const LINKS = [
  { href: '#servicos', label: 'Serviços' },
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#contato', label: 'Orçamento' },
  { href: '#localizacao', label: 'Onde estamos' },
]

export default function Navbar({ waHref }: { waHref: string }) {
  const [rolou, setRolou] = useState(false)
  const [aberto, setAberto] = useState(false)

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 40)
    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])

  const destacado = rolou || aberto

  return (
    <header className={`fixed inset-x-0 z-50 px-3 transition-all duration-300 sm:px-6 ${rolou ? 'top-3' : 'top-12'}`}>
      <nav
        className={`mx-auto max-w-6xl rounded-2xl border-[3px] transition-all duration-300 ${
          destacado ? 'border-[#0d0d0d] bg-[#f5f0e6] shadow-[5px_5px_0_#0d0d0d]' : 'border-transparent bg-transparent'
        }`}
      >
        <div className="flex items-center justify-between gap-4 px-3 py-2.5 sm:px-4">
          <a href="#topo" aria-label="Início" onClick={() => setAberto(false)}>
            <Logo />
          </a>

          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map(l => (
              <li key={l.href}>
                <a href={l.href} className="rounded-full px-3.5 py-2 text-sm font-semibold transition-colors hover:bg-[#0d0d0d] hover:text-[#f5f0e6]">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="lp-botao hidden items-center gap-2 rounded-full bg-[#25d366] px-4 py-2 text-sm font-bold sm:inline-flex"
            >
              <IconeWhatsApp className="h-4 w-4" />
              Chamar agora
            </a>
            <button
              type="button"
              onClick={() => setAberto(a => !a)}
              className="rounded-xl border-2 border-[#0d0d0d] bg-[#f5f0e6] p-2 md:hidden"
              aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={aberto}
            >
              {aberto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {aberto && (
          <div className="border-t-[3px] border-[#0d0d0d] px-3 pb-4 pt-2 md:hidden">
            <ul className="flex flex-col">
              {LINKS.map(l => (
                <li key={l.href}>
                  <a href={l.href} onClick={() => setAberto(false)} className="lp-display block py-2.5 text-3xl">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="lp-botao mt-3 flex items-center justify-center gap-2 rounded-xl bg-[#25d366] px-4 py-3 text-sm font-bold"
            >
              <IconeWhatsApp className="h-4 w-4" />
              Chamar no WhatsApp
            </a>
          </div>
        )}
      </nav>
    </header>
  )
}
