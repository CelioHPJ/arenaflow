import { useState, type FormEvent } from 'react'
import { ArrowRight, CircleCheckBig, MessageCircle } from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { Reveal } from '@/components/atoms/Reveal'
import { toast } from '@/store/toast'
import { mascaraTelefone, soDigitos } from '@/lib/format'
import { linkWhatsapp, planos, type PlanoId } from '@/data/landing'
import { cn } from '@/lib/cn'

interface Campos {
  nome: string
  whatsapp: string
  quadra: string
}

type Erros = Partial<Record<keyof Campos, string>>

function validar(c: Campos): Erros {
  const e: Erros = {}
  if (c.nome.trim().length < 3) e.nome = 'Escreva seu nome completo.'
  if (soDigitos(c.whatsapp).length < 10)
    e.whatsapp = 'Informe o número com DDD, como (31) 9 8765-4321.'
  if (c.quadra.trim().length < 2) e.quadra = 'Como se chama a sua quadra?'
  return e
}

function Campo({
  id,
  rotulo,
  erro,
  ...props
}: {
  id: string
  rotulo: string
  erro?: string
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-[13px] font-semibold text-ink-2"
      >
        {rotulo}
      </label>
      <input
        id={id}
        aria-invalid={!!erro}
        aria-describedby={erro ? `${id}-erro` : undefined}
        {...props}
        className={cn(
          'mt-2 w-full rounded-m border bg-bg px-3.5 py-3 text-[15px] text-ink',
          'placeholder:text-ink-2 transition-[border-color,box-shadow] duration-200',
          'focus:border-brand-hi focus:outline-none focus:ring-3 focus:ring-brand/25',
          erro ? 'border-danger/70' : 'border-hair',
        )}
      />
      {erro && (
        <p id={`${id}-erro`} className="mt-2 text-[12.5px] text-danger-ink">
          {erro}
        </p>
      )}
    </div>
  )
}

export function Contato({
  planoInteresse,
  onMudarPlano,
}: {
  planoInteresse: PlanoId | ''
  onMudarPlano: (plano: PlanoId | '') => void
}) {
  const [campos, setCampos] = useState<Campos>({
    nome: '',
    whatsapp: '',
    quadra: '',
  })
  const [erros, setErros] = useState<Erros>({})
  const [enviado, setEnviado] = useState<string | null>(null)

  const set = (k: keyof Campos) => (v: string) => {
    setCampos((c) => ({ ...c, [k]: v }))
    setErros((e) => ({ ...e, [k]: undefined }))
  }

  function enviar(ev: FormEvent) {
    ev.preventDefault()
    const e = validar(campos)
    setErros(e)
    if (Object.keys(e).length) {
      toast.warn(
        'Faltou preencher',
        'Confira os campos marcados e envie de novo.',
      )
      return
    }

    // Sem back-end ainda: o pedido vai como mensagem pronta no WhatsApp
    // comercial. Abre na mesma chamada do clique para o navegador não
    // bloquear a nova aba.
    const link = linkWhatsapp(
      `Olá! Quero agendar uma demonstração do ArenaFlow.\n\n` +
        `Nome: ${campos.nome.trim()}\n` +
        `WhatsApp: ${campos.whatsapp}\n` +
        `Quadra: ${campos.quadra.trim()}\n` +
        `Plano de interesse: ${planos.find((p) => p.id === planoInteresse)?.nome ?? 'Quero ajuda para escolher'}`,
    )
    window.open(link, '_blank', 'noopener,noreferrer')
    setEnviado(link)
  }

  return (
    <section
      id="contato"
      className="grain relative overflow-hidden faixa-noturna-aberta scroll-mt-20 py-20 sm:py-28"
    >
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[420px] glow-brand fade-topo animate-breathe opacity-35"
      />

      <div className="relative mx-auto max-w-[1180px] px-5 sm:px-8 xl:max-w-[1400px] 2xl:max-w-[1600px]">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-16">
          <Reveal>
            <h2 className="display max-w-[14ch] text-[clamp(1.9rem,5.4vw,3.25rem)] text-ink">
              Veja o ArenaFlow na rotina da sua arena.
            </h2>
            <p className="mt-5 max-w-[48ch] text-[16.5px] leading-relaxed text-ink-2">
              Conheça a agenda, a experiência do jogador e as opções de
              personalização em uma conversa. Conte como sua arena funciona e
              veja como o ArenaFlow pode ajudar no dia a dia.
            </p>

            <div className="mt-9 border-t border-hair pt-7">
              <p className="text-[13.5px] font-semibold text-ink-3">
                Prefere resolver agora?
              </p>
              <a
                href={linkWhatsapp(
                  'Olá! Tenho uma quadra e quero conhecer o ArenaFlow.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block"
              >
                <Button
                  variant="line"
                  icon={<MessageCircle aria-hidden className="size-4" />}
                >
                  Chamar no WhatsApp
                </Button>
              </a>
            </div>
          </Reveal>

          <Reveal delay={90}>
            <div className="rounded-xl border border-hair bg-surface p-7 sm:p-8">
              {enviado ? (
                <div className="animate-fade py-6 text-center">
                  <CircleCheckBig
                    aria-hidden
                    className="mx-auto size-11 text-ok"
                    strokeWidth={1.5}
                  />
                  <h3 className="mt-5 text-[20px] font-bold tracking-[-0.025em] text-ink">
                    Falta só enviar, {campos.nome.split(' ')[0]}.
                  </h3>
                  <p className="mx-auto mt-3 max-w-[36ch] text-[14.5px] leading-relaxed text-ink-2">
                    Abrimos o WhatsApp com o seu pedido já escrito. Toque em
                    enviar e a gente marca a demonstração da {campos.quadra}.
                  </p>
                  <a
                    href={enviado}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-block"
                  >
                    <Button
                      variant="line"
                      icon={<MessageCircle aria-hidden className="size-4" />}
                    >
                      Abrir o WhatsApp de novo
                    </Button>
                  </a>
                  <br />
                  <Button
                    variant="quiet"
                    size="sm"
                    className="mt-3"
                    onClick={() => {
                      setEnviado(null)
                      setCampos({ nome: '', whatsapp: '', quadra: '' })
                      onMudarPlano('')
                    }}
                  >
                    Enviar outro pedido
                  </Button>
                </div>
              ) : (
                <form onSubmit={enviar} noValidate>
                  <h3 className="text-[18px] font-bold tracking-[-0.025em] text-ink">
                    Agendar demonstração
                  </h3>
                  <p className="mt-2 text-[13.5px] text-ink-3">
                    Conte sobre sua arena. Sem cadastro, sem cartão.
                  </p>

                  <div className="mt-7 grid gap-5">
                    <Campo
                      id="nome"
                      rotulo="Seu nome"
                      placeholder="Marcelo Andrade"
                      autoComplete="name"
                      value={campos.nome}
                      erro={erros.nome}
                      onChange={(e) => set('nome')(e.target.value)}
                    />
                    <Campo
                      id="whatsapp"
                      rotulo="WhatsApp"
                      placeholder="(31) 9 8765-4321"
                      inputMode="tel"
                      autoComplete="tel"
                      value={campos.whatsapp}
                      erro={erros.whatsapp}
                      onChange={(e) =>
                        set('whatsapp')(mascaraTelefone(e.target.value))
                      }
                    />
                    <Campo
                      id="quadra"
                      rotulo="Nome da quadra"
                      placeholder="Arena Vila Nova"
                      autoComplete="organization"
                      value={campos.quadra}
                      erro={erros.quadra}
                      onChange={(e) => set('quadra')(e.target.value)}
                    />
                    <div>
                      <label
                        htmlFor="plano-interesse"
                        className="block text-[13px] font-semibold text-ink-2"
                      >
                        Plano de interesse
                      </label>
                      <select
                        id="plano-interesse"
                        value={planoInteresse}
                        onChange={(e) =>
                          onMudarPlano(e.target.value as PlanoId | '')
                        }
                        className="mt-2 min-h-12 w-full rounded-m border border-hair bg-bg px-3.5 py-3 text-[15px] text-ink focus:border-brand-hi focus:outline-none focus:ring-3 focus:ring-brand/25"
                      >
                        <option value="">Quero ajuda para escolher</option>
                        {planos.map((plano) => (
                          <option key={plano.id} value={plano.id}>
                            {plano.nome} — {plano.capacidade.toLowerCase()}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    size="lg"
                    block
                    className="mt-7"
                    iconRight={<ArrowRight aria-hidden className="size-4" />}
                  >
                    Quero a demonstração
                  </Button>
                  <p className="mt-4 text-center text-[12px] leading-relaxed text-ink-3">
                    Usamos seus dados só para marcar a conversa. Nada de lista
                    de disparo.
                  </p>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
