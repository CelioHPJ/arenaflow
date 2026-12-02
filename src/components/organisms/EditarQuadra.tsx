import { useState, type FormEvent } from 'react'
import { Save } from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { Campo } from '@/components/molecules/Campo'
import { Modal } from '@/components/molecules/Modal'
import { Pills } from '@/components/molecules/Pills'
import type { Esporte, Quadra } from '@/domain/tipos'
import { useArena } from '@/store/arena'
import { toast } from '@/store/toast'

const modalidades: { valor: Esporte; rotulo: string }[] = [
  { valor: 'areia', rotulo: 'Areia' },
  { valor: 'society', rotulo: 'Society' },
]

/** Montado a cada abertura: o formulário começa com os dados da quadra atual. */
export function EditarQuadra({
  quadra,
  aoFechar,
}: {
  quadra?: Quadra
  aoFechar: () => void
}) {
  const salvar = useArena((s) => s.salvarQuadra)
  const quadras = useArena((s) => s.quadras)
  const [nome, setNome] = useState(quadra?.nome ?? '')
  const [esporte, setEsporte] = useState<Esporte>(quadra?.esporte ?? 'areia')
  const [descricao, setDescricao] = useState(quadra?.descricao ?? '')
  const [preco, setPreco] = useState(quadra ? String(quadra.precoHora) : '')
  const [abre, setAbre] = useState(String(quadra?.abre ?? 7))
  const [encerra, setEncerra] = useState(String((quadra?.fecha ?? 22) + 1))
  const [foto, setFoto] = useState(quadra?.foto ?? '')
  const [erros, setErros] = useState<Record<string, string>>({})
  const [salvando, setSalvando] = useState(false)
  const [erroSalvar, setErroSalvar] = useState('')

  async function enviar(ev: FormEvent) {
    ev.preventDefault()
    if (salvando) return
    const novos: Record<string, string> = {}
    const valor = Number(preco)
    const inicio = Number(abre)
    const fim = Number(encerra)
    if (nome.trim().length < 3)
      novos.nome = 'Dê um nome de pelo menos 3 letras à quadra.'
    if (!Number.isFinite(valor) || valor <= 0)
      novos.preco = 'Informe um valor maior que zero.'
    if (abre === '' || !Number.isInteger(inicio) || inicio < 0 || inicio > 23)
      novos.abre = 'Escolha uma hora cheia entre 0 e 23.'
    if (
      encerra === '' ||
      !Number.isInteger(fim) ||
      fim < 1 ||
      fim > 24 ||
      fim <= inicio
    )
      novos.encerra = 'O fechamento deve ser depois da abertura, até 24h.'
    if (foto.trim()) {
      try {
        const url = new URL(foto.trim())
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error()
      } catch {
        novos.foto =
          'Cole um endereço de imagem que comece com https:// ou http://.'
      }
    }
    setErros(novos)
    setErroSalvar('')
    if (Object.keys(novos).length) return

    setSalvando(true)
    try {
      const fotoExemplo =
        quadras.find((q) => q.esporte === esporte)?.foto ??
        quadras[0]?.foto ??
        ''
      await salvar({
        id: quadra?.id,
        nome,
        esporte,
        descricao:
          descricao.trim() ||
          (esporte === 'areia' ? 'Quadra de areia' : 'Futebol society'),
        precoHora: valor,
        abre: inicio,
        fecha: fim - 1,
        foto: foto.trim() || fotoExemplo,
      })
      toast.ok(
        quadra ? 'Quadra atualizada' : 'Quadra cadastrada',
        'Os dados já aparecem na agenda e no link de reserva.',
      )
      aoFechar()
    } catch (erro) {
      setErroSalvar(
        erro instanceof Error
          ? erro.message
          : 'Não foi possível salvar a quadra. Tente novamente.',
      )
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Modal
      aberto
      aoFechar={aoFechar}
      travado={salvando}
      titulo={quadra ? 'Editar quadra' : 'Nova quadra'}
      descricao="Defina como a quadra aparece para quem vai reservar."
      rodape={
        <>
          <Button variant="quiet" onClick={aoFechar} disabled={salvando}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="form-quadra"
            loading={salvando}
            icon={<Save aria-hidden className="size-4" />}
          >
            {salvando ? 'Salvando…' : 'Salvar quadra'}
          </Button>
        </>
      }
    >
      <form
        id="form-quadra"
        onSubmit={enviar}
        noValidate
        className="grid gap-5"
      >
        <Campo
          rotulo="Nome da quadra"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          erro={erros.nome}
          autoFocus
          maxLength={80}
        />
        <fieldset>
          <legend className="mb-2 text-[13px] font-semibold text-ink-2">
            Modalidade
          </legend>
          <Pills
            rotulo="Modalidade da quadra"
            valor={esporte}
            opcoes={modalidades}
            aoEscolher={setEsporte}
          />
        </fieldset>
        <Campo
          rotulo="Descrição"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          placeholder="Coberta · iluminada · vestiário"
          maxLength={200}
        />
        <Campo
          rotulo="Preço por hora (R$)"
          type="number"
          inputMode="decimal"
          min="0.01"
          step="0.01"
          value={preco}
          onChange={(e) => setPreco(e.target.value)}
          erro={erros.preco}
        />
        <div className="grid grid-cols-2 gap-4">
          <Campo
            rotulo="Abre às"
            type="number"
            min={0}
            max={23}
            step={1}
            value={abre}
            onChange={(e) => setAbre(e.target.value)}
            erro={erros.abre}
            ajuda="Hora cheia, de 0 a 23."
          />
          <Campo
            rotulo="Fecha às"
            type="number"
            min={1}
            max={24}
            step={1}
            value={encerra}
            onChange={(e) => setEncerra(e.target.value)}
            erro={erros.encerra}
            ajuda="23 significa fechar às 23h."
          />
        </div>
        <Campo
          rotulo="Endereço da foto"
          type="url"
          value={foto}
          onChange={(e) => setFoto(e.target.value)}
          erro={erros.foto}
          ajuda="Opcional. Sem endereço, usamos uma foto de exemplo da modalidade."
        />
        {erroSalvar && (
          <p
            role="alert"
            className="rounded-m bg-danger-soft p-3 text-[13px] leading-relaxed text-danger-ink"
          >
            {erroSalvar}
          </p>
        )}
        {quadra && (
          <p className="text-[12.5px] leading-relaxed text-ink-3">
            As reservas e mensalidades já combinadas mantêm seus valores. O novo
            preço vale para as próximas contratações.
          </p>
        )}
      </form>
    </Modal>
  )
}
