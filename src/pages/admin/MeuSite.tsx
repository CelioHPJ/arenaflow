import { useEffect, useId, useState } from 'react'
import { ExternalLink, Eye, Palette, Save } from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { Campo } from '@/components/molecules/Campo'
import { IdentidadeArena } from '@/components/molecules/IdentidadeArena'
import { ImagemPersonalizada } from '@/components/molecules/ImagemPersonalizada'
import { Pills } from '@/components/molecules/Pills'
import { Secao } from '@/components/molecules/Secao'
import { ApresentacaoArena } from '@/components/organisms/ApresentacaoArena'
import { CabecalhoPagina } from '@/components/organisms/CabecalhoPagina'
import type { AparenciaArena } from '@/domain/tipos'
import { corValida, estiloArena } from '@/lib/aparencia'
import { cn } from '@/lib/cn'
import { CONFIGURACOES_INICIAIS } from '@/mock/seed'
import { useArena } from '@/store/arena'
import { toast } from '@/store/toast'

const cores = [
  { nome: 'Azul', cor: '#086ABC' },
  { nome: 'Verde', cor: '#20734F' },
  { nome: 'Laranja', cor: '#D85820' },
  { nome: 'Roxo', cor: '#7952CC' },
  { nome: 'Vermelho', cor: '#BA343E' },
  { nome: 'Amarelo', cor: '#E8C640' },
]
const comodidades = [
  'Estacionamento',
  'Vestiários',
  'Iluminação noturna',
  'Bar e lanchonete',
  'Wi-Fi',
  'Área coberta',
  'Churrasqueira',
  'Acessibilidade',
]

function Escolha<T extends string>({
  rotulo,
  valor,
  opcoes,
  aoMudar,
}: {
  rotulo: string
  valor: T
  opcoes: { valor: T; titulo: string; descricao: string }[]
  aoMudar: (valor: T) => void
}) {
  const id = useId()
  return (
    <fieldset>
      <legend className="text-[13px] font-semibold text-ink-2">{rotulo}</legend>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {opcoes.map((opcao) => (
          <label key={opcao.valor} className="cursor-pointer">
            <input
              type="radio"
              name={id}
              value={opcao.valor}
              checked={valor === opcao.valor}
              onChange={() => aoMudar(opcao.valor)}
              className="peer sr-only"
            />
            <span className="block h-full rounded-m border border-hair bg-bg p-3 transition-colors peer-checked:border-brand peer-checked:bg-brand-soft peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-hi">
              <span className="block text-[13px] font-semibold text-ink">
                {opcao.titulo}
              </span>
              <span className="mt-1 block text-[11.5px] leading-relaxed text-ink-2">
                {opcao.descricao}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function MeuSite() {
  const config = useArena((s) => s.configuracoes)
  const compartilhada = useArena((s) => s.configuracoesCompartilhadas)
  const salvarConfiguracoes = useArena((s) => s.salvarConfiguracoes)
  const [baseEdicao, setBaseEdicao] = useState(config)
  const [aparencia, setAparencia] = useState(config.aparencia)
  const [nome, setNome] = useState(config.nome)
  const [cidade, setCidade] = useState(config.cidade)
  const [modo, setModo] = useState<'editar' | 'previa'>('editar')
  const [salvando, setSalvando] = useState(false)
  const [erros, setErros] = useState<Record<string, string>>({})
  const alterado =
    aparencia !== baseEdicao.aparencia ||
    nome !== baseEdicao.nome ||
    cidade !== baseEdicao.cidade
  const previa = { ...config, nome: nome || 'Sua arena', cidade, aparencia }

  useEffect(() => {
    document.title = 'Meu site · ArenaFlow'
  }, [])

  // Atualizações de outro aparelho acompanham o editor sem apagar um rascunho.
  useEffect(() => {
    if (alterado) return
    setBaseEdicao(config)
    setAparencia(config.aparencia)
    setNome(config.nome)
    setCidade(config.cidade)
  }, [config, alterado])

  function atualizar<K extends keyof AparenciaArena>(
    campo: K,
    valor: AparenciaArena[K],
  ) {
    setAparencia((atual) => ({ ...atual, [campo]: valor }))
    setErros((atual) => ({ ...atual, [campo]: '' }))
  }

  async function salvar() {
    const novos: Record<string, string> = {}
    if (nome.trim().length < 3)
      novos.nome = 'Informe um nome de pelo menos 3 letras.'
    if (cidade.trim().length < 2) novos.cidade = 'Informe a cidade da arena.'
    if (!aparencia.titulo.trim())
      novos.titulo = 'Escreva uma chamada para receber seus jogadores.'
    if (!corValida(aparencia.cor)) novos.cor = 'Use uma cor no formato #086ABC.'
    if (aparencia.instagram && !/^@?[A-Za-z0-9_.]+$/.test(aparencia.instagram))
      novos.instagram = 'Informe apenas o nome do perfil, como @sua.arena.'
    setErros(novos)
    if (Object.keys(novos).length) {
      setModo('editar')
      return
    }

    setSalvando(true)
    try {
      const dados = {
        ...aparencia,
        titulo: aparencia.titulo.trim(),
        descricao: aparencia.descricao.trim(),
        endereco: aparencia.endereco.trim(),
        instagram: aparencia.instagram.trim(),
      }
      await salvarConfiguracoes({
        nome: nome.trim(),
        cidade: cidade.trim(),
        aparencia: dados,
      })
      const salvo = useArena.getState().configuracoes
      setBaseEdicao(salvo)
      setAparencia(salvo.aparencia)
      setNome(salvo.nome)
      setCidade(salvo.cidade)
      toast.ok(
        'Sua arena ganhou uma nova identidade',
        'A identidade foi salva. Abra o link de reservas no celular para conferir.',
      )
    } catch {
      setErros({
        salvar:
          'Não foi possível salvar no banco. Confira sua conexão e tente novamente. Suas alterações continuam na prévia.',
      })
    } finally {
      setSalvando(false)
    }
  }

  function descartar() {
    setBaseEdicao(config)
    setAparencia(config.aparencia)
    setNome(config.nome)
    setCidade(config.cidade)
    setErros({})
  }

  return (
    <>
      <CabecalhoPagina
        titulo="Meu site"
        subtitulo="A sua arena, com a sua identidade. Personalize o que seus jogadores veem e deixe o painel com a sua marca."
        acao={
          <Button
            size="sm"
            loading={salvando}
            disabled={!alterado && compartilhada}
            icon={<Save aria-hidden className="size-4" />}
            onClick={salvar}
          >
            {salvando ? 'Salvando…' : 'Salvar identidade'}
          </Button>
        }
      />
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-[12.5px] text-ink-3">
          {alterado
            ? 'Você tem alterações para salvar.'
            : compartilhada
              ? 'Sua identidade está salva e disponível nos outros aparelhos.'
              : 'Salve a identidade para compartilhar com os outros aparelhos.'}
        </p>
        <a
          href="/reservar"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 text-[13px] font-semibold text-brand-ink hover:underline"
        >
          <ExternalLink aria-hidden className="size-4" />
          Abrir meu site
        </a>
      </div>
      {erros.salvar && (
        <p role="alert" className="mt-3 text-[13px] text-danger-ink">
          {erros.salvar}
        </p>
      )}
      {alterado && baseEdicao !== config && (
        <p className="mt-3 text-[12.5px] text-warn-ink">
          A identidade foi atualizada em outro aparelho. Sua prévia foi mantida;
          descarte as alterações para carregar a versão mais recente.
        </p>
      )}
      <div className="mt-4 lg:hidden">
        <Pills
          rotulo="Editar ou visualizar meu site"
          valor={modo}
          aoEscolher={setModo}
          opcoes={[
            { valor: 'editar', rotulo: 'Personalizar' },
            { valor: 'previa', rotulo: 'Ver prévia' },
          ]}
        />
      </div>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div
          className={cn('grid gap-4', modo === 'previa' && 'hidden lg:grid')}
        >
          <Secao
            icone={Palette}
            titulo="Identidade da arena"
            descricao="Logo, cor e estilo aparecem na página dos jogadores e no seu painel."
          >
            <div className="grid gap-5">
              <Campo
                rotulo="Nome da arena"
                value={nome}
                maxLength={70}
                erro={erros.nome}
                onChange={(e) => setNome(e.target.value)}
              />
              <Campo
                rotulo="Cidade"
                value={cidade}
                maxLength={80}
                erro={erros.cidade}
                onChange={(e) => setCidade(e.target.value)}
              />
              <ImagemPersonalizada
                rotulo="Logo da arena"
                tipo="logo"
                valor={aparencia.logo}
                aoTrocar={(valor) => atualizar('logo', valor)}
              />
              <div>
                <p className="text-[13px] font-semibold text-ink-2">
                  Cor da sua marca
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {cores.map((opcao) => (
                    <button
                      key={opcao.cor}
                      type="button"
                      aria-label={`Usar ${opcao.nome.toLowerCase()}`}
                      aria-pressed={
                        aparencia.cor.toUpperCase() === opcao.cor.toUpperCase()
                      }
                      onClick={() => atualizar('cor', opcao.cor)}
                      className={cn(
                        'size-11 cursor-pointer rounded-full border-[3px] transition-transform hover:scale-105',
                        aparencia.cor.toUpperCase() === opcao.cor.toUpperCase()
                          ? 'border-ink ring-2 ring-hair-2'
                          : 'border-transparent',
                      )}
                      style={{ backgroundColor: opcao.cor }}
                    />
                  ))}
                </div>
                <div className="mt-3 flex items-end gap-3">
                  <label className="shrink-0">
                    <span className="sr-only">Escolher outra cor</span>
                    <input
                      type="color"
                      aria-label="Escolher outra cor"
                      value={
                        corValida(aparencia.cor) ? aparencia.cor : '#086ABC'
                      }
                      onChange={(e) => atualizar('cor', e.target.value)}
                      className="size-11 cursor-pointer rounded-s border border-hair bg-bg p-1"
                    />
                  </label>
                  <Campo
                    className="min-w-0 flex-1"
                    rotulo="Cor principal"
                    value={aparencia.cor}
                    maxLength={7}
                    erro={erros.cor}
                    onChange={(e) => atualizar('cor', e.target.value)}
                  />
                </div>
              </div>
              <Escolha
                rotulo="Tema do site e do painel"
                valor={aparencia.tema}
                aoMudar={(valor) => atualizar('tema', valor)}
                opcoes={[
                  {
                    valor: 'noturno',
                    titulo: 'Noturno',
                    descricao: 'Escuro, com clima de jogo à noite.',
                  },
                  {
                    valor: 'claro',
                    titulo: 'Claro',
                    descricao: 'Leve, com superfícies claras.',
                  },
                ]}
              />
              <Escolha
                rotulo="Tipografia"
                valor={aparencia.fonte}
                aoMudar={(valor) => atualizar('fonte', valor)}
                opcoes={[
                  {
                    valor: 'esportiva',
                    titulo: 'Esportiva',
                    descricao: 'Títulos fortes e contemporâneos.',
                  },
                  {
                    valor: 'classica',
                    titulo: 'Clássica',
                    descricao: 'Títulos com um toque editorial.',
                  },
                ]}
              />
            </div>
          </Secao>
          <Secao
            icone={Eye}
            titulo="Página de reservas"
            descricao="Conte a história do seu espaço e mostre o que faz a sua arena ser especial."
          >
            <div className="grid gap-5">
              <Escolha
                rotulo="Apresentação da página"
                valor={aparencia.estilo}
                aoMudar={(valor) => atualizar('estilo', valor)}
                opcoes={[
                  {
                    valor: 'imersivo',
                    titulo: 'Foto em destaque',
                    descricao: 'Uma capa ampla recebe os jogadores.',
                  },
                  {
                    valor: 'essencial',
                    titulo: 'Texto e foto',
                    descricao: 'Apresentação dividida, com mais respiro.',
                  },
                ]}
              />
              <ImagemPersonalizada
                rotulo="Foto de capa"
                tipo="capa"
                valor={aparencia.capa}
                aoTrocar={(valor) => atualizar('capa', valor)}
              />
              <Campo
                rotulo="Chamada principal"
                value={aparencia.titulo}
                maxLength={90}
                erro={erros.titulo}
                onChange={(e) => atualizar('titulo', e.target.value)}
                ajuda="Exemplo: O ponto de encontro de quem vive o esporte."
              />
              <Campo
                rotulo="Apresentação da arena"
                value={aparencia.descricao}
                maxLength={260}
                onChange={(e) => atualizar('descricao', e.target.value)}
              />
              <Campo
                rotulo="Endereço"
                value={aparencia.endereco}
                maxLength={160}
                onChange={(e) => atualizar('endereco', e.target.value)}
                placeholder="Rua, número e bairro"
              />
              <Campo
                rotulo="Instagram da arena"
                value={aparencia.instagram}
                maxLength={64}
                erro={erros.instagram}
                onChange={(e) => atualizar('instagram', e.target.value)}
                placeholder="@sua.arena"
              />
              <fieldset>
                <legend className="text-[13px] font-semibold text-ink-2">
                  O que sua arena oferece
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {comodidades.map((item) => (
                    <label key={item} className="cursor-pointer">
                      <input
                        className="peer sr-only"
                        type="checkbox"
                        checked={aparencia.comodidades.includes(item)}
                        onChange={(e) =>
                          atualizar(
                            'comodidades',
                            e.target.checked
                              ? [...aparencia.comodidades, item]
                              : aparencia.comodidades.filter(
                                  (atual) => atual !== item,
                                ),
                          )
                        }
                      />
                      <span className="inline-flex min-h-11 items-center rounded-full border border-hair px-3 text-[12px] text-ink-2 peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:text-brand-ink peer-focus-visible:outline-2 peer-focus-visible:outline-brand-hi">
                        {item}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          </Secao>
          <div className="flex flex-wrap gap-2">
            <Button
              loading={salvando}
              disabled={!alterado && compartilhada}
              icon={<Save aria-hidden className="size-4" />}
              onClick={salvar}
            >
              Salvar identidade
            </Button>
            <Button
              variant="quiet"
              disabled={!alterado || salvando}
              onClick={descartar}
            >
              Descartar alterações
            </Button>
          </div>
          <button
            type="button"
            disabled={salvando}
            onClick={() =>
              setAparencia({ ...CONFIGURACOES_INICIAIS.aparencia })
            }
            className="min-h-11 justify-self-start text-[12px] text-ink-3 underline underline-offset-4 hover:text-ink"
          >
            Começar pela aparência de exemplo
          </button>
        </div>

        <aside
          aria-label="Prévia do meu site"
          className={cn(
            'min-w-0 lg:sticky lg:top-5',
            modo === 'editar' && 'hidden lg:block',
          )}
        >
          <div className="mb-3 flex items-center justify-between gap-2 text-[12px] text-ink-3">
            <span className="inline-flex items-center gap-2">
              <Eye aria-hidden className="size-4" />
              Prévia ao vivo
            </span>
            <span>
              {alterado
                ? 'Alterações em prévia'
                : compartilhada
                  ? 'Versão salva'
                  : 'Identidade local'}
            </span>
          </div>
          <div
            data-arena
            style={estiloArena(aparencia)}
            className="overflow-hidden rounded-xl border border-hair bg-bg text-ink shadow-xl"
          >
            <div className="border-b border-hair bg-surface px-4 py-4">
              <IdentidadeArena config={previa} />
            </div>
            <div className="p-4">
              <ApresentacaoArena config={previa} previa />
              <div className="mt-6 border-t border-hair pt-5">
                <h2 className="text-[18px] font-bold">Escolha sua quadra</h2>
                <p className="mt-2 text-[12px] text-ink-2">
                  Suas quadras e os horários disponíveis aparecem aqui.
                </p>
              </div>
            </div>
            <div className="border-t border-hair px-4 py-3 text-center text-[10px] text-ink-3">
              Reservas com ArenaFlow
            </div>
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-ink-3">
            Ao salvar, a cor, o tema, o logo e a tipografia também passam a
            identificar o seu painel.
          </p>
        </aside>
      </div>
    </>
  )
}
