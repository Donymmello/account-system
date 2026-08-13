import type { ReactNode } from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'

interface AuthLayoutProps {
  titulo: string
  subtitulo: string
  children: ReactNode
}

export function AuthLayout({ titulo, subtitulo, children }: AuthLayoutProps) {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        px: 2,
      }}
    >
      <Paper
        variant="outlined"
        sx={{ width: '100%', maxWidth: 420, p: { xs: 3, sm: 4 } }}
      >
        <Typography variant="h1" sx={{ mb: 0.5 }}>
          {titulo}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {subtitulo}
        </Typography>
        {children}
      </Paper>
    </Box>
  )
}
