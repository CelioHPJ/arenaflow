import { useEffect, useState } from 'react'
import { Bell, Building2, Clock, QrCode, Save, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { CabecalhoPagina } from '@/components/organisms/CabecalhoPagina'
import { Campo } from '@/components/molecules/Campo'
import { mascaraTelefone, money, soDigitos } from '@/lib/format'
import { hh } from '@/domain/datas'
import { useArena } from '@/store/arena'
import { toast } from '@/store/toast'
import { Secao } from '@/components/molecules/Secao'
import { Chave } from '@/components/molecules/Chave'
import { CompartilharReserva } from '@/components/organisms/CompartilharReserva'

export function Configuracoes() {
  const estado = useArena((s) => s)
  const config = estado.configuracoes

  const [nome, setNome] = useState(config.nome)
  const [cidade, setCidade] = useState(config.cidade)
  const [responsavel, setResponsavel] = useState(config.responsavel)
  const [telefone, setTelefone] = useState(config.telefone)
  const [chavePix, setChavePix] = useState(config.chavePix)
  const [horasCancelamento, setHorasCancelamento] = useState(
    String(config.horasCancelamento),
  )

  const [avisoSolicitacao, setAvisoSolicitacao] = useState(
    config.avisoSolicitacao,
  )
  const [avisoAtraso, setAvisoAtraso] = useState(config.avisoAtraso)
  const [resumoDiario, setResumoDiario] = useState(config.resumoDiario)

  const [erroNome, setErroNome] = useState<string>()
  const [erros, setErros] = useState<Record<string, string>>({})
  const [salvando, setSalvando] = useState<string>()

  useEffect(() => {
    document.title = 'Configurações · ArenaFlow'
  }, [])

  const ativas = estado.quadras.filter((q) => q.ativa)
  const abre = ativas.length ? Math.min(...ativas.map((q) => q.abre)) : 7
  const fecha = ativas.length ? Math.max(...ativas.map((q) => q.fecha)) : 22
  const precos = ativas.map((q) => q.precoHora)

  async function salvar(secao: string) {
    const novosErros: Record<string, string> = {}
    if (secao === 'arena') {
      setErroNome(
        nome.trim().length < 3
          ? 'O nome da arena precisa de pelo menos 3 letras.'
          : undefined,
      )
      if (cidade.trim().length < 2)
        novosErros.cidade = 'Informe a cidade da arena.'
      if (responsavel.trim().length < 3)
        novosErros.responsavel = 'Informe o nome do responsável.'
      const digitos = soDigitos(telefone)
      if (digitos.length < 10 || digitos.length > 11)
        novosErros.telefone = 'Informe um telefone com DDD e 10 ou 11 dígitos.'
    }
    if (secao === 'pix' && !chavePix.trim())
      novosErros.pix = 'Informe a chave Pix para a demonstração.'
    const horas = Number(horasCancelamento)
    if (
      secao === 'regras' &&
      (horasCancelamento.trim() === '' ||
        !Number.isInteger(horas) ||
        horas < 0 ||
        horas > 48)
    )
      novosErros.regras = 'Escolha um número inteiro entre 0 e 48 horas.'
    setErros(novosErros)
    if (
      Object.keys(novosErros).length ||
      (secao === 'arena' && nome.trim().length < 3)
    )
      return

    setSalvando(secao)
    const dados =
      secao === 'arena'
        ? {
            nome: nome.trim(),
            cidade: cidade.trim(),
            responsavel: responsavel.trim(),
            telefone: mascaraTelefone(telefone),
          }
        : secao === 'pix'
          ? { chavePix: chavePix.trim() }
          : secao === 'regras'
            ? { horasCancelamento: horas }
            : { avisoSolicitacao, avisoAtraso, resumoDiario }
    try {
      await estado.salvarConfiguracoes(dados)
      toast.ok(
        'Configurações salvas',
        'As alterações também estão disponíveis nos outros aparelhos.',
      )
    } catch {
      toast.danger(
        'Não foi possível salvar',
        'Confira a conexão com o banco e tente novamente.',
      )
    } finally {
      setSalvando(undefined)
    }
  }

  return (
    <>
      <CabecalhoPagina
        titulo="Configurações"
        acao={<CompartilharReserva />}
        subtitulo="Dados da arena, pagamento, regras de cancelamento e os avisos que você quer receber."
      />

      <p className="mt-4 text-[12.5px] leading-relaxed text-ink-3">
        A personalização é compartilhada entre os aparelhos da demonstração.
        Pagamentos e envios de WhatsApp são simulados.
      </p>

      <div className="mt-7 grid gap-4 xl:grid-cols-2 xl:items-start">
        {/* ---------- identidade ---------- */}
        <Secao
          icone={Building2}
          titulo="Dados da arena"
          descricao="Aparecem no link público de reserva, no recibo do Pix e no topo do painel."
          rodape={
            <Button
              size="sm"
              loading={salvando === 'arena'}
              disabled={!!salvando}
              icon={
                salvando === 'arena' ? undefined : (
                  <Save aria-hidden className="size-4" />
                )
              }
              onClick={() => salvar('arena')}
            >
              {salvando === 'arena' ? 'Salvando…' : 'Salvar dados'}
            </Button>
          }
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Campo
              className="sm:col-span-2"
              rotulo="Nome da arena"
              value={nome}
              erro={erroNome}
              onChange={(e) => {
                setNome(e.target.value)
                setErroNome(undefined)
              }}
              ajuda="É o nome que o jogador vê ao abrir o link de reserva."
            />
            <Campo
              rotulo="Cidade"
              erro={erros.cidade}
              value={cidade}
              onChange={(e) => setCidade(e.target.value)}
            />
            <Campo
              rotulo="Responsável"
              erro={erros.responsavel}
              value={responsavel}
              onChange={(e) => setResponsavel(e.target.value)}
            />
            <Campo
              className="sm:col-span-2"
              rotulo="WhatsApp de contato"
              erro={erros.telefone}
              value={telefone}
              inputMode="tel"
              onChange={(e) => setTelefone(mascaraTelefone(e.target.value))}
              ajuda="Usado quando o jogador precisa falar com a arena."
            />
          </div>
        </Secao>

        {/* ---------- pagamento ---------- */}
        <Secao
          icone={QrCode}
          titulo="Pagamento"
          descricao="A chave Pix entra no código copia-e-cola que o jogador recebe ao reservar."
          rodape={
            <Button
              size="sm"
              loading={salvando === 'pix'}
              disabled={!!salvando}
              icon={
                salvando === 'pix' ? undefined : (
                  <Save aria-hidden className="size-4" />
                )
              }
              onClick={() => salvar('pix')}
            >
              {salvando === 'pix' ? 'Salvando…' : 'Salvar chave'}
            </Button>
          }
        >
          <Campo
            rotulo="Chave Pix"
            erro={erros.pix}
            value={chavePix}
            onChange={(e) => setChavePix(e.target.value)}
            ajuda="E-mail, CPF/CNPJ, telefone ou chave aleatória."
          />
          <dl className="mt-6 divide-y divide-hair border-y border-hair">
            {[
              {
                k: 'Recebedor no código',
                v: config.nome.toUpperCase(),
              },
              { k: 'Cidade no código', v: config.cidade.split(',')[0].trim() },
              {
                k: 'Faixa de preço praticada',
                v: precos.length
                  ? `${money(Math.min(...precos))} – ${money(Math.max(...precos))}`
                  : '—',
              },
            ].map((l) => (
              <div
                key={l.k}
                className="flex items-center justify-between gap-4 py-3"
              >
                <dt className="text-[13px] text-ink-3">{l.k}</dt>
                <dd className="num truncate text-right text-[13.5px] font-semibold text-ink">
                  {l.v}
                </dd>
              </div>
            ))}
          </dl>
        </Secao>

        {/* ---------- regras ---------- */}
        <Secao
          icone={ShieldCheck}
          titulo="Regras de reserva"
          descricao="Valem para todo mundo que reservar pelo aplicativo ou pelo link público."
          rodape={
            <Button
              size="sm"
              loading={salvando === 'regras'}
              disabled={!!salvando}
              icon={
                salvando === 'regras' ? undefined : (
                  <Save aria-hidden className="size-4" />
                )
              }
              onClick={() => salvar('regras')}
            >
              {salvando === 'regras' ? 'Salvando…' : 'Salvar regras'}
            </Button>
          }
        >
          <Campo
            rotulo="Cancelamento sem custo até"
            erro={erros.regras}
            type="number"
            min={0}
            max={48}
            value={horasCancelamento}
            onChange={(e) => setHorasCancelamento(e.target.value)}
            ajuda="Em horas antes do jogo. Depois disso o jogador não consegue mais cancelar sozinho."
          />

          <div className="mt-6 flex items-start gap-3 rounded-m border border-hair px-4 py-3.5">
            <Clock
              aria-hidden
              strokeWidth={1.8}
              className="mt-0.5 size-4 shrink-0 text-ink-3"
            />
            <p className="text-[12.5px] leading-relaxed text-ink-2">
              A arena está aberta das{' '}
              <span className="num font-semibold text-ink">{hh(abre)}</span> às{' '}
              <span className="num font-semibold text-ink">
                {hh(fecha + 1)}
              </span>{' '}
              — a faixa vem do horário de cada quadra e se ajusta sozinha. Para
              mudar, edite a quadra em{' '}
              <span className="font-semibold text-ink">Quadras</span>.
            </p>
          </div>
        </Secao>

        {/* ---------- avisos ---------- */}
        <Secao
          icone={Bell}
          titulo="Avisos"
          descricao="Preferências demonstrativas de WhatsApp. Esta versão não envia mensagens."
          rodape={
            <Button
              size="sm"
              loading={salvando === 'avisos'}
              disabled={!!salvando}
              icon={
                salvando === 'avisos' ? undefined : (
                  <Save aria-hidden className="size-4" />
                )
              }
              onClick={() => salvar('avisos')}
            >
              {salvando === 'avisos' ? 'Salvando…' : 'Salvar avisos'}
            </Button>
          }
        >
          <div className="divide-y divide-hair">
            <Chave
              rotulo="Nova solicitação de mensalista"
              descricao="Assim que alguém pedir horário fixo, você recebe o pedido para aprovar ou recusar."
              ligado={avisoSolicitacao}
              aoTrocar={setAvisoSolicitacao}
            />
            <Chave
              rotulo="Mensalidade atrasada"
              descricao="Um lembrete no dia seguinte ao vencimento, com o nome de quem não pagou."
              ligado={avisoAtraso}
              aoTrocar={setAvisoAtraso}
            />
            <Chave
              rotulo="Resumo do dia"
              descricao="Toda noite, quanto entrou e quantos horários ficaram vagos."
              ligado={resumoDiario}
              aoTrocar={setResumoDiario}
            />
          </div>
        </Secao>
      </div>
    </>
  )
}
