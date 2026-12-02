import { useId, useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { Button } from '@/components/atoms/Button'

export function ImagemPersonalizada({
  rotulo,
  valor,
  aoTrocar,
  tipo,
}: {
  rotulo: string
  valor: string
  aoTrocar: (valor: string) => void
  tipo: 'logo' | 'capa'
}) {
  const id = useId()
  const arquivo = useRef<HTMLInputElement>(null)
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  const limite = tipo === 'logo' ? 300 * 1024 : 1024 * 1024

  async function selecionar(file: File | undefined) {
    if (!file) return
    setErro('')
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setErro('Escolha uma imagem PNG, JPG ou WebP.')
      return
    }
    if (file.size > limite) {
      setErro(
        `A imagem deve ter até ${tipo === 'logo' ? '300 KB' : '1 MB'}. Escolha uma versão menor.`,
      )
      return
    }
    setCarregando(true)
    try {
      const imagem = await new Promise<string>((resolve, reject) => {
        const leitor = new FileReader()
        leitor.onload = () => resolve(String(leitor.result))
        leitor.onerror = () => reject(new Error())
        leitor.readAsDataURL(file)
      })
      await new Promise<void>((resolve, reject) => {
        const teste = new Image()
        teste.onload = () => resolve()
        teste.onerror = () => reject(new Error())
        teste.src = imagem
      })
      aoTrocar(imagem)
    } catch {
      setErro('Não conseguimos abrir a imagem. Tente outro arquivo.')
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div>
      <p id={`${id}-rotulo`} className="text-[13px] font-semibold text-ink-2">
        {rotulo}
      </p>
      <div className="mt-2 flex items-center gap-4 rounded-m border border-hair bg-bg p-3">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-s border border-hair bg-surface-2">
          {valor ? (
            <img
              src={valor}
              alt={`Prévia: ${rotulo.toLowerCase()}`}
              className={
                tipo === 'logo'
                  ? 'size-full object-contain'
                  : 'size-full object-cover'
              }
            />
          ) : (
            <ImagePlus aria-hidden className="size-5 text-ink-3" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <input
            ref={arquivo}
            id={id}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            tabIndex={-1}
            aria-labelledby={`${id}-rotulo`}
            onChange={(e) => {
              void selecionar(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          <Button
            type="button"
            variant="line"
            size="sm"
            loading={carregando}
            onClick={() => arquivo.current?.click()}
          >
            {valor ? 'Trocar imagem' : 'Escolher imagem'}
          </Button>
          <p className="mt-2 text-[11.5px] text-ink-3">
            PNG, JPG ou WebP · até {tipo === 'logo' ? '300 KB' : '1 MB'}
          </p>
        </div>
        {valor && (
          <Button
            type="button"
            variant="quiet"
            size="sm"
            aria-label={`Remover ${rotulo.toLowerCase()}`}
            icon={<Trash2 aria-hidden className="size-4" />}
            onClick={() => {
              aoTrocar('')
              setErro('')
            }}
          />
        )}
      </div>
      {erro && (
        <p role="alert" className="mt-2 text-[12px] text-danger-ink">
          {erro}
        </p>
      )}
    </div>
  )
}
