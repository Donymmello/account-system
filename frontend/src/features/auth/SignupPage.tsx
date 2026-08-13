import { useRef, useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { extrairMensagemErro } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { AuthLayout } from './AuthLayout'

const signupSchema = z.object({
  organizacao: z.object({
    nome: z.string().trim().min(2, 'Indique o nome da organização.').max(150),
    identificador: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, 'Indique um identificador.')
      .regex(/^[a-z0-9-]+$/, 'Use apenas letras minúsculas, números e hífen.'),
  }),
  usuario: z.object({
    nome: z.string().trim().min(2, 'Indique o seu nome.').max(150),
    email: z.string().trim().min(1, 'Indique o e-mail.').email('E-mail inválido.'),
    senha: z.string().min(8, 'A senha precisa de pelo menos 8 caracteres.'),
  }),
})

type SignupFormValues = z.infer<typeof signupSchema>

function paraIdentificador(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function SignupPage() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [erro, setErro] = useState<string | null>(null)
  const identificadorEditadoManualmente = useRef(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({ resolver: zodResolver(signupSchema) })

  async function aoSubmeter(valores: SignupFormValues) {
    setErro(null)

    try {
      await signup(valores)
      navigate('/', { replace: true })
    } catch (error) {
      setErro(extrairMensagemErro(error, 'Não foi possível criar a organização.'))
    }
  }

  return (
    <AuthLayout
      titulo="Criar organização"
      subtitulo="Configure a sua empresa e a conta de administrador."
    >
      <Box component="form" onSubmit={handleSubmit(aoSubmeter)} noValidate>
        {erro && (
          <Alert severity="error" role="alert" sx={{ mb: 2 }}>
            {erro}
          </Alert>
        )}

        <Typography variant="h3" sx={{ mt: 1, mb: 1 }}>
          Organização
        </Typography>

        <TextField
          {...register('organizacao.nome', {
            onChange: (evento: React.ChangeEvent<HTMLInputElement>) => {
              if (!identificadorEditadoManualmente.current) {
                setValue('organizacao.identificador', paraIdentificador(evento.target.value))
              }
            },
          })}
          label="Nome da organização"
          fullWidth
          margin="normal"
          autoFocus
          error={Boolean(errors.organizacao?.nome)}
          helperText={errors.organizacao?.nome?.message}
        />

        <TextField
          {...register('organizacao.identificador', {
            onChange: () => {
              identificadorEditadoManualmente.current = true
            },
          })}
          label="Identificador"
          fullWidth
          margin="normal"
          helperText={
            errors.organizacao?.identificador?.message ??
            'Usado internamente para identificar a organização (ex.: minha-empresa).'
          }
          error={Boolean(errors.organizacao?.identificador)}
        />

        <Divider sx={{ my: 2.5 }} />

        <Typography variant="h3" sx={{ mb: 1 }}>
          A sua conta
        </Typography>

        <TextField
          {...register('usuario.nome')}
          label="O seu nome"
          fullWidth
          margin="normal"
          error={Boolean(errors.usuario?.nome)}
          helperText={errors.usuario?.nome?.message}
        />

        <TextField
          {...register('usuario.email')}
          label="E-mail"
          type="email"
          fullWidth
          margin="normal"
          autoComplete="email"
          error={Boolean(errors.usuario?.email)}
          helperText={errors.usuario?.email?.message}
        />

        <TextField
          {...register('usuario.senha')}
          label="Senha"
          type="password"
          fullWidth
          margin="normal"
          autoComplete="new-password"
          error={Boolean(errors.usuario?.senha)}
          helperText={errors.usuario?.senha?.message ?? 'Mínimo de 8 caracteres.'}
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={isSubmitting}
          sx={{ mt: 2, mb: 1.5 }}
        >
          {isSubmitting ? 'A criar…' : 'Criar organização'}
        </Button>

        <Typography variant="body2" color="text.secondary" align="center">
          Já tem conta? <Link component={RouterLink} to="/login">Entrar</Link>
        </Typography>
      </Box>
    </AuthLayout>
  )
}
