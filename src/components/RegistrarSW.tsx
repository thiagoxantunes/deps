'use client'

import { useEffect } from 'react'

/** Registra o service worker do app (só dentro do sistema) */
export default function RegistrarSW() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])
  return null
}
