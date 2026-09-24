import { Link } from 'react-router-dom'
import { Button } from '@/components/atoms/Button'
import { Logo } from '@/components/atoms/Logo'

export function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bg px-5">
      <div className="w-full max-w-[420px] text-center">
        <Logo className="justify-center" />
        <p className="num mt-10 text-[64px] leading-none font-extrabold tracking-[-0.05em] text-surface-2">
          404
        </p>
        <h1 className="display-sm mt-4 text-[24px] text-ink">
          Esse horário não existe na agenda.
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-2">
          A página que você procurou não está aqui. Talvez o link tenha sido
          copiado pela metade.
        </p>
        <Link to="/" className="mt-8 inline-block">
          <Button>Voltar para o início</Button>
        </Link>
      </div>
    </main>
  )
}
