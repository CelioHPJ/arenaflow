import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { EstadoVazio } from '@/components/molecules/EstadoVazio'
import { cn } from '@/lib/cn'
import { livresHoje, useArena } from '@/store/arena'
import type { Esporte } from '@/domain/tipos'
import { ESTABELECIMENTO } from '@/mock/seed'
import { CardQuadra } from '@/components/organisms/CardQuadra'

type Filtro = 'todos' | Esporte

const filtros: { id: Filtro; rotulo: string }[] = [
  { id: 'todos', rotulo: 'Todas' },
  { id: 'areia', rotulo: 'Vôlei de areia' },
  { id: 'society', rotulo: 'Society' },
]

export function Reservar() {
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const estado = useArena((s) => s)
  const quadras = estado.quadras
  // A vitrine mora tanto no link público `/reservar` quanto na área logada
  // `/app/reservar` — os links para a quadra precisam respeitar de onde veio.
  const location = useLocation()
  const base = location.pathname.startsWith('/app') ? '/app' : ''

  useEffect(() => {
    document.title = 'Reservar · ArenaFlow'
  }, [])

  const visiveis = useMemo(() => {
    const lista =
      filtro === 'todos' ? quadras : quadras.filter((q) => q.esporte === filtro)
    // Quadra pausada vai para o fim: existe, mas não é o que a pessoa quer ver.
    return [...lista].sort((a, b) => Number(b.ativa) - Number(a.ativa))
  }, [quadras, filtro])

  return (
    <>
      <header>
        <h1 className="display-sm text-[26px] text-ink sm:text-[30px]">
          Onde você joga hoje?
        </h1>
        <p className="mt-2 text-[14.5px] text-ink-2">
          {ESTABELECIMENTO.nome} · {ESTABELECIMENTO.cidade}
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Filtrar por esporte"
        className="mt-6 flex gap-2 overflow-x-auto pb-1"
      >
        {filtros.map((f) => {
          const ativo = f.id === filtro
          return (
            <button
              key={f.id}
              role="tab"
              aria-selected={ativo}
              onClick={() => setFiltro(f.id)}
              className={cn(
                'shrink-0 cursor-pointer rounded-full border px-4 py-2 text-[13.5px] font-semibold transition-all duration-200 ease-out-quint',
                ativo
                  ? 'border-brand bg-brand text-white'
                  : 'border-hair text-ink-2 hover:border-hair-2 hover:text-ink',
              )}
            >
              {f.rotulo}
            </button>
          )
        })}
      </div>

      {visiveis.length === 0 ? (
        <EstadoVazio
          className="mt-8"
          icone={SearchX}
          titulo="Nenhuma quadra desse tipo"
          texto="A arena ainda não tem quadra cadastrada para esse esporte. Veja as outras opções disponíveis."
          acao={
            <Button variant="line" onClick={() => setFiltro('todos')}>
              Ver todas as quadras
            </Button>
          }
        />
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visiveis.map((q) => (
            <CardQuadra
              key={q.id}
              quadra={q}
              livres={livresHoje(estado, q.id)}
              base={base}
            />
          ))}
        </ul>
      )}
    </>
  )
}
