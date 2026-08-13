import { useState } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import { extrairMensagemErro } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { AuthLayout } from './AuthLayout'

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Indique o e-mail.').email('E-mail inválido.'),
  senha: z.string().min(1, 'Indique a senha.'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [erro, setErro] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  async function aoSubmeter(valores: LoginFormValues) {
    setErro(null)

    try {
      await login(valores)
      navigate('/', { replace: true })
    } catch (error) {
      setErro(extrairMensagemErro(error, 'E-mail ou senha inválidos.'))
    }
  }

  return (
    <AuthLayout
      titulo="Entrar"
      subtitulo="Aceda à sua conta para continuar."
    >
      <Box component="form" onSubmit={handleSubmit(aoSubmeter)} noValidate>
        {erro && (
          <Alert severity="error" role="alert" sx={{ mb: 2 }}>
            {erro}
          </Alert>
        )}

        <TextField
          {...register('email')}
          label="E-mail"
          type="email"
          fullWidth
          margin="normal"
          autoComplete="email"
          autoFocus
          error={Boolean(errors.email)}
          helperText={errors.email?.message}
        />

        <TextField
          {...register('senha')}
          label="Senha"
          type="password"
          fullWidth
          margin="normal"
          autoComplete="current-password"
          error={Boolean(errors.senha)}
          helperText={errors.senha?.message}
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={isSubmitting}
          sx={{ mt: 2, mb: 1.5 }}
        >
          {isSubmitting ? 'A entrar…' : 'Entrar'}
        </Button>

        <Typography variant="body2" color="text.secondary" align="center">
          Ainda não tem conta?{' '}
          <Link component={RouterLink} to="/signup">
            Criar organização
          </Link>
        </Typography>
      </Box>
    </AuthLayout>
  )
}
