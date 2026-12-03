import { supabase } from '@/lib/supabase'
import { DIAS_SEMANA, hh, hoje, iso, rotuloDia } from '@/domain/datas'
import type { Reserva, Solicitacao } from '@/domain/tipos'
import { money } from '@/lib/format'
import { useToast } from '@/store/toast'
import { conectarConfiguracoes } from '@/store/configuracoesCompartilhadas'
import {
  COLECOES,
  DADOS_INICIAIS,
  quadraPorId,
  useArena,
  type Arena,
  type Colecao,
} from '@/store/arena'

/**
 * Ponte entre o store e o Supabase.
 *
 * As ações do store continuam só fazendo `set` — a tela responde na hora. Um
 * `subscribe` compara o estado antes/depois e grava no banco apenas as linhas
 * que mudaram; o canal realtime traz de volta o que outros aparelhos gravaram.
 * É assim que a reserva feita no celular aparece no painel do computador.
 */

type Item = { id: string }
type Linha = { id: string; dados: Item }

/** Enquanto aplica o que veio do banco, o `subscribe` não grava de volta. */
let aplicandoRemoto = false
/** Gravações em fila: duas mudanças seguidas na mesma linha chegam em ordem. */
let fila: Promise<unknown> = Promise.resolve()
let falhas = 0
let conexao: Promise<void> | null = null
let colecoesProntas = false
let acompanhamentoIniciado = false
let ouvindoAlteracoes = false
let realtimeConectado = false

let recarga: Promise<void> | null = null

/** Carrega o banco e passa a acompanhá-lo. Seguro chamar mais de uma vez. */
export function conectar() {
  acompanharConexao()
  if (conexao) return conexao
  useArena.setState({ reconectando: true })
  conexao = Promise.allSettled([
    colecoesProntas
      ? atualizarColecoes()
      : carregar().then(() => {
          colecoesProntas = true
        }),
    conectarConfiguracoes(),
  ])
    .then((resultados) => {
      const falha = resultados.find(
        (resultado) => resultado.status === 'rejected',
      )
      if (falha?.status === 'rejected') throw falha.reason
      useArena.setState({ erroConexao: null })
    })
    .catch((erro) => {
      console.error(erro)
      // Uma tentativa falha não pode ficar guardada como uma conexão válida.
      conexao = null
      useArena.setState({
        erroConexao:
          'Não foi possível conectar ao banco. Confira sua internet e tente novamente.',
      })
    })
    .finally(() => {
      useArena.setState({ reconectando: false })
    })
  return conexao
}

function acompanharConexao() {
  if (acompanhamentoIniciado) return
  acompanhamentoIniciado = true
  const conferir = () => {
    if (document.visibilityState !== 'visible') return
    if (!colecoesProntas || !conexao || useArena.getState().erroConexao)
      void conectar()
    else void recarregar().catch(() => undefined)
  }
  document.addEventListener('visibilitychange', conferir)
  window.addEventListener('online', conferir)
  window.setInterval(() => {
    if (!realtimeConectado || useArena.getState().erroConexao) conferir()
  }, 5000)
}

/** Todas as coleções como estão no banco agora. */
async function baixar() {
  const tabelas = await Promise.all(
    COLECOES.map((c) => supabase.from(c).select('id, dados').order('ordem')),
  )
  const falha = tabelas.find((r) => r.error)
  if (falha?.error) throw falha.error
  return Object.fromEntries(
    COLECOES.map((c, i) => [
      c,
      (tabelas[i].data as Linha[]).map((l) => l.dados),
    ]),
  ) as Pick<Arena, Colecao>
}

async function carregar() {
  const [meta, dados] = await Promise.all([
    supabase
      .from('meta')
      .select('valor')
      .eq('chave', 'semeado_em')
      .maybeSingle(),
    baixar(),
  ])
  if (meta.error) throw meta.error

  aplicandoRemoto = true
  useArena.setState(dados)
  aplicandoRemoto = false

  if (!ouvindoAlteracoes) {
    ouvindoAlteracoes = true
    useArena.subscribe(gravarDiferenca)
    ouvirRealtime()
  }

  // Semeia somente um banco novo e vazio. Restaurar depois é uma ação manual.
  const dia = iso(hoje())
  if (!meta.data && COLECOES.every((c) => dados[c].length === 0)) {
    const antes = falhas
    useArena.setState(DADOS_INICIAIS)
    await fila
    // Só marca o dia se tudo foi gravado; senão tenta de novo no próximo acesso.
    if (falhas === antes) {
      await supabase.from('meta').upsert({ chave: 'semeado_em', valor: dia })
    }
  }
}

/**
 * Traz o banco de novo e aplica por cima do estado, avisando o admin do que
 * chegou enquanto a tela estava parada. Também usado antes de confirmar um
 * pagamento, para não aceitar um horário que outra pessoa já pegou.
 */
export function recarregar() {
  recarga ??= (async () => {
    await conectar()
    if (!colecoesProntas)
      throw new Error('Não foi possível conferir os horários no banco.')
    await atualizarColecoes()
  })()
    .catch((erro) => {
      console.error(erro)
      conexao = null
      useArena.setState({
        erroConexao:
          'Não foi possível atualizar os dados. Tentaremos reconectar automaticamente.',
      })
      throw erro
    })
    .finally(() => {
      recarga = null
    })
  return recarga
}

async function atualizarColecoes() {
  await fila // As gravações deste aparelho não podem ser desfeitas pela leitura.
  const dados = await baixar()
  const atual = useArena.getState()
  for (const c of COLECOES) {
    const antes = new Map((atual[c] as Item[]).map((x) => [x.id, x]))
    for (const novo of dados[c] as Item[])
      notificar(c, antes.get(novo.id), novo)
  }
  aplicandoRemoto = true
  useArena.setState(dados)
  aplicandoRemoto = false
}

function gravarDiferenca(atual: Arena, anterior: Arena) {
  if (aplicandoRemoto) return
  for (const c of COLECOES) {
    if (atual[c] === anterior[c]) continue
    const antes = new Map((anterior[c] as Item[]).map((x) => [x.id, x]))
    const agora = new Set((atual[c] as Item[]).map((x) => x.id))

    const gravar = (atual[c] as Item[])
      .filter((x) => antes.get(x.id) !== x)
      .map((x) => ({ id: x.id, dados: x }))
    const apagar = [...antes.keys()].filter((id) => !agora.has(id))

    if (gravar.length) enfileirar(() => supabase.from(c).upsert(gravar))
    if (apagar.length)
      enfileirar(() => supabase.from(c).delete().in('id', apagar))
  }
}

function enfileirar(op: () => PromiseLike<{ error: unknown }>) {
  fila = fila.then(async () => {
    try {
      const { error } = await op()
      if (error) throw error
    } catch (error) {
      falhas++
      console.error(error)
    }
  })
}

/** Mantém o mecanismo da demo, mas só conclui a ação após a fila do banco. */
export async function alterarEConfirmar(alterar: () => void) {
  await conectar()
  if (!colecoesProntas) throw new Error('Sem conexão com o banco.')
  await fila
  const antes = useArena.getState()
  const inicio = falhas
  alterar()
  const depois = useArena.getState()
  await fila
  if (falhas === inicio) return

  // Desfaz apenas os campos desta ação que ainda não receberam outra mudança.
  const atual = useArena.getState()
  const restaurar: Partial<Arena> = {}
  for (const c of COLECOES) {
    if (antes[c] !== depois[c] && atual[c] === depois[c])
      Object.assign(restaurar, { [c]: antes[c] })
  }
  if (antes.usuario !== depois.usuario && atual.usuario === depois.usuario)
    restaurar.usuario = antes.usuario
  aplicandoRemoto = true
  try {
    useArena.setState(restaurar)
  } finally {
    aplicandoRemoto = false
  }
  throw new Error('Não foi possível salvar no banco. Tente novamente.')
}

function ouvirRealtime() {
  const canal = supabase.channel('arena')
  for (const c of COLECOES) {
    canal.on(
      'postgres_changes',
      { event: '*', schema: 'public', table: c },
      (ev) => {
        if (ev.eventType !== 'DELETE') {
          const novo = (ev.new as Linha).dados
          const anterior = (useArena.getState()[c] as Item[]).find(
            (x) => x.id === novo.id,
          )
          notificar(c, anterior, novo)
        }
        aplicandoRemoto = true
        useArena.setState((s) => ({ [c]: aplicar(s[c] as Item[], ev) }))
        aplicandoRemoto = false
      },
    )
  }
  // Depois de uma queda, o canal se inscreve de novo sozinho: é a hora de
  // buscar o que passou enquanto ele estava fora.
  let primeira = true
  canal.subscribe((status) => {
    realtimeConectado = status === 'SUBSCRIBED'
    if (status !== 'SUBSCRIBED') return
    if (!primeira) void recarregar().catch(() => undefined)
    primeira = false
  })
}

/** Ids dos dados de exemplo: a semeadura do dia não vira aviso. */
let semente: Set<string> | null = null
const daSemente = (id: string) =>
  (semente ??= new Set(
    COLECOES.flatMap((c) => (DADOS_INICIAIS[c] as Item[]).map((x) => x.id)),
  )).has(id)

/**
 * O dono vê, no canto da tela, o que o cliente fez em outro aparelho: reserva
 * paga, reserva cancelada e pedido de horário fixo. O eco das gravações deste
 * próprio aparelho já está no estado (`anterior` igual ao novo) e não avisa.
 */
function notificar(c: Colecao, anterior: Item | undefined, novo: Item) {
  const s = useArena.getState()
  if (s.usuario?.papel !== 'admin' || daSemente(novo.id)) return
  const push = useToast.getState().push

  if (c === 'reservas') {
    const r = novo as Reserva
    if (r.origem !== 'app') return
    const quadra = quadraPorId(s, r.quadraId)?.nome ?? 'Quadra'
    const fim = r.duracao > 1 ? `–${hh(r.hora + r.duracao)}` : ''
    const quando = `${quadra}, ${rotuloDia(r.data).toLowerCase()} às ${hh(r.hora)}${fim}`

    if (!anterior && r.status !== 'cancelada') {
      push({
        tone: 'ok',
        title: `Nova reserva · ${r.jogadorNome}`,
        description: `${quando} · ${money(r.valor)}`,
        duration: 9000,
      })
    } else if (
      anterior &&
      (anterior as Reserva).status !== 'cancelada' &&
      r.status === 'cancelada'
    ) {
      push({
        tone: 'warn',
        title: `Reserva cancelada · ${r.jogadorNome}`,
        description: `${quando} — o horário voltou para a agenda.`,
        duration: 9000,
      })
    }
  }

  if (c === 'solicitacoes' && !anterior) {
    const p = novo as Solicitacao
    if (p.status !== 'pendente') return
    const quadra = quadraPorId(s, p.quadraId)?.nome ?? 'Quadra'
    push({
      tone: 'info',
      title: `Pedido de horário fixo · ${p.jogadorNome}`,
      description: `${quadra}, toda ${DIAS_SEMANA[p.diaSemana]} às ${hh(p.hora)}. Responda em Solicitações.`,
      duration: 9000,
    })
  }
}

function aplicar(
  lista: Item[],
  ev: { eventType: string; new: object; old: object },
): Arena[Colecao] {
  if (ev.eventType === 'DELETE') {
    const id = (ev.old as Partial<Linha>).id
    return lista.filter((x) => x.id !== id) as Arena[Colecao]
  }
  const item = (ev.new as Linha).dados
  const existe = lista.some((x) => x.id === item.id)
  return (
    existe ? lista.map((x) => (x.id === item.id ? item : x)) : [...lista, item]
  ) as Arena[Colecao]
}
