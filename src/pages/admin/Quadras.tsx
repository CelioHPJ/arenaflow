import { useEffect, useMemo, useState } from 'react'
import {
  CalendarCheck,
  CircleCheckBig,
  Clock,
  Pause,
  Pencil,
  Play,
  Plus,
  Tag,
  Volleyball,
} from 'lucide-react'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { CabecalhoPagina } from '@/components/organisms/CabecalhoPagina'
import { Campo } from '@/components/molecules/Campo'
import { CardResumo } from '@/components/molecules/CardResumo'
import { EstadoVazio } from '@/components/molecules/EstadoVazio'
import { Modal } from '@/components/molecules/Modal'
import { Pills } from '@/components/molecules/Pills'
import { cn } from '@/lib/cn'
import { money } from '@/lib/format'
import { hh, hoje, iso } from '@/domain/datas'
import type { Quadra } from '@/domain/tipos'
import { livresHoje, reservaVale, useArena } from '@/store/arena'
import { toast } from '@/store/toast'
import { Metrica } from '@/components/molecules/Metrica'
import { EditarQuadra } from '@/components/organisms/EditarQuadra'

type Filtro = 'todas' | 'ativas' | 'pausadas'

export function Quadras() {
  const estado = useArena((s) => s)
  const alternar = useArena((s) => s.alternarQuadra)

  const [filtro, setFiltro] = useState<Filtro>('todas')
  const [alvo, setAlvo] = useState<Quadra | null>(null)
  const [motivo, setMotivo] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [edicao, setEdicao] = useState<{ quadra?: Quadra } | null>(null)

  useEffect(() => {
    document.title = 'Quadras · ArenaFlow'
  }, [])

  const hojeIso = iso(hoje())
  const ativas = estado.quadras.filter((q) => q.ativa)
  const pausadas = estado.quadras.filter((q) => !q.ativa)

  const reservasHojeDe = (id: string) =>
    estado.reservas.filter(
      (r) => r.quadraId === id && r.data === hojeIso && reservaVale(r),
    ).length

  const reservasHoje = ativas.reduce((t, q) => t + reservasHojeDe(q.id), 0)
  const livresTotal = ativas.reduce((t, q) => t + livresHoje(estado, q.id), 0)
  const precoMedio = ativas.length
    ? ativas.reduce((t, q) => t + q.precoHora, 0) / ativas.length
    : 0

  const listadas = useMemo(() => {
    if (filtro === 'ativas') return ativas
    if (filtro === 'pausadas') return pausadas
    return estado.quadras
    // `ativas` e `pausadas` derivam de estado.quadras — uma dependência basta.
  }, [estado.quadras, filtro, ativas, pausadas])

  async function confirmar() {
    try {
      if (!alvo) return
      setSalvando(true)
      const pausando = alvo.ativa
      await alternar(alvo.id, motivo)
      setSalvando(false)
      toast.ok(
        pausando ? 'Quadra pausada' : 'Quadra reativada',
        pausando
          ? `${alvo.nome} saiu da agenda pública.`
          : `${alvo.nome} já pode receber reservas de novo.`,
      )
      setAlvo(null)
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
        titulo="Quadras"
        subtitulo="Cadastre suas quadras, ajuste os preços e defina os horários disponíveis para reserva."
        acao={
          <Button
            size="sm"
            icon={<Plus aria-hidden className="size-4" />}
            onClick={() => setEdicao({})}
          >
            Nova quadra
          </Button>
        }
      />

      <ul className="mt-7 grid gap-px overflow-hidden rounded-l border border-hair bg-hair sm:grid-cols-2 xl:grid-cols-4">
        <CardResumo
          enfase
          icone={Volleyball}
          rotulo="Quadras ativas"
          valor={`${ativas.length}`}
          detalhe={
            pausadas.length > 0
              ? `${pausadas.length} pausada${pausadas.length > 1 ? 's' : ''}`
              : 'todas em operação'
          }
          tomDetalhe={pausadas.length > 0 ? 'aviso' : 'bom'}
        />
        <CardResumo
          icone={CalendarCheck}
          rotulo="Reservas hoje"
          valor={`${reservasHoje}`}
          detalhe="somando todas as quadras"
        />
        <CardResumo
          icone={CircleCheckBig}
          rotulo="Horários livres hoje"
          valor={`${livresTotal}`}
          detalhe={livresTotal > 0 ? 'ainda dá para vender' : 'dia lotado'}
          tomDetalhe={livresTotal > 0 ? 'bom' : 'aviso'}
          tomIcone={livresTotal > 0 ? 'bom' : 'aviso'}
        />
        <CardResumo
          icone={Tag}
          rotulo="Preço médio por hora"
          valor={money(precoMedio)}
          detalhe="entre as quadras ativas"
        />
      </ul>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold tracking-[-0.02em] text-ink">
          Suas quadras
        </h2>
        <Pills
          rotulo="Filtrar quadras"
          valor={filtro}
          aoEscolher={setFiltro}
          opcoes={[
            {
              valor: 'todas',
              rotulo: 'Todas',
              contador: estado.quadras.length,
            },
            { valor: 'ativas', rotulo: 'Ativas', contador: ativas.length },
            {
              valor: 'pausadas',
              rotulo: 'Pausadas',
              contador: pausadas.length,
            },
          ]}
        />
      </div>

      {listadas.length === 0 ? (
        <EstadoVazio
          className="mt-4"
          icone={Volleyball}
          titulo="Nada nesta situação"
          texto="Troque o filtro nas abas acima para ver as outras quadras."
        />
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {listadas.map((q) => {
            const reservas = reservasHojeDe(q.id)
            const livres = livresHoje(estado, q.id)

            return (
              <li
                key={q.id}
                className="flex flex-col overflow-hidden rounded-l border border-hair bg-surface"
              >
                <div className="relative">
                  <img
                    src={q.foto}
                    alt=""
                    loading="lazy"
                    className={cn(
                      'aspect-[16/9] w-full object-cover',
                      !q.ativa && 'opacity-45 grayscale',
                    )}
                  />
                  {/* Degradê para a foto encostar no cartão sem corte seco. */}
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-surface"
                  />
                  <span className="absolute top-3 right-3">
                    <Badge tom={q.ativa ? 'ok' : 'neutro'}>
                      {q.ativa ? 'Ativa' : 'Pausada'}
                    </Badge>
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="min-w-0 text-[17px] font-bold tracking-[-0.025em] text-ink">
                      {q.nome}
                    </h3>
                    <p className="shrink-0 text-right">
                      <span className="num block text-[16px] font-bold tracking-[-0.025em] text-ink">
                        {money(q.precoHora)}
                      </span>
                      <span className="block text-[11px] text-ink-3">
                        a hora
                      </span>
                    </p>
                  </div>
                  {/* A descrição do mock já abre com a modalidade — repetir a
                      categoria aqui duplicaria "Vôlei de areia · Vôlei de areia". */}
                  <p className="mt-1 text-[12.5px] leading-snug text-ink-3">
                    {q.descricao}
                  </p>

                  <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-hair pt-4">
                    <Metrica
                      icone={Clock}
                      rotulo="Funciona"
                      valor={`${hh(q.abre)}–${hh(q.fecha + 1)}`}
                    />
                    <Metrica
                      icone={CalendarCheck}
                      rotulo="Reservas hoje"
                      valor={q.ativa ? `${reservas}` : '—'}
                    />
                    <Metrica
                      icone={CircleCheckBig}
                      rotulo="Livres hoje"
                      valor={q.ativa ? `${livres}` : '—'}
                      tom={q.ativa && livres > 0 ? 'bom' : 'neutro'}
                    />
                  </dl>

                  <Button
                    variant="line"
                    size="sm"
                    className="mt-5 w-full"
                    icon={<Pencil aria-hidden className="size-4" />}
                    onClick={() => setEdicao({ quadra: q })}
                  >
                    Editar quadra
                  </Button>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                    <p className="min-w-0 flex-1 text-[12px] leading-snug text-ink-3">
                      {q.ativa
                        ? 'Aparecendo na agenda pública'
                        : (q.motivoPausa ?? 'Fora da agenda pública')}
                    </p>
                    <Button
                      variant={q.ativa ? 'danger' : 'line'}
                      size="sm"
                      icon={
                        q.ativa ? (
                          <Pause aria-hidden className="size-4" />
                        ) : (
                          <Play aria-hidden className="size-4" />
                        )
                      }
                      onClick={() => {
                        setAlvo(q)
                        setMotivo('')
                      }}
                    >
                      {q.ativa ? 'Pausar' : 'Reativar'}
                    </Button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {edicao && (
        <EditarQuadra quadra={edicao.quadra} aoFechar={() => setEdicao(null)} />
      )}

      <Modal
        aberto={!!alvo}
        aoFechar={() => setAlvo(null)}
        travado={salvando}
        titulo={alvo?.ativa ? 'Pausar esta quadra?' : 'Reativar esta quadra?'}
        descricao={alvo?.nome}
        rodape={
          <>
            <Button
              variant="quiet"
              onClick={() => setAlvo(null)}
              disabled={salvando}
            >
              Voltar
            </Button>
            <Button
              variant={alvo?.ativa ? 'danger' : 'primary'}
              loading={salvando}
              onClick={confirmar}
            >
              {salvando
                ? 'Salvando…'
                : alvo?.ativa
                  ? 'Pausar quadra'
                  : 'Reativar quadra'}
            </Button>
          </>
        }
      >
        {alvo?.ativa ? (
          <>
            <p className="text-[14.5px] leading-relaxed text-ink-2">
              A {alvo.nome} some da lista de quadras e ninguém consegue reservar
              novos horários. Quem já reservou continua com o horário — avise
              essas pessoas.
            </p>
            <Campo
              className="mt-5"
              rotulo="Motivo da pausa"
              placeholder="Troca da grama sintética"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              ajuda="Aparece só para você, nesta tela."
            />
          </>
        ) : (
          <p className="text-[14.5px] leading-relaxed text-ink-2">
            A {alvo?.nome} volta a aparecer para os jogadores e os horários
            ficam abertos para reserva imediatamente.
          </p>
        )}
      </Modal>
    </>
  )
}
