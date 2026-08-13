import type { ReactNode } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

import * as contaContabilApi from '../../api/contaContabil'
import * as exercicioFiscalApi from '../../api/exercicioFiscal'
import * as lancamentoApi from '../../api/lancamento'
import { useAuth } from '../../context/AuthContext'

interface CartaoResumoProps {
  icone: ReactNode
  titulo: string
  valor: number | undefined
  isLoading: boolean
  caminho: string
  rotuloAcao: string
}

function CartaoResumo({ icone, titulo, valor, isLoading, caminho, rotuloAcao }: CartaoResumoProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, flex: 1, minWidth: 220 }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', mb: 1.5 }}>
        <Box sx={{ color: 'primary.main', display: 'flex' }}>{icone}</Box>
        <Typography variant="body2" color="text.secondary">
          {titulo}
        </Typography>
      </Stack>
      {isLoading ? (
        <Skeleton variant="text" width={60} height={40} />
      ) : (
        <Typography variant="h1" sx={{ mb: 1.5 }}>
          {valor}
        </Typography>
      )}
      <Button
        component={RouterLink}
        to={caminho}
        size="small"
        endIcon={<ArrowForwardIcon fontSize="small" />}
      >
        {rotuloAcao}
      </Button>
    </Paper>
  )
}

export function DashboardPage() {
  const { usuario } = useAuth()

  const contasQuery = useQuery({
    queryKey: ['contas-contabeis'],
    queryFn: contaContabilApi.listarContasContabeis,
  })

  const exerciciosQuery = useQuery({
    queryKey: ['exercicios-fiscais'],
    queryFn: exercicioFiscalApi.listarExerciciosFiscais,
  })

  const lancamentosQuery = useQuery({
    queryKey: ['lancamentos', 0],
    queryFn: () => lancamentoApi.listarLancamentos(1, 1),
  })

  return (
    <Box>
      <Typography variant="h1" sx={{ mb: 0.5 }}>
        Olá, {usuario?.nome?.split(' ')[0]}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Aqui está um resumo rápido da sua contabilidade.
      </Typography>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 4 }}>
        <CartaoResumo
          icone={<AccountTreeOutlinedIcon />}
          titulo="Contas contábeis"
          valor={contasQuery.data?.length}
          isLoading={contasQuery.isLoading}
          caminho="/contas-contabeis"
          rotuloAcao="Ver plano de contas"
        />
        <CartaoResumo
          icone={<EventNoteOutlinedIcon />}
          titulo="Exercícios fiscais"
          valor={exerciciosQuery.data?.length}
          isLoading={exerciciosQuery.isLoading}
          caminho="/exercicios-fiscais"
          rotuloAcao="Ver exercícios"
        />
        <CartaoResumo
          icone={<ReceiptLongOutlinedIcon />}
          titulo="Lançamentos"
          valor={lancamentosQuery.data?.total}
          isLoading={lancamentosQuery.isLoading}
          caminho="/lancamentos"
          rotuloAcao="Ver lançamentos"
        />
      </Stack>

      {!contasQuery.isLoading && contasQuery.data?.length === 0 && (
        <Paper variant="outlined" sx={{ p: 3, bgcolor: 'background.paper' }}>
          <Typography variant="h3" sx={{ mb: 0.5 }}>
            Comece por aqui
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Ainda não tem contas contábeis. Crie o seu plano de contas e um
            exercício fiscal antes de registar o primeiro lançamento.
          </Typography>
          <Stack direction="row" spacing={1.5}>
            <Button component={RouterLink} to="/contas-contabeis" variant="contained">
              Criar plano de contas
            </Button>
            <Button component={RouterLink} to="/exercicios-fiscais" variant="outlined">
              Criar exercício fiscal
            </Button>
          </Stack>
        </Paper>
      )}
    </Box>
  )
}
