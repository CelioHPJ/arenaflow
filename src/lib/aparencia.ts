import type { CSSProperties } from 'react'
import type { AparenciaArena } from '@/domain/tipos'

export const corValida = (cor: string) => /^#[0-9a-f]{6}$/i.test(cor)

/** Mantém o texto dos controles legível mesmo com amarelo ou outras cores claras. */
export function textoSobreCor(cor: string) {
  const hex = corValida(cor) ? cor : '#086ABC'
  const rgb = [1, 3, 5].map((i) => {
    const canal = parseInt(hex.slice(i, i + 2), 16) / 255
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4
  })
  const luminancia = rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722
  return 1.05 / (luminancia + 0.05) >= (luminancia + 0.05) / 0.05
    ? '#FFFFFF'
    : '#000000'
}

/** Variáveis limitadas à arena: a landing do ArenaFlow mantém sua identidade. */
export function estiloArena(aparencia: AparenciaArena): CSSProperties {
  const cor = corValida(aparencia.cor) ? aparencia.cor : '#086ABC'
  const claro = aparencia.tema === 'claro'
  return {
    colorScheme: claro ? 'light' : 'dark',
    '--color-brand': cor,
    '--color-brand-hi': `color-mix(in srgb, ${cor} 80%, ${claro ? 'black' : 'white'})`,
    '--color-brand-soft': `color-mix(in srgb, ${cor} 15%, ${claro ? '#ffffff' : '#15171c'})`,
    '--color-brand-ink': `color-mix(in srgb, ${cor} ${claro ? '55%, black' : '40%, white'})`,
    '--color-on-brand': textoSobreCor(cor),
    '--color-accent': claro
      ? `color-mix(in srgb, ${cor} 65%, black)`
      : `color-mix(in srgb, ${cor} 45%, white)`,
    '--arena-font-titulo':
      aparencia.fonte === 'classica'
        ? 'Georgia, "Times New Roman", serif'
        : 'Archivo, ui-sans-serif, system-ui, sans-serif',
    ...(claro
      ? {
          '--color-void': '#F0F1F3',
          '--color-bg': '#F8F9FA',
          '--color-surface': '#FFFFFF',
          '--color-surface-2': '#EAECF0',
          '--color-ink': '#171A21',
          '--color-ink-2': '#4B5260',
          '--color-ink-3': '#646C79',
          '--color-hair': '#171A211A',
          '--color-hair-2': '#171A2133',
          '--color-ok-soft': '#DCFCE7',
          '--color-ok-ink': '#166534',
          '--color-warn-soft': '#FEF3C7',
          '--color-warn-ink': '#854D0E',
          '--color-danger-soft': '#FFE4E6',
          '--color-danger-ink': '#9F1239',
        }
      : {
          '--color-void': '#050609',
          '--color-bg': '#0A0C10',
          '--color-surface': '#15171C',
          '--color-surface-2': '#202329',
          '--color-ink': '#F3F4F7',
          '--color-ink-2': '#A5A9B1',
          '--color-ink-3': '#7F838B',
          '--color-hair': '#FFFFFF1A',
          '--color-hair-2': '#FFFFFF33',
          '--color-ok-soft': 'oklch(0.275 0.04 160)',
          '--color-ok-ink': 'oklch(0.83 0.11 160)',
          '--color-warn-soft': 'oklch(0.275 0.04 85)',
          '--color-warn-ink': 'oklch(0.85 0.12 85)',
          '--color-danger-soft': 'oklch(0.275 0.04 25)',
          '--color-danger-ink': 'oklch(0.83 0.11 25)',
        }),
  } as CSSProperties
}
