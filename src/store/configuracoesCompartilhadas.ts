import { supabase } from '@/lib/supabase'
import { CONFIGURACOES_INICIAIS } from '@/mock/seed'
import type { ConfiguracoesArena } from '@/domain/tipos'
import { useArena } from '@/store/arena'

const CHAVE = 'configuracoes'
const REVISAO = 'configuracoes_revisao'
let revisaoAplicada: string | null = null
let documentoLido = false
let geracao = 0
let acompanhamentoIniciado = false
let consulta: Promise<void> | null = null
let gravacoes: Promise<unknown> = Promise.resolve()

function normalizar(valor: string): ConfiguracoesArena {
  const dados = JSON.parse(valor) as Partial<ConfiguracoesArena>
  return {
    ...CONFIGURACOES_INICIAIS,
    ...dados,
    aparencia: {
      ...CONFIGURACOES_INICIAIS.aparencia,
      ...dados.aparencia,
    },
  }
}

async function lerDocumento() {
  const { data, error } = await supabase
    .from('meta')
    .select('chave, valor')
    .in('chave', [CHAVE, REVISAO])
  if (error) throw error
  const valor = data.find((linha) => linha.chave === CHAVE)?.valor as
    string | undefined
  const revisao = data.find((linha) => linha.chave === REVISAO)?.valor as
    string | undefined
  return {
    configuracoes: valor ? normalizar(valor) : null,
    revisao: revisao ?? null,
  }
}

function aplicar(configuracoes: ConfiguracoesArena, revisao: string | null) {
  useArena.setState({ configuracoes, configuracoesCompartilhadas: true })
  revisaoAplicada = revisao
}

/** A revisão é pequena: fotos e logo só são baixados quando a identidade muda. */
function atualizar(completo = false) {
  consulta ??= (async () => {
    const inicio = geracao
    if (!completo) {
      const { data, error } = await supabase
        .from('meta')
        .select('valor')
        .eq('chave', REVISAO)
        .maybeSingle()
      if (error) throw error
      if (
        (documentoLido && (data?.valor ?? null) === revisaoAplicada) ||
        inicio !== geracao
      )
        return
    }
    const remoto = await lerDocumento()
    // Uma consulta iniciada antes do nosso salvamento não pode desfazê-lo.
    if (inicio !== geracao) return
    documentoLido = true
    if (remoto.configuracoes) aplicar(remoto.configuracoes, remoto.revisao)
  })().finally(() => {
    consulta = null
  })
  return consulta
}

/** Funciona com a tabela meta existente, sem depender de alterar a publicação Realtime. */
export function conectarConfiguracoes() {
  if (!acompanhamentoIniciado) {
    acompanhamentoIniciado = true
    const conferir = () => {
      if (document.visibilityState === 'visible')
        void atualizar().catch(() => undefined)
    }
    window.setInterval(conferir, 3000)
    document.addEventListener('visibilitychange', conferir)
    window.addEventListener('online', conferir)
  }
  return atualizar(true)
}

/** Só resolve depois que o banco confirma a gravação das configurações e da revisão. */
export function salvarConfiguracoesCompartilhadas(
  dados: Partial<ConfiguracoesArena>,
) {
  const operacao = gravacoes
    .catch(() => undefined)
    .then(async () => {
      geracao++
      const remoto = await lerDocumento()
      const base = remoto.configuracoes ?? useArena.getState().configuracoes
      const configuracoes = { ...base, ...dados }
      const revisao = crypto.randomUUID()
      const { data, error } = await supabase
        .from('meta')
        .upsert(
          [
            { chave: CHAVE, valor: JSON.stringify(configuracoes) },
            { chave: REVISAO, valor: revisao },
          ],
          { onConflict: 'chave' },
        )
        .select('chave')
      if (error) throw error
      if (data.length !== 2)
        throw new Error('O banco não confirmou o salvamento das configurações.')
      geracao++
      aplicar(configuracoes, revisao)
    })
  gravacoes = operacao
  return operacao
}
