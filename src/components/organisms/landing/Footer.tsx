import { Link } from 'react-router-dom'
import { MessageCircle, MapPin } from 'lucide-react'
import { Logo } from '@/components/atoms/Logo'
import { WHATSAPP_EXIBICAO, linkWhatsapp } from '@/data/landing'

const colunas = [
  {
    titulo: 'Produto',
    itens: [
      { label: 'Funcionalidades', href: '#funcionalidades' },
      { label: 'Como funciona', href: '#como-funciona' },
      { label: 'Preço', href: '#plano' },
    ],
  },
  {
    titulo: 'Começar',
    itens: [
      { label: 'Agendar demonstração', href: '#contato' },
      { label: 'Entrar no sistema', href: '/app', interno: true },
    ],
  },
]

export function Footer() {
  return (
    <footer className="bg-void">
      <div className="mx-auto max-w-[1180px] px-5 py-14 sm:px-8 xl:max-w-[1400px] 2xl:max-w-[1600px]">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <div>
            <Logo />
            <p className="mt-4 max-w-[34ch] text-[14px] leading-relaxed text-ink-2">
              Reservas, mensalistas e gestão para arenas de areia e society.
              Mais organização para quem cuida do espaço, mais facilidade para
              quem vai jogar.
            </p>
          </div>

          {colunas.map((c) => (
            <nav key={c.titulo} aria-label={c.titulo}>
              <h2 className="text-[13px] font-bold text-ink">{c.titulo}</h2>
              <ul className="mt-4 grid gap-3">
                {c.itens.map((i) => (
                  <li key={i.label}>
                    {'interno' in i && i.interno ? (
                      <Link
                        to={i.href}
                        className="text-[14px] text-ink-2 transition-colors hover:text-ink"
                      >
                        {i.label}
                      </Link>
                    ) : (
                      <a
                        href={i.href}
                        className="text-[14px] text-ink-2 transition-colors hover:text-ink"
                      >
                        {i.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <div>
            <h2 className="text-[13px] font-bold text-ink">Contato</h2>
            <ul className="mt-4 grid gap-3 text-[14px] text-ink-2">
              <li>
                <a
                  href={linkWhatsapp()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition-colors hover:text-ink"
                >
                  <MessageCircle aria-hidden className="size-4 text-ink-3" />
                  {WHATSAPP_EXIBICAO}
                </a>
              </li>
              <li className="inline-flex items-center gap-2">
                <MapPin aria-hidden className="size-4 text-ink-3" />
                Belo Horizonte, MG
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-hair pt-7 text-[12.5px] text-ink-3">
          <span>
            © {new Date().getFullYear()} ArenaFlow. Todos os direitos
            reservados.
          </span>
        </div>
      </div>
    </footer>
  )
}
