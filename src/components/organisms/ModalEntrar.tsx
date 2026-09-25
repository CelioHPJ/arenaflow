import { useState, type FormEvent } from 'react'
import { Button } from '@/components/atoms/Button'
import { Campo } from '@/components/molecules/Campo'
import { Modal } from '@/components/molecules/Modal'
import { mascaraTelefone, soDigitos } from '@/lib/format'
import { useArena } from '@/store/arena'
import { toast } from '@/store/toast'

/**
 * "Já tenho conta" do link público: quem chega sem login entra só com o
 * WhatsApp, sem precisar começar uma reserva. Número desconhecido não é erro —
 * vira a porta de cadastro, pedindo só o nome, como no meio do fluxo de reserva.
 */
export function ModalEntrar({
  aberto,
  aoFechar,
}: {
  aberto: boolean
  aoFechar: () => void
}) {
  const entrarPorWhatsapp = useArena((s) => s.entrarPorWhatsapp)
  const identificar = useArena((s) => s.identificar)
  const [telefone, setTelefone] = useState('')
  const [nome, setNome] = useState('')
  const [novo, setNovo] = useState(false)
  const [erros, setErros] = useState<{ telefone?: string; nome?: string }>({})
  const [enviando, setEnviando] = useState(false)

  function fechar() {
    setTelefone('')
    setNome('')
    setNovo(false)
    setErros({})
    aoFechar()
  }

  function boasVindas(nomeCompleto: string, criada: boolean) {
    const primeiro = nomeCompleto.split(' ')[0]
    toast.ok(
      criada ? `Prazer, ${primeiro}!` : `Boa te ver de novo, ${primeiro}!`,
      criada
        ? 'Sua conta foi criada. Agora é só escolher a quadra.'
        : 'Suas reservas e seu plano já estão no menu lá em cima.',
    )
  }

  async function enviar(ev: FormEvent) {
    ev.preventDefault()

    if (soDigitos(telefone).length < 10) {
      setErros({ telefone: 'Informe o WhatsApp com DDD, como (11) 9 8765-4321.' })
      return
    }

    if (novo) {
      if (nome.trim().length < 3) {
        setErros({ nome: 'Escreva seu nome completo.' })
        return
      }
      setEnviando(true)
      const { usuario } = await identificar(nome, telefone)
      setEnviando(false)
      boasVindas(usuario.nome, true)
      fechar()
      return
    }

    setEnviando(true)
    const usuario = await entrarPorWhatsapp(telefone)
    setEnviando(false)
    if (usuario) {
      boasVindas(usuario.nome, false)
      fechar()
    } else {
      setNovo(true)
    }
  }

  return (
    <Modal
      aberto={aberto}
      aoFechar={fechar}
      travado={enviando}
      titulo={novo ? 'Primeira vez por aqui?' : 'Entrar'}
      descricao={
        novo
          ? 'Não achamos esse WhatsApp. Diga seu nome e criamos sua conta agora.'
          : 'Use o WhatsApp que você já usou para reservar aqui.'
      }
    >
      <form id="form-entrar" onSubmit={enviar} className="grid gap-5">
        <Campo
          rotulo="WhatsApp"
          value={telefone}
          onChange={(e) => {
            setTelefone(mascaraTelefone(e.target.value))
            setNovo(false)
            setErros({})
          }}
          placeholder="(11) 9 8765-4321"
          inputMode="tel"
          autoComplete="tel"
          autoFocus
          erro={erros.telefone}
        />

        {novo && (
          <Campo
            rotulo="Seu nome"
            value={nome}
            onChange={(e) => {
              setNome(e.target.value)
              setErros({})
            }}
            placeholder="Seu nome completo"
            autoComplete="name"
            autoFocus
            erro={erros.nome}
          />
        )}

        <Button type="submit" block loading={enviando}>
          {enviando ? 'Entrando…' : novo ? 'Criar conta e entrar' : 'Entrar'}
        </Button>
      </form>
    </Modal>
  )
}
