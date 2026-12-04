'use client'

import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import Logo from './Logo'
import IconeWhatsApp from './IconeWhatsApp'

const LINKS = [
  { href: '#servicos', label: 'Serviços' },
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#contato', label: 'Contato' },
  { href: '#localizacao', label: 'Localização' },
]

export default function Navbar({ waHref }: { waHref: string }) {
  const [rolou, setRolou] = useState(false)
  const [aberto, setAberto] = useState(false)

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 16)

    window.addEventListener('scroll', aoRolar, { passive: true })
    return () => window.removeEventListener('scroll', aoRolar)
  }, [])

  const fundo = rolou || aberto

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        className={`mx-auto max-w-6xl rounded-2xl border transition-all duration-300 ${
          fundo
            ? 'border-white/10 bg-zinc-950/75 shadow-2xl shadow-black/40 backdrop-blur-xl'
            : 'border-transparent bg-transparent'
        }`}
      >
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <a href="#topo" aria-label="Início" onClick={() => setAberto(false)}>
            <Logo />
          </a>

          <ul className="hidden md:flex items-center gap-1">
            {LINKS.map(l => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="rounded-full px-3.5 py-2 text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white transition-colors"
                >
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
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-black hover:brightness-110 transition"
            >
              <IconeWhatsApp className="w-4 h-4" />
              Fale conosco
            </a>
            <button
              type="button"
              onClick={() => setAberto(a => !a)}
              className="md:hidden rounded-xl p-2 text-zinc-200 hover:bg-white/10"
              aria-label={aberto ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={aberto}
            >
              {aberto ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {aberto && (
          <div className="md:hidden border-t border-white/10 px-4 pb-4 pt-2">
            <ul className="flex flex-col">
              {LINKS.map(l => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setAberto(false)}
                    className="block rounded-xl px-3 py-3 text-base font-medium text-zinc-200 hover:bg-white/5"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-semibold text-black"
            >
              <IconeWhatsApp className="w-4 h-4" />
              Chamar no WhatsApp
            </a>
          </div>
        )}
      </nav>
    </header>
  )
}
