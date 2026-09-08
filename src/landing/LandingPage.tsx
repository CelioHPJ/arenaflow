import { useEffect } from 'react'
import { Header } from '@/landing/sections/Header'
import { Hero } from '@/landing/sections/Hero'
import { Problema } from '@/landing/sections/Problema'
import { Funcionalidades } from '@/landing/sections/Funcionalidades'
import { ComoFunciona } from '@/landing/sections/ComoFunciona'
import { Calculadora } from '@/landing/sections/Calculadora'
import { Plano } from '@/landing/sections/Plano'
import { Contato } from '@/landing/sections/Contato'
import { Footer } from '@/landing/sections/Footer'

export function LandingPage() {
  useEffect(() => {
    document.title = 'ArenaFlow — sua quadra lotada, sem caderno'
  }, [])

  return (
    <>
      <a
        href="#topo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-s focus:bg-ink focus:px-4 focus:py-2 focus:text-[14px] focus:font-semibold focus:text-bg"
      >
        Pular para o conteúdo
      </a>

      <Header />
      <main>
        <Hero />
        <Problema />
        <Funcionalidades />
        <ComoFunciona />
        <Calculadora />
        <Plano />
        <Contato />
      </main>
      <Footer />
    </>
  )
}
