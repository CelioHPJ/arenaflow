import { useEffect, useMemo, useState } from 'react'
import {
  CalendarCheck,
  Phone,
  Receipt,
  Search,
  UserRoundCheck,
  Users,
  X,
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge, type Tom } from '@/components/atoms/Badge'
import { CabecalhoPagina } from '@/components/organisms/CabecalhoPagina'
import { CardResumo } from '@/components/molecules/CardResumo'
import { EstadoVazio } from '@/components/molecules/EstadoVazio'
import { Pills } from '@/components/molecules/Pills'
import { cn } from '@/lib/cn'
import { money } from '@/lib/format'
import { diasAte, hoje, iso, jaPassou, rotuloDia, somaDias } from '@/domain/datas'
import { quadraPorId, reservaVale, useArena } from '@/store/arena'
import type { Arena } from '@/store/arena'

type Filtro = 'todos' | 'mensalistas' | 'avulsos' | 'ativos'

interface Cliente {
  id: string
  nome: string
  telefone?: string
  mensalista: boolean
  reservas: number
  gasto: number
  /** ISO da última partida **já realizada** — reserva futura não conta como
   *  atividade: mensalista tem horário marcado 8 semanas à frente. */
  ultima?: string
  /** ISO da próxima reserva ainda por acontecer. */
  proxima?: string
  /** Quadra em que mais joga. */
  preferida?: string
}

/**
 * O diretório de clientes é derivado, não guardado: junta quem já reservou,
 * quem é mensalista, quem pediu horário fixo e quem está no cadastro. Assim a
 * lista reflete o movimento real da arena sem duplicar dado em lugar nenhum.
 */
function diretorio(estado: Arena): Cliente[] {
  const mapa = new Map<string, Cliente>()

  const garante = (id: string, nome: string) => {
    let c = mapa.get(id)
    if (!c) {
      c = { id, nome, mensalista: false, reservas: 0, gasto: 0 }
      mapa.set(id, c)
    }
    return c
  }

  const porQuadra = new Map<string, Map<string, number>>()

  for (const r of estado.reservas) {
    if (!reservaVale(r)) continue
    const c = garante(r.jogadorId, r.jogadorNome)
    c.reservas += 1
    if (jaPassou(r.data, r.hora)) {
      c.gasto += r.valor
      if (!c.ultima || r.data > c.ultima) c.ultima = r.data
    } else if (!c.proxima || r.data < c.proxima) {
      c.proxima = r.data
    }

    const contagem = porQuadra.get(r.jogadorId) ?? new Map()
    contagem.set(r.quadraId, (contagem.get(r.quadraId) ?? 0) + 1)
    porQuadra.set(r.jogadorId, contagem)
  }

  for (const u of estado.clientes) {
    const c = garante(u.id, u.nome)
    if (u.telefone) c.telefone = u.telefone
  }

  for (const m of estado.mensalistas) {
    const c = garante(m.jogadorId, m.jogadorNome)
    c.telefone ??= m.telefone
    if (m.status !== 'encerrado') c.mensalista = true
  }

  for (const s of estado.solicitacoes) {
    const c = garante(s.jogadorId, s.jogadorNome)
    c.telefone ??= s.telefone
  }

  for (const [id, contagem] of porQuadra) {
    const melhor = [...contagem.entries()].sort((a, b) => b[1] - a[1])[0]
    const c = mapa.get(id)
    if (c && melhor) c.preferida = quadraPorId(estado, melhor[0])?.nome
  }

  return [...mapa.values()]
}

const SELO = (c: Cliente, ativo: boolean): { tom: Tom; rotulo: string } =>
  c.mensalista
    ? { tom: 'marca', rotulo: 'Mensalista' }
    : ativo
      ? { tom: 'ok', rotulo: 'Ativo' }
      : { tom: 'neutro', rotulo: 'Avulso' }

/** Sem acento e em minúscula — para a busca não depender de digitar "ê". */
const chave = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const COLUNAS =
  'lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1.1fr)_110px_92px_130px_130px] lg:items-center lg:gap-4'

export function Clientes() {
  const estado = useArena((s) => s)
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [busca, setBusca] = useState('')

  useEffect(() => {
    document.title = 'Clientes · ArenaFlow'
  }, [])

  const todos = useMemo(() => diretorio(estado), [estado])

  const seteDiasAtras = iso(somaDias(hoje(), -7))
  const ehAtivo = (c: Cliente) => !!c.ultima && c.ultima >= seteDiasAtras

  const mensalistas = todos.filter((c) => c.mensalista).length
  const ativos = todos.filter(ehAtivo).length
  const comContato = todos.filter((c) => c.telefone).length
  const totalReservas = todos.reduce((t, c) => t + c.reservas, 0)
  const totalGasto = todos.reduce((t, c) => t + c.gasto, 0)
  const ticket = totalReservas ? totalGasto / totalReservas : 0

  const listados = useMemo(() => {
    const termo = chave(busca.trim())
    return todos
      .filter((c) => {
        if (filtro === 'mensalistas' && !c.mensalista) return false
        if (filtro === 'avulsos' && c.mensalista) return false
        const ativo = !!c.ultima && c.ultima >= seteDiasAtras
        if (filtro === 'ativos' && !ativo) return false
        if (!termo) return true
        return (
          chave(c.nome).includes(termo) ||
          (c.telefone ? chave(c.telefone).includes(termo) : false)
        )
      })
      .sort((a, b) => b.reservas - a.reservas || a.nome.localeCompare(b.nome))
  }, [todos, filtro, busca, seteDiasAtras])

  return (
    <>
      <CabecalhoPagina
        titulo="Clientes"
        subtitulo="Todo mundo que já jogou na arena, quanto cada um trouxe de receita e quem anda sumido."
      />

      <ul className="mt-7 grid gap-px overflow-hidden rounded-l border border-hair bg-hair sm:grid-cols-2 xl:grid-cols-4">
        <CardResumo
          enfase
          icone={Users}
          rotulo="Total de clientes"
          valor={`${todos.length}`}
          detalhe={`${comContato} com WhatsApp no cadastro`}
        />
        <CardResumo
          icone={UserRoundCheck}
          rotulo="Mensalistas"
          valor={`${mensalistas}`}
          detalhe="com horário fixo semanal"
          tomIcone="marca"
        />
        <CardResumo
          icone={CalendarCheck}
          rotulo="Ativos na semana"
          valor={`${ativos}`}
          detalhe="jogaram nos últimos 7 dias"
          tomDetalhe={ativos > 0 ? 'bom' : 'neutro'}
          tomIcone={ativos > 0 ? 'bom' : 'neutro'}
        />
        <CardResumo
          icone={Receipt}
          rotulo="Ticket médio"
          valor={money(ticket)}
          detalhe="por partida já realizada"
        />
      </ul>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-[280px]">
          <Search
            aria-hidden
            strokeWidth={1.8}
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-3"
          />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome ou WhatsApp"
            aria-label="Buscar cliente"
            className={cn(
              'h-10 w-full rounded-full border border-hair bg-surface pr-10 pl-10 text-[13.5px] text-ink',
              'placeholder:text-ink-2 transition-[border-color,box-shadow] duration-200',
              'focus:border-brand-hi focus:ring-3 focus:ring-brand/25 focus:outline-none',
              '[&::-webkit-search-cancel-button]:hidden',
            )}
          />
          {busca && (
            <button
              type="button"
              aria-label="Limpar busca"
              onClick={() => setBusca('')}
              className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-ink-3 transition-colors hover:bg-white/6 hover:text-ink"
            >
              <X aria-hidden className="size-4" />
            </button>
          )}
        </div>

        <Pills
          rotulo="Filtrar clientes"
          valor={filtro}
          aoEscolher={setFiltro}
          opcoes={[
            { valor: 'todos', rotulo: 'Todos', contador: todos.length },
            { valor: 'mensalistas', rotulo: 'Mensalistas', contador: mensalistas },
            {
              valor: 'avulsos',
              rotulo: 'Avulsos',
              contador: todos.length - mensalistas,
            },
            { valor: 'ativos', rotulo: 'Ativos', contador: ativos },
          ]}
        />
      </div>

      {listados.length === 0 ? (
        <EstadoVazio
          className="mt-4"
          icone={Users}
          titulo={busca ? 'Ninguém com esse nome' : 'Nada nesta situação'}
          texto={
            busca
              ? `Nenhum cliente combina com "${busca.trim()}". Confira a grafia ou tente pelo WhatsApp.`
              : 'Troque o filtro nas abas acima para ver os outros clientes.'
          }
        />
      ) : (
        <ul className="mt-4 grid gap-px overflow-hidden rounded-l border border-hair bg-hair">
          <li className={`hidden bg-void px-5 py-3 ${COLUNAS}`}>
            {[
              'Cliente',
              'Joga mais em',
              'Situação',
              'Reservas',
              'Receita gerada',
              'Última partida',
            ].map((c) => (
              <span key={c} className="text-[11.5px] font-semibold text-ink-3">
                {c}
              </span>
            ))}
          </li>

          {listados.map((c) => {
            const ativo = ehAtivo(c)
            const selo = SELO(c, ativo)
            const dias = c.ultima ? diasAte(c.ultima) : undefined

            return (
              <li
                key={c.id}
                className={`bg-surface px-4 py-5 transition-colors duration-200 hover:bg-white/[0.025] sm:px-5 ${COLUNAS}`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar nome={c.nome} tamanho="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-[14.5px] font-semibold tracking-[-0.015em] text-ink">
                      {c.nome}
                    </p>
                    {c.telefone ? (
                      <a
                        href={`tel:${c.telefone.replace(/\D/g, '')}`}
                        className="num mt-0.5 inline-flex items-center gap-1.5 truncate text-[12px] text-ink-3 transition-colors hover:text-ink-2"
                      >
                        <Phone aria-hidden className="size-3 shrink-0" />
                        {c.telefone}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-[12px] text-ink-3">
                        sem WhatsApp no cadastro
                      </p>
                    )}
                  </div>
                </div>

                <p className="mt-3 truncate text-[13.5px] text-ink-2 lg:mt-0">
                  {c.preferida ?? '—'}
                </p>

                <p className="mt-3 lg:mt-0">
                  <Badge tom={selo.tom}>{selo.rotulo}</Badge>
                </p>

                <p className="num mt-3 text-[14px] font-semibold text-ink lg:mt-0">
                  {c.reservas}
                  <span className="text-[12px] font-normal text-ink-3 lg:hidden">
                    {' '}
                    reservas
                  </span>
                </p>

                <p className="num mt-2 text-[14.5px] font-bold tracking-[-0.02em] text-ink lg:mt-0">
                  {money(c.gasto)}
                </p>

                <p className="mt-2 text-[13px] text-ink-2 lg:mt-0">
                  {c.ultima ? rotuloDia(c.ultima) : (
                    <span className="text-ink-3">ainda não jogou</span>
                  )}
                  {/* Quem já tem horário marcado não está sumido — o aviso de
                      ausência só faz sentido para quem não vai voltar. */}
                  {c.proxima ? (
                    <span className="block text-[11.5px] text-brand-ink">
                      volta {rotuloDia(c.proxima).toLowerCase()}
                    </span>
                  ) : (
                    dias !== undefined &&
                    dias < -14 && (
                      <span className="block text-[11.5px] text-warn-ink">
                        sumido há {Math.abs(dias)} dias
                      </span>
                    )
                  )}
                </p>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
