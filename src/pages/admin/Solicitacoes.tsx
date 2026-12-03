import { useEffect, useMemo, useState } from 'react'
import {
  CalendarClock,
  Check,
  CircleCheckBig,
  CircleSlash2,
  Inbox,
  Phone,
  TrendingUp,
  TriangleAlert,
} from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Badge, type Tom } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { CabecalhoPagina } from '@/components/organisms/CabecalhoPagina'
import { Campo } from '@/components/molecules/Campo'
import { CardResumo } from '@/components/molecules/CardResumo'
import { EstadoVazio } from '@/components/molecules/EstadoVazio'
import { Modal } from '@/components/molecules/Modal'
import { Pills } from '@/components/molecules/Pills'
import { money } from '@/lib/format'
import {
  DIAS_SEMANA,
  hh,
  hoje,
  iso,
  proximoDiaSemana,
  rotuloDia,
} from '@/domain/datas'
import type { Slot, Solicitacao, StatusSolicitacao } from '@/domain/tipos'
import { quadraPorId, slotsDoDia, useArena } from '@/store/arena'
import type { Arena } from '@/store/arena'
import { toast } from '@/store/toast'

const SELOS: Record<StatusSolicitacao, { tom: Tom; rotulo: string }> = {
  pendente: { tom: 'aviso', rotulo: 'Aguardando' },
  aprovada: { tom: 'ok', rotulo: 'Aprovada' },
  recusada: { tom: 'atraso', rotulo: 'Recusada' },
}

type Filtro = 'todas' | StatusSolicitacao

/** O horário pedido está mesmo livre na próxima ocorrência? */
function conflito(estado: Arena, s: Solicitacao): Slot | null {
  const data = iso(proximoDiaSemana(hoje(), s.diaSemana))
  const slot = slotsDoDia(estado, s.quadraId, data).find(
    (x) => x.hora === s.hora,
  )
  if (!slot) return null
  return slot.estado === 'livre' || slot.estado === 'passou' ? null : slot
}

const mensalidade = (estado: Arena, s: Solicitacao) =>
  (quadraPorId(estado, s.quadraId)?.precoHora ?? 0) * 4

export function Solicitacoes() {
  const estado = useArena((s) => s)
  const aprovar = useArena((s) => s.aprovarSolicitacao)
  const recusar = useArena((s) => s.recusarSolicitacao)

  const [filtro, setFiltro] = useState<Filtro>('todas')
  const [aprovando, setAprovando] = useState<Solicitacao | null>(null)
  const [recusando, setRecusando] = useState<Solicitacao | null>(null)
  const [motivo, setMotivo] = useState('')
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    document.title = 'Solicitações · ArenaFlow'
  }, [])

  const contagem = (s: StatusSolicitacao) =>
    estado.solicitacoes.filter((x) => x.status === s).length

  const pendentes = useMemo(
    () => estado.solicitacoes.filter((s) => s.status === 'pendente'),
    [estado.solicitacoes],
  )
  const emConflito = pendentes.filter((s) => conflito(estado, s)).length
  const potencial = pendentes.reduce((t, s) => t + mensalidade(estado, s), 0)

  /* Uma lista só, com o que espera resposta sempre no topo. */
  const listadas = useMemo(() => {
    const base =
      filtro === 'todas'
        ? estado.solicitacoes
        : estado.solicitacoes.filter((s) => s.status === filtro)
    return [...base].sort((a, b) => {
      if (a.status !== b.status) {
        if (a.status === 'pendente') return -1
        if (b.status === 'pendente') return 1
      }
      return b.criadaEm.localeCompare(a.criadaEm)
    })
  }, [estado.solicitacoes, filtro])

  async function confirmarAprovacao() {
    try {
      if (!aprovando) return
      setSalvando(true)
      await aprovar(aprovando.id)
      setSalvando(false)
      toast.ok(
        'Mensalista aprovado',
        `${aprovando.jogadorNome} agora tem ${DIAS_SEMANA[aprovando.diaSemana]} às ${hh(aprovando.hora)} reservado.`,
      )
      setAprovando(null)
    } catch {
      toast.danger(
        'Não foi possível salvar',
        'Confira a conexão e tente novamente.',
      )
    } finally {
      setSalvando(false)
    }
  }

  async function confirmarRecusa() {
    try {
      if (!recusando) return
      setSalvando(true)
      await recusar(recusando.id, motivo)
      setSalvando(false)
      toast.info(
        'Solicitação recusada',
        'O pedido foi recusado na demonstração.',
      )
      setRecusando(null)
      setMotivo('')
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
        titulo="Solicitações"
        subtitulo="Jogadores pedindo horário fixo semanal. Ao aprovar, o horário passa a ficar reservado toda semana e sai da agenda pública."
      />

      <ul className="mt-7 grid gap-px overflow-hidden rounded-l border border-hair bg-hair sm:grid-cols-2 xl:grid-cols-4">
        <CardResumo
          enfase
          icone={Inbox}
          rotulo="Aguardando resposta"
          valor={`${pendentes.length}`}
          detalhe={
            emConflito > 0
              ? `${emConflito} com horário já ocupado`
              : pendentes.length > 0
                ? 'nenhum conflito de horário'
                : 'fila vazia'
          }
          tomDetalhe={
            emConflito > 0 ? 'aviso' : pendentes.length > 0 ? 'bom' : 'neutro'
          }
          tomIcone={pendentes.length > 0 ? 'aviso' : 'neutro'}
        />
        <CardResumo
          icone={CircleCheckBig}
          rotulo="Aprovadas"
          valor={`${contagem('aprovada')}`}
          detalhe="viraram horário fixo"
          tomIcone="bom"
        />
        <CardResumo
          icone={CircleSlash2}
          rotulo="Recusadas"
          valor={`${contagem('recusada')}`}
          detalhe="voltaram para a agenda"
        />
        <CardResumo
          icone={TrendingUp}
          rotulo="Receita potencial"
          valor={money(potencial)}
          detalhe="por mês, se aprovar todas"
          tomIcone="marca"
        />
      </ul>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">
          Pedidos de horário fixo
        </h2>
        <Pills
          rotulo="Filtrar solicitações por situação"
          valor={filtro}
          aoEscolher={setFiltro}
          opcoes={[
            {
              valor: 'todas',
              rotulo: 'Todas',
              contador: estado.solicitacoes.length,
            },
            {
              valor: 'pendente',
              rotulo: 'Aguardando',
              contador: contagem('pendente'),
            },
            {
              valor: 'aprovada',
              rotulo: 'Aprovadas',
              contador: contagem('aprovada'),
            },
            {
              valor: 'recusada',
              rotulo: 'Recusadas',
              contador: contagem('recusada'),
            },
          ]}
        />
      </div>

      {listadas.length === 0 ? (
        <EstadoVazio
          className="mt-4"
          icone={Inbox}
          titulo={
            filtro === 'todas'
              ? 'Nenhuma solicitação na fila'
              : 'Nada nesta situação'
          }
          texto={
            filtro === 'todas'
              ? 'Quando um jogador pedir horário fixo pelo aplicativo, o pedido aparece aqui para você aprovar ou recusar.'
              : 'Troque a situação nas abas acima para ver os outros pedidos.'
          }
        />
      ) : (
        <ul className="mt-4 grid gap-3">
          {listadas.map((s) => {
            const quadra = quadraPorId(estado, s.quadraId)
            const selo = SELOS[s.status]
            const pendente = s.status === 'pendente'
            const choque = pendente ? conflito(estado, s) : null

            return (
              <li
                key={s.id}
                className="rounded-l border border-hair bg-surface p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-x-5 gap-y-4">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <Avatar nome={s.jogadorNome} tamanho="lg" />
                    <div className="min-w-0">
                      <h3 className="truncate text-[16px] font-bold tracking-[-0.025em] text-ink">
                        {s.jogadorNome}
                      </h3>
                      <a
                        href={`tel:${s.telefone.replace(/\D/g, '')}`}
                        className="num mt-0.5 inline-flex items-center gap-1.5 text-[12.5px] text-ink-3 transition-colors hover:text-ink-2"
                      >
                        <Phone aria-hidden className="size-3.5" />
                        {s.telefone}
                      </a>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Badge tom={selo.tom}>{selo.rotulo}</Badge>
                    {pendente && (
                      <>
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => setRecusando(s)}
                        >
                          Recusar
                        </Button>
                        <Button
                          size="sm"
                          icon={
                            <Check
                              aria-hidden
                              strokeWidth={2.2}
                              className="size-4"
                            />
                          }
                          onClick={() => setAprovando(s)}
                        >
                          Aprovar
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3 border-t border-hair pt-4">
                  <div className="min-w-0">
                    <dt className="text-[11.5px] font-semibold text-ink-3">
                      Horário pedido
                    </dt>
                    <dd className="mt-1 text-[13.5px] font-semibold text-ink">
                      {DIAS_SEMANA[s.diaSemana]}
                      <span className="num"> às {hh(s.hora)}</span>
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11.5px] font-semibold text-ink-3">
                      Quadra
                    </dt>
                    <dd className="mt-1 truncate text-[13.5px] font-semibold text-ink">
                      {quadra?.nome ?? '—'}
                    </dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="text-[11.5px] font-semibold text-ink-3">
                      Mensalidade
                    </dt>
                    <dd className="num mt-1 text-[13.5px] font-semibold text-ink">
                      {money(mensalidade(estado, s))}
                    </dd>
                  </div>
                </dl>

                <p className="mt-3.5 flex items-center gap-1.5 text-[12px] text-ink-3">
                  <CalendarClock aria-hidden className="size-3.5 shrink-0" />
                  Pedido {rotuloDia(s.criadaEm).toLowerCase()}
                  {s.motivoRecusa && (
                    <span className="truncate">
                      {' '}
                      · recusado por: {s.motivoRecusa}
                    </span>
                  )}
                </p>

                {choque && (
                  <p className="mt-3 flex items-start gap-2.5 rounded-m bg-warn-soft/50 p-3.5 text-[12.5px] leading-relaxed text-warn-ink">
                    <TriangleAlert
                      aria-hidden
                      strokeWidth={1.9}
                      className="mt-px size-4 shrink-0"
                    />
                    <span>
                      Esse horário já está ocupado na próxima{' '}
                      {DIAS_SEMANA[s.diaSemana]}
                      {choque.quem ? ` por ${choque.quem}` : ''}. Aprovar vai
                      deixar dois grupos no mesmo horário.
                    </span>
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {/* ---------- aprovar ---------- */}
      <Modal
        aberto={!!aprovando}
        aoFechar={() => setAprovando(null)}
        travado={salvando}
        titulo="Aprovar mensalista?"
        descricao="O horário passa a ser reservado automaticamente toda semana."
        rodape={
          <>
            <Button
              variant="quiet"
              onClick={() => setAprovando(null)}
              disabled={salvando}
            >
              Voltar
            </Button>
            <Button loading={salvando} onClick={confirmarAprovacao}>
              {salvando ? 'Aprovando…' : 'Aprovar mensalista'}
            </Button>
          </>
        }
      >
        {aprovando && (
          <>
            <div className="flex items-center gap-3.5">
              <Avatar nome={aprovando.jogadorNome} tamanho="lg" />
              <div className="min-w-0">
                <p className="truncate text-[16px] font-bold tracking-[-0.025em] text-ink">
                  {aprovando.jogadorNome}
                </p>
                <p className="num text-[12.5px] text-ink-3">
                  {aprovando.telefone}
                </p>
              </div>
            </div>

            <dl className="mt-5 divide-y divide-hair border-y border-hair">
              {[
                {
                  k: 'Quadra',
                  v: quadraPorId(estado, aprovando.quadraId)?.nome ?? '—',
                },
                {
                  k: 'Horário fixo',
                  v: `${DIAS_SEMANA[aprovando.diaSemana]} às ${hh(aprovando.hora)}`,
                },
                { k: 'Mensalidade', v: money(mensalidade(estado, aprovando)) },
              ].map((l) => (
                <div
                  key={l.k}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <dt className="text-[13px] text-ink-3">{l.k}</dt>
                  <dd className="num text-right text-[14px] font-semibold text-ink">
                    {l.v}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[12.5px] leading-relaxed text-ink-3">
              As próximas 8 semanas já entram na agenda, e a primeira fatura é
              gerada em aberto para este mês.
            </p>
          </>
        )}
      </Modal>

      {/* ---------- recusar ---------- */}
      <Modal
        aberto={!!recusando}
        aoFechar={() => {
          setRecusando(null)
          setMotivo('')
        }}
        travado={salvando}
        titulo="Recusar solicitação?"
        descricao={
          recusando
            ? `${recusando.jogadorNome} · ${DIAS_SEMANA[recusando.diaSemana]} às ${hh(recusando.hora)}`
            : ''
        }
        rodape={
          <>
            <Button
              variant="quiet"
              onClick={() => {
                setRecusando(null)
                setMotivo('')
              }}
              disabled={salvando}
            >
              Voltar
            </Button>
            <Button
              variant="danger"
              loading={salvando}
              onClick={confirmarRecusa}
            >
              {salvando ? 'Recusando…' : 'Recusar pedido'}
            </Button>
          </>
        }
      >
        <Campo
          rotulo="Motivo (opcional)"
          placeholder="Esse horário já é de outro mensalista"
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          ajuda="O jogador recebe o motivo junto com a resposta. Se ficar em branco, avisamos só que o pedido não foi aceito."
        />
      </Modal>
    </>
  )
}
