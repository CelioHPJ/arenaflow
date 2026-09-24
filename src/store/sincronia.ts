import { supabase } from '@/lib/supabase'
import { hh, hoje, iso, rotuloDia } from '@/domain/datas'
import type { Reserva } from '@/domain/tipos'
import { money } from '@/lib/format'
import { useToast, toast } from '@/store/toast'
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

/** Carrega o banco e passa a acompanhá-lo. Seguro chamar mais de uma vez. */
export function conectar() {
  conexao ??= carregar().catch((erro) => {
    console.error(erro)
    toast.danger('Sem conexão com o banco', 'Mostrando os dados de exemplo.')
  })
  return conexao
}

async function carregar() {
  const [meta, ...tabelas] = await Promise.all([
    supabase.from('meta').select('valor').eq('chave', 'semeado_em').maybeSingle(),
    ...COLECOES.map((c) =>
      supabase.from(c).select('id, dados').order('ordem'),
    ),
  ])
  const falha = [meta, ...tabelas].find((r) => r.error)
  if (falha?.error) throw falha.error

  aplicandoRemoto = true
  useArena.setState(
    Object.fromEntries(
      COLECOES.map((c, i) => [c, (tabelas[i].data as Linha[]).map((l) => l.dados)]),
    ),
  )
  aplicandoRemoto = false

  useArena.subscribe(gravarDiferenca)
  ouvirRealtime()

  /* Os dados de exemplo são gerados em relação a hoje: no primeiro acesso do
     dia o banco é semeado de novo — o `subscribe` apaga e regrava o que for
     preciso, como faz o "Restaurar dados de exemplo". */
  const dia = iso(hoje())
  if (meta.data?.valor !== dia) {
    const antes = falhas
    useArena.setState(DADOS_INICIAIS)
    await fila
    // Só marca o dia se tudo foi gravado; senão tenta de novo no próximo acesso.
    if (falhas === antes) {
      await supabase.from('meta').upsert({ chave: 'semeado_em', valor: dia })
    }
  }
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
    if (apagar.length) enfileirar(() => supabase.from(c).delete().in('id', apagar))
  }
}

function enfileirar(op: () => PromiseLike<{ error: unknown }>) {
  fila = fila.then(async () => {
    const { error } = await op()
    if (error) {
      falhas++
      console.error(error)
      toast.danger('Não foi possível salvar', 'Confira a conexão e tente de novo.')
    }
  })
}

function ouvirRealtime() {
  const canal = supabase.channel('arena')
  for (const c of COLECOES) {
    canal.on('postgres_changes', { event: '*', schema: 'public', table: c }, (ev) => {
      if (c === 'reservas' && ev.eventType === 'INSERT') avisarAdmin((ev.new as Linha).dados as Reserva)
      aplicandoRemoto = true
      useArena.setState((s) => ({ [c]: aplicar(s[c] as Item[], ev) }))
      aplicandoRemoto = false
    })
  }
  canal.subscribe()
}

/** O dono vê, no canto da tela, a reserva que o cliente acabou de pagar em
 *  outro aparelho. O eco das próprias gravações já está no estado e é ignorado,
 *  assim como a semeadura dos dados de exemplo (`r-demo-*`). */
function avisarAdmin(r: Reserva) {
  const s = useArena.getState()
  if (s.usuario?.papel !== 'admin' || r.origem !== 'app') return
  if (r.id.startsWith('r-demo-') || s.reservas.some((x) => x.id === r.id)) return

  const quadra = quadraPorId(s, r.quadraId)?.nome ?? 'Quadra'
  const fim = r.duracao > 1 ? `–${hh(r.hora + r.duracao)}` : ''
  useToast.getState().push({
    tone: 'ok',
    title: `Nova reserva · ${r.jogadorNome}`,
    description: `${quadra}, ${rotuloDia(r.data).toLowerCase()} às ${hh(r.hora)}${fim} · ${money(r.valor)}`,
    duration: 9000,
  })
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
