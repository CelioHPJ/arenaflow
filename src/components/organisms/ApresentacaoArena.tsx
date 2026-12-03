import { useId } from 'react'
import { ArrowDown, Check, AtSign, MapPin, MessageCircle } from 'lucide-react'
import type { ConfiguracoesArena } from '@/domain/tipos'
import { cn } from '@/lib/cn'
import { soDigitos } from '@/lib/format'
import { ComoChegar } from '@/components/molecules/ComoChegar'

export function ApresentacaoArena({
  config,
  previa = false,
}: {
  config: ConfiguracoesArena
  previa?: boolean
}) {
  const id = useId()
  const { aparencia } = config
  const imersivo = aparencia.estilo === 'imersivo'
  const conteudo = (
    <div
      className={cn(
        'relative z-10',
        imersivo
          ? 'max-w-[640px] px-6 py-12 sm:px-10 sm:py-16'
          : 'py-5 sm:py-8',
      )}
    >
      <p
        className={cn(
          'text-[11px] font-bold tracking-[0.14em] uppercase',
          imersivo ? 'text-white/80' : 'text-brand-ink',
        )}
      >
        {config.nome}
      </p>
      <h1
        id={id}
        style={{ fontSize: 'var(--arena-tamanho-titulo, 34px)' }}
        className={cn(
          'arena-chamada mt-4 leading-[1.08] font-extrabold tracking-[-0.04em] [overflow-wrap:anywhere]',
          imersivo ? 'text-white' : 'text-ink',
        )}
      >
        {aparencia.titulo || 'Seu próximo jogo começa aqui.'}
      </h1>
      {aparencia.descricao && (
        <p
          className={cn(
            'mt-5 max-w-[48ch] text-[14px] leading-relaxed sm:text-[15px]',
            imersivo ? 'text-white/85' : 'text-ink-2',
          )}
        >
          {aparencia.descricao}
        </p>
      )}
      <a
        href={previa ? undefined : '#quadras'}
        aria-disabled={previa || undefined}
        tabIndex={previa ? -1 : undefined}
        className="mt-7 inline-flex min-h-12 items-center justify-center gap-3 rounded-m bg-brand px-5 py-3 text-[14px] font-bold text-on-brand transition-colors hover:bg-brand-hi"
      >
        Escolher meu horário <ArrowDown aria-hidden className="size-4" />
      </a>
    </div>
  )

  return (
    <div className="arena-apresentacao">
      <section
        aria-labelledby={id}
        className={cn(
          'relative overflow-hidden',
          imersivo
            ? 'rounded-xl bg-surface-2'
            : aparencia.capa
              ? 'arena-layout-dividido grid items-center gap-6'
              : '',
        )}
      >
        {imersivo ? (
          <>
            {aparencia.capa && (
              <img
                src={aparencia.capa}
                alt=""
                className="absolute inset-0 size-full object-cover"
              />
            )}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(100deg, rgba(0,0,0,.84), rgba(0,0,0,.55) 60%, rgba(0,0,0,.15))',
              }}
            />
            {conteudo}
          </>
        ) : (
          <>
            {conteudo}
            {aparencia.capa && (
              <img
                src={aparencia.capa}
                alt={`Conheça a ${config.nome}`}
                className="aspect-[4/3] w-full rounded-l object-cover"
              />
            )}
          </>
        )}
      </section>

      {aparencia.comodidades.length > 0 && (
        <ul
          aria-label="Estrutura da arena"
          className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-b border-hair pb-5"
        >
          {aparencia.comodidades.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2 text-[12px] text-ink-2"
            >
              <Check aria-hidden className="size-3.5 text-brand-ink" />
              {item}
            </li>
          ))}
        </ul>
      )}

      {(aparencia.endereco || aparencia.instagram || config.telefone) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 text-[12.5px] text-ink-2">
          {aparencia.endereco && (
            <span className="flex min-w-0 items-start gap-2">
              <MapPin
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-brand-ink"
              />
              <span>{aparencia.endereco}</span>
            </span>
          )}
          <ComoChegar config={config} previa={previa} />
          {config.telefone && (
            <a
              href={
                previa
                  ? undefined
                  : `https://wa.me/55${soDigitos(config.telefone)}`
              }
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={previa ? -1 : undefined}
              className="inline-flex items-center gap-2 hover:text-brand-ink"
            >
              <MessageCircle aria-hidden className="size-4" />
              Falar com a arena
            </a>
          )}
          {aparencia.instagram && (
            <a
              href={
                previa
                  ? undefined
                  : `https://www.instagram.com/${aparencia.instagram.replace(/^@/, '')}/`
              }
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={previa ? -1 : undefined}
              className="inline-flex items-center gap-2 hover:text-brand-ink"
            >
              <AtSign aria-hidden className="size-4" />
              {aparencia.instagram.startsWith('@')
                ? aparencia.instagram
                : `@${aparencia.instagram}`}
            </a>
          )}
        </div>
      )}
    </div>
  )
}
