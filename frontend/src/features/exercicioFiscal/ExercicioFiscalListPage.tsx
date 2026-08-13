import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import AddIcon from '@mui/icons-material/Add'
import EventNoteOutlinedIcon from '@mui/icons-material/EventNoteOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'

import * as exercicioFiscalApi from '../../api/exercicioFiscal'
import { extrairMensagemErro } from '../../api/client'
import { EmptyState } from '../../components/common/EmptyState'
import { ErrorState } from '../../components/common/ErrorState'
import { LoadingState } from '../../components/common/LoadingState'
import { StatusExercicioChip } from '../../components/common/StatusChip'
import { formatarData } from '../../utils/format'
import {
  ExercicioFiscalFormDialog,
  type ExercicioFiscalFormValues,
} from './ExercicioFiscalFormDialog'

export function ExercicioFiscalListPage() {
  const queryClient = useQueryClient()
  const [dialogAberto, setDialogAberto] = useState(false)

  const { data: exercicios, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['exercicios-fiscais'],
    queryFn: exercicioFiscalApi.listarExerciciosFiscais,
  })

  const mutacaoCriar = useMutation({
    mutationFn: exercicioFiscalApi.criarExercicioFiscal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercicios-fiscais'] })
      setDialogAberto(false)
    },
  })

  function abrirCriacao() {
    mutacaoCriar.reset()
    setDialogAberto(true)
  }

  function aoSubmeter(valores: ExercicioFiscalFormValues) {
    mutacaoCriar.mutate({
      nome: valores.nome,
      dataInicio: `${valores.mesInicio}-01`,
    })
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h1">Exercícios Fiscais</Typography>
          <Typography variant="body2" color="text.secondary">
            Cada exercício gera 12 períodos mensais automaticamente.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCriacao}>
          Novo exercício
        </Button>
      </Box>

      {isLoading && <LoadingState linhas={3} />}

      {isError && <ErrorState message={extrairMensagemErro(error)} onRetry={() => refetch()} />}

      {!isLoading && !isError && exercicios && exercicios.length === 0 && (
        <EmptyState
          icon={<EventNoteOutlinedIcon />}
          title="Nenhum exercício fiscal criado"
          description="Crie o primeiro exercício para poder registar lançamentos contábeis."
          action={
            <Button variant="outlined" startIcon={<AddIcon />} onClick={abrirCriacao}>
              Novo exercício
            </Button>
          }
        />
      )}

      {!isLoading && !isError && exercicios && exercicios.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Nome</TableCell>
                <TableCell>Início</TableCell>
                <TableCell>Fim</TableCell>
                <TableCell>Estado</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {exercicios.map((exercicio) => (
                <TableRow key={exercicio.id} hover>
                  <TableCell>{exercicio.nome}</TableCell>
                  <TableCell>{formatarData(exercicio.dataInicio)}</TableCell>
                  <TableCell>{formatarData(exercicio.dataFim)}</TableCell>
                  <TableCell>
                    <StatusExercicioChip status={exercicio.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <ExercicioFiscalFormDialog
        aberto={dialogAberto}
        erroSubmissao={mutacaoCriar.error}
        aSubmeter={mutacaoCriar.isPending}
        onFechar={() => setDialogAberto(false)}
        onSubmeter={aoSubmeter}
      />
    </Box>
  )
}
