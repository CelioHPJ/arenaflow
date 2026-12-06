import { useEffect, useState } from 'react'
import { Header } from '@/components/organisms/landing/Header'
import { Hero } from '@/components/organisms/landing/Hero'
import { Problema } from '@/components/organisms/landing/Problema'
import { Funcionalidades } from '@/components/organisms/landing/Funcionalidades'
import { ComoFunciona } from '@/components/organisms/landing/ComoFunciona'
import { Calculadora } from '@/components/organisms/landing/Calculadora'
import { Plano } from '@/components/organisms/landing/Plano'
import { Contato } from '@/components/organisms/landing/Contato'
import type { PlanoId } from '@/data/landing'
import { Footer } from '@/components/organisms/landing/Footer'

export function LandingPage() {
  const [planoInteresse, setPlanoInteresse] = useState<PlanoId | ''>('')
  useEffect(() => {
    document.title = 'ArenaFlow — reservas e gestão para sua arena'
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
        <Plano onEscolher={setPlanoInteresse} />
        <Contato
          planoInteresse={planoInteresse}
          onMudarPlano={setPlanoInteresse}
        />
      </main>
      <Footer />
    </>
  )
}
