import { useEffect, useMemo, useState } from 'react'
import {
  CalendarClock,
  ChevronRight,
  CircleCheckBig,
  Clock3,
  TriangleAlert,
  UserRoundX,
  Users,
  Wallet,
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge, type Tom } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { CabecalhoPagina } from '@/components/organisms/CabecalhoPagina'
import { CardResumo } from '@/components/molecules/CardResumo'
import { EstadoVazio } from '@/components/molecules/EstadoVazio'
import { Modal } from '@/components/molecules/Modal'
import { Pills } from '@/components/molecules/Pills'
import { money } from '@/lib/format'
import {
  DIAS_SEMANA,
  hh,
  mesPorExtensoRef,
  rotuloDia,
  hoje,
  mesRef,
} from '@/domain/datas'
import type { Mensalista, StatusFatura } from '@/domain/tipos'
import { faturaDoMes, quadraPorId, useArena } from '@/store/arena'
import { toast } from '@/store/toast'

const SELOS: Record<
  StatusFatura | 'sem' | 'encerrado',
  { tom: Tom; rotulo: string }
> = {
  pago: { tom: 'ok', rotulo: 'Pago' },
  pendente: { tom: 'aviso', rotulo: 'Em aberto' },
  atrasado: { tom: 'atraso', rotulo: 'Atrasado' },
  sem: { tom: 'neutro', rotulo: 'Sem fatura' },
  encerrado: { tom: 'neutro', rotulo: 'Encerrado' },
}

const CATEGORIA = {
  areia: 'Vôlei de areia',
  society: 'Futebol society',
} as const

type Filtro = 'todos' | StatusFatura | 'encerrado'

/** A situação que o selo mostra: plano encerrado vence a fatura do mês. */
function situacao(m: Mensalista): keyof typeof SELOS {
  if (m.status === 'encerrado') return 'encerrado'
  return faturaDoMes(m)?.status ?? 'sem'
}

const COLUNAS =
  'lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(0,1fr)_120px_120px_24px] lg:items-center lg:gap-4'

export function Mensalistas() {
  const estado = useArena((s) => s)
  const encerrarPlano = useArena((s) => s.encerrarPlano)

  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [detalhe, setDetalhe] = useState<Mensalista | null>(null)
  const [encerrando, setEncerrando] = useState<Mensalista | null>(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    document.title = 'Mensalistas · ArenaFlow'
  }, [])

  const ativos = useMemo(
    () => estado.mensalistas.filter((m) => m.status !== 'encerrado'),
    [estado.mensalistas],
  )
  const receita = ativos.reduce((t, m) => t + m.valorMensal, 0)
  const conta = (s: keyof typeof SELOS) =>
    estado.mensalistas.filter((m) => situacao(m) === s).length

  const listados = useMemo(() => {
    const base =
      filtro === 'todos'
        ? estado.mensalistas
        : estado.mensalistas.filter((m) => situacao(m) === filtro)

    // Atrasados primeiro: é o que precisa de cobrança hoje.
    const peso: Record<keyof typeof SELOS, number> = {
      atrasado: 0,
      pendente: 1,
      pago: 2,
      sem: 3,
      encerrado: 4,
    }
    return [...base].sort(
      (a, b) =>
        peso[situacao(a)] - peso[situacao(b)] ||
        a.jogadorNome.localeCompare(b.jogadorNome),
    )
  }, [estado.mensalistas, filtro])

  async function confirmarEncerramento() {
    try {
      if (!encerrando) return
      setSalvando(true)
      await encerrarPlano(encerrando.id)
      setSalvando(false)
      toast.info(
        'Plano encerrado',
        `Os horários de ${encerrando.jogadorNome} voltaram para a agenda.`,
      )
      setEncerrando(null)
      setDetalhe(null)
    } catch {
      toast.danger(
        'Não foi possível salvar',
        'Confira a conexão e tente novamente.',
      )
    } finally {
      setSalvando(false)
    }
  }

  return (
    <>
      <CabecalhoPagina
        titulo="Mensalistas"
        subtitulo="Quem tem horário fixo semanal e como está a mensalidade deste mês."
      />

      <ul className="mt-7 grid gap-px overflow-hidden rounded-l border border-hair bg-hair sm:grid-cols-2 xl:grid-cols-4">
        <CardResumo
          enfase
          icone={Wallet}
          rotulo="Receita mensal"
          valor={money(receita)}
          detalhe={`${ativos.length} ${ativos.length === 1 ? 'plano ativo' : 'planos ativos'} em ${mesPorExtensoRef(mesRef(hoje()))}`}
        />
        <CardResumo
          icone={CircleCheckBig}
          rotulo="Pagos este mês"
          valor={`${conta('pago')}`}
          detalhe="mensalidade quitada"
          tomIcone="bom"
          tomDetalhe="bom"
        />
        <CardResumo
          icone={Clock3}
          rotulo="Em aberto"
          valor={`${conta('pendente')}`}
          detalhe="ainda dentro do prazo"
          tomIcone={conta('pendente') > 0 ? 'aviso' : 'neutro'}
        />
        <CardResumo
          icone={TriangleAlert}
          rotulo="Atrasados"
          valor={`${conta('atrasado')}`}
          detalhe={
            conta('atrasado') > 0
              ? 'precisam de cobrança'
              : 'nenhuma cobrança pendente'
          }
          tomIcone={conta('atrasado') > 0 ? 'ruim' : 'neutro'}
          tomDetalhe={conta('atrasado') > 0 ? 'ruim' : 'bom'}
        />
      </ul>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">
          Planos
        </h2>
        <Pills
          rotulo="Filtrar mensalistas por situação"
          valor={filtro}
          aoEscolher={setFiltro}
          opcoes={[
            {
              valor: 'todos',
              rotulo: 'Todos',
              contador: estado.mensalistas.length,
            },
            { valor: 'pago', rotulo: 'Pagos', contador: conta('pago') },
            {
              valor: 'pendente',
              rotulo: 'Em aberto',
              contador: conta('pendente'),
            },
            {
              valor: 'atrasado',
              rotulo: 'Atrasados',
              contador: conta('atrasado'),
            },
            {
              valor: 'encerrado',
              rotulo: 'Encerrados',
              contador: conta('encerrado'),
            },
          ]}
        />
      </div>

      {listados.length === 0 ? (
        <EstadoVazio
          className="mt-4"
          icone={Users}
          titulo={
            filtro === 'todos'
              ? 'Nenhum mensalista ainda'
              : 'Nada nesta situação'
          }
          texto={
            filtro === 'todos'
              ? 'Quando você aprovar uma solicitação de horário fixo, o jogador aparece nesta lista com o controle de mensalidade.'
              : 'Troque a situação nas abas acima para ver os outros planos.'
          }
        />
      ) : (
        <ul className="mt-4 grid gap-px overflow-hidden rounded-l border border-hair bg-hair">
          <li className={`hidden bg-void px-5 py-3 ${COLUNAS}`}>
            {[
              'Jogador',
              'Quadra',
              'Horário fixo',
              'Mensalidade',
              'Situação',
              '',
            ].map((c, i) => (
              <span
                key={c || `vazio-${i}`}
                className="text-[11.5px] font-semibold text-ink-3"
              >
                {c}
              </span>
            ))}
          </li>

          {listados.map((m) => {
            const quadra = quadraPorId(estado, m.quadraId)
            const selo = SELOS[situacao(m)]
            const encerrado = m.status === 'encerrado'

            return (
              <li key={m.id} className="bg-surface">
                <button
                  onClick={() => setDetalhe(m)}
                  className={`w-full cursor-pointer px-4 py-5 text-left transition-colors duration-200 hover:bg-white/[0.03] sm:px-5 ${COLUNAS}`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Avatar nome={m.jogadorNome} tamanho="sm" />
                    <span className="min-w-0">
                      <span
                        className={`block truncate text-[14.5px] font-semibold tracking-[-0.015em] ${
                          encerrado ? 'text-ink-2' : 'text-ink'
                        }`}
                      >
                        {m.jogadorNome}
                      </span>
                      <span className="num block truncate text-[12px] text-ink-3">
                        {m.telefone}
                      </span>
                    </span>
                  </span>

                  <span className="mt-3 block min-w-0 lg:mt-0">
                    <span className="block truncate text-[13.5px] text-ink-2">
                      {quadra?.nome ?? '—'}
                    </span>
                    <span className="block truncate text-[11.5px] text-ink-3">
                      {quadra ? CATEGORIA[quadra.esporte] : ''}
                    </span>
                  </span>

                  <span className="mt-2 block text-[13.5px] text-ink-2 lg:mt-0">
                    {DIAS_SEMANA[m.diaSemana]}
                    <span className="num"> às {hh(m.hora)}</span>
                  </span>

                  <span className="num mt-2 block text-[14.5px] font-bold tracking-[-0.02em] text-ink lg:mt-0">
                    {money(m.valorMensal)}
                  </span>

                  <span className="mt-3 block lg:mt-0">
                    <Badge tom={selo.tom}>{selo.rotulo}</Badge>
                  </span>

                  <ChevronRight
                    aria-hidden
                    className="hidden size-4 text-ink-3 lg:block"
                  />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {/* ---------- detalhe ---------- */}
      <Modal
        aberto={!!detalhe}
        aoFechar={() => setDetalhe(null)}
        titulo={detalhe?.jogadorNome ?? ''}
        descricao={
          detalhe
            ? `${quadraPorId(estado, detalhe.quadraId)?.nome} · ${DIAS_SEMANA[detalhe.diaSemana]} às ${hh(detalhe.hora)}`
            : ''
        }
        rodape={
          <>
            <Button variant="quiet" onClick={() => setDetalhe(null)}>
              Fechar
            </Button>
            {detalhe?.status !== 'encerrado' && (
              <Button
                variant="danger"
                icon={<UserRoundX aria-hidden className="size-4" />}
                onClick={() => detalhe && setEncerrando(detalhe)}
              >
                Encerrar plano
              </Button>
            )}
          </>
        }
      >
        {detalhe && (
          <>
            <div className="flex items-center gap-3.5">
              <Avatar nome={detalhe.jogadorNome} tamanho="lg" />
              <div className="min-w-0">
                <a
                  href={`tel:${detalhe.telefone.replace(/\D/g, '')}`}
                  className="num block truncate text-[14px] font-semibold text-ink transition-colors hover:text-brand-ink"
                >
                  {detalhe.telefone}
                </a>
                <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-ink-3">
                  <CalendarClock aria-hidden className="size-3.5 shrink-0" />
                  Mensalista desde {mesPorExtensoRef(detalhe.desde.slice(0, 7))}
                </p>
              </div>
              <span className="ml-auto shrink-0">
                <Badge tom={SELOS[situacao(detalhe)].tom}>
                  {SELOS[situacao(detalhe)].rotulo}
                </Badge>
              </span>
            </div>

            <h3 className="mt-7 text-[13px] font-semibold text-ink-3">
              Histórico de pagamentos
            </h3>
            <ul className="mt-3 divide-y divide-hair border-y border-hair">
              {[...detalhe.faturas]
                .sort((a, b) => b.mes.localeCompare(a.mes))
                .map((f) => (
                  <li key={f.id} className="flex items-center gap-3 py-3.5">
                    <div className="min-w-0 flex-1">
                      <p className="text-[13.5px] font-semibold text-ink">
                        {mesPorExtensoRef(f.mes)}
                      </p>
                      {f.pagoEm && (
                        <p className="text-[11.5px] text-ink-3">
                          pago {rotuloDia(f.pagoEm).toLowerCase()}
                        </p>
                      )}
                    </div>
                    <span className="num text-[13.5px] font-semibold text-ink">
                      {money(f.valor)}
                    </span>
                    <Badge tom={SELOS[f.status].tom}>
                      {SELOS[f.status].rotulo}
                    </Badge>
                  </li>
                ))}
            </ul>
          </>
        )}
      </Modal>

      {/* ---------- encerrar ---------- */}
      <Modal
        aberto={!!encerrando}
        aoFechar={() => setEncerrando(null)}
        travado={salvando}
        titulo="Encerrar o plano deste mensalista?"
        descricao="Os horários fixos futuros voltam para a agenda pública."
        rodape={
          <>
            <Button
              variant="quiet"
              onClick={() => setEncerrando(null)}
              disabled={salvando}
            >
              Manter plano
            </Button>
            <Button
              variant="danger"
              loading={salvando}
              onClick={confirmarEncerramento}
            >
              {salvando ? 'Encerrando…' : 'Encerrar plano'}
            </Button>
          </>
        }
      >
        {encerrando && (
          <p className="text-[14.5px] leading-relaxed text-ink-2">
            <span className="font-semibold text-ink">
              {encerrando.jogadorNome}
            </span>{' '}
            perde o horário de {DIAS_SEMANA[encerrando.diaSemana]} às{' '}
            {hh(encerrando.hora)} na{' '}
            {quadraPorId(estado, encerrando.quadraId)?.nome}. As partidas já
            realizadas continuam no histórico, e as faturas passadas não são
            apagadas.
          </p>
        )}
      </Modal>
    </>
  )
}
