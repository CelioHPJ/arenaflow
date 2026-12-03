import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ShieldCheck, Volleyball } from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { IdentidadeArena } from '@/components/molecules/IdentidadeArena'
import { estiloArena } from '@/lib/aparencia'
import { AvisoConexao } from '@/components/organisms/AvisoConexao'
import { cn } from '@/lib/cn'
import { mascaraTelefone, soDigitos } from '@/lib/format'
import { toast } from '@/store/toast'
import { useArena } from '@/store/arena'
import type { Papel } from '@/domain/tipos'
import { ADMIN_DEMO, JOGADOR_DEMO } from '@/mock/seed'
import { fotos, img } from '@/data/landing'

const perfis: {
  papel: Papel
  titulo: string
  descricao: string
  icone: typeof Volleyball
  destino: string
}[] = [
  {
    papel: 'jogador',
    titulo: 'Jogador',
    descricao: 'Reserva horário, paga no PIX e acompanha o plano mensal.',
    icone: Volleyball,
    destino: '/app/reservar',
  },
  {
    papel: 'admin',
    titulo: 'Dono da quadra',
    descricao: 'Agenda, mensalistas, solicitações e o financeiro do mês.',
    icone: ShieldCheck,
    destino: '/app/admin',
  },
]

/** Só dígitos e pontuação de telefone: a pessoa está digitando um WhatsApp. */
const pareceTelefone = (v: string) => /^[\d\s()+-]+$/.test(v.trim())

export function Login() {
  const estabelecimento = useArena((s) => s.configuracoes)
  const navegar = useNavigate()
  const entrar = useArena((s) => s.entrar)
  const entrarPorWhatsapp = useArena((s) => s.entrarPorWhatsapp)
  const usuario = useArena((s) => s.usuario)

  const [papel, setPapel] = useState<Papel>('jogador')
  const [nome, setNome] = useState('')
  const [entrando, setEntrando] = useState(false)
  const [erro, setErro] = useState<string>()

  const perfil = perfis.find((p) => p.papel === papel)!
  const sugestao =
    papel === 'admin'
      ? { ...ADMIN_DEMO, nome: estabelecimento.responsavel }
      : JOGADOR_DEMO

  useEffect(() => {
    document.title = 'Entrar · ArenaFlow'
  }, [])

  // Já autenticado: manda direto para a área certa.
  useEffect(() => {
    if (usuario) {
      navegar(usuario.papel === 'admin' ? '/app/admin' : '/app/reservar', {
        replace: true,
      })
    }
  }, [usuario, navegar])

  async function acessar(ev: FormEvent) {
    ev.preventDefault()

    // Jogador que digitou um WhatsApp: procura no diretório de clientes em vez
    // de usar o número como nome.
    const porWhatsapp = papel === 'jogador' && pareceTelefone(nome)
    if (porWhatsapp && soDigitos(nome).length < 10) {
      setErro('Informe o WhatsApp com DDD, como (31) 9 8765-4321.')
      return
    }

    setEntrando(true)
    const u = porWhatsapp
      ? await entrarPorWhatsapp(nome)
      : await entrar(nome, papel)
    if (!u) {
      setEntrando(false)
      setErro(
        'Não encontramos esse WhatsApp entre os clientes da arena. Confira o número ou entre com seu nome.',
      )
      return
    }
    toast.ok(
      `Bem-vindo, ${u.nome.split(' ')[0]}`,
      papel === 'admin'
        ? `Painel da ${estabelecimento.nome}.`
        : 'Escolha a quadra e o horário para começar.',
    )
    navegar(perfil.destino, { replace: true })
  }

  return (
    <main
      data-arena
      style={estiloArena(estabelecimento.aparencia)}
      className="grain relative grid min-h-dvh place-items-center overflow-hidden bg-void px-5 py-10"
    >
      <div aria-hidden className="absolute inset-0">
        <img
          src={img(fotos.hero, 1400)}
          alt=""
          className="size-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-void/85 via-void/92 to-void" />
        <div className="absolute inset-x-0 top-0 h-[440px] glow-brand animate-breathe opacity-35" />
      </div>

      <div className="relative w-full max-w-[440px]">
        <AvisoConexao />
        <div className="flex flex-col items-center text-center">
          <IdentidadeArena config={estabelecimento} />
          <p className="mt-4 text-[14.5px] leading-snug text-ink-2">
            Agenda da <span className="text-ink">{estabelecimento.nome}</span>
          </p>
          <p className="mt-1 text-[13px] text-ink-3">
            {estabelecimento.cidade}
          </p>
        </div>

        <form
          onSubmit={acessar}
          className="mt-8 rounded-xl border border-hair bg-surface/85 p-6 backdrop-blur-xl sm:p-7"
        >
          <fieldset>
            <legend className="text-[13px] font-semibold text-ink-2">
              Entrar como
            </legend>
            <div role="radiogroup" className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {perfis.map((p) => {
                const ativo = p.papel === papel
                return (
                  <button
                    key={p.papel}
                    type="button"
                    role="radio"
                    aria-checked={ativo}
                    onClick={() => {
                      setPapel(p.papel)
                      setErro(undefined)
                    }}
                    className={cn(
                      'cursor-pointer rounded-m border p-4 text-left transition-all duration-200 ease-out-quint',
                      ativo
                        ? 'border-brand bg-brand-soft'
                        : 'border-hair bg-transparent hover:border-hair-2 hover:bg-white/4',
                    )}
                  >
                    <p.icone
                      aria-hidden
                      strokeWidth={1.7}
                      className={cn(
                        'size-5 transition-colors',
                        ativo ? 'text-brand-ink' : 'text-ink-3',
                      )}
                    />
                    <span
                      className={cn(
                        'mt-3 block text-[15px] font-bold tracking-[-0.02em]',
                        ativo ? 'text-ink' : 'text-ink-2',
                      )}
                    >
                      {p.titulo}
                    </span>
                    <span className="mt-1 block text-[12.5px] leading-snug text-ink-3">
                      {p.descricao}
                    </span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="mt-6">
            <label
              htmlFor="identificacao"
              className="block text-[13px] font-semibold text-ink-2"
            >
              {papel === 'jogador' ? 'Seu nome ou WhatsApp' : 'Seu nome'}
            </label>
            <input
              id="identificacao"
              value={nome}
              onChange={(e) => {
                const v = e.target.value
                setNome(
                  papel === 'jogador' && pareceTelefone(v)
                    ? mascaraTelefone(v)
                    : v,
                )
                setErro(undefined)
              }}
              placeholder={sugestao.nome}
              autoComplete="name"
              aria-invalid={!!erro}
              aria-describedby="identificacao-ajuda"
              className={cn(
                'mt-2 w-full rounded-m border bg-bg px-3.5 py-3 text-[15px] text-ink placeholder:text-ink-3 transition-[border-color,box-shadow] duration-200 focus:border-brand-hi focus:ring-3 focus:ring-brand/25 focus:outline-none',
                erro ? 'border-danger/70' : 'border-hair',
              )}
            />
            {erro ? (
              <p
                id="identificacao-ajuda"
                className="mt-2 text-[12.5px] leading-relaxed text-danger-ink"
              >
                {erro}
              </p>
            ) : (
              <p
                id="identificacao-ajuda"
                className="mt-2 text-[12.5px] leading-relaxed text-ink-3"
              >
                Deixe em branco para entrar como{' '}
                <span className="text-ink-2">{sugestao.nome}</span>, o perfil de
                teste já preenchido com dados.
                {papel === 'jogador' && (
                  <>
                    {' '}
                    Já é cliente? Digite seu WhatsApp — o do perfil de teste é{' '}
                    <span className="num text-ink-2">
                      {JOGADOR_DEMO.telefone}
                    </span>
                    .
                  </>
                )}
              </p>
            )}
          </div>

          <Button
            type="submit"
            size="lg"
            block
            loading={entrando}
            className="mt-7"
            iconRight={
              entrando ? undefined : (
                <ArrowRight aria-hidden className="size-4" />
              )
            }
          >
            {entrando
              ? 'Entrando…'
              : `Entrar como ${perfil.titulo.toLowerCase()}`}
          </Button>

          <p className="mt-4 text-center text-[12px] leading-relaxed text-ink-3">
            Ambiente de demonstração, com dados de exemplo.
          </p>
        </form>

        <div className="mt-6 flex flex-col items-center gap-2 text-center">
          <Link to="/">
            <Button
              variant="quiet"
              size="sm"
              icon={<ArrowLeft aria-hidden className="size-4" />}
            >
              Voltar para o site
            </Button>
          </Link>
          <Link
            to="/reservar"
            className="text-[12.5px] text-ink-3 underline underline-offset-2 transition-colors hover:text-ink-2"
          >
            Simular o link público de reserva (sem login)
          </Link>
        </div>
      </div>
    </main>
  )
}
