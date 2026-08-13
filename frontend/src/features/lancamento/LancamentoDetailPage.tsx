import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'

import * as lancamentoApi from '../../api/lancamento'
import { extrairMensagemErro } from '../../api/client'
import { ErrorState } from '../../components/common/ErrorState'
import { LoadingState } from '../../components/common/LoadingState'
import { StatusLancamentoChip } from '../../components/common/StatusChip'
import { formatarData, formatarValor } from '../../utils/format'

export function LancamentoDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [confirmacao, setConfirmacao] = useState<'publicar' | 'anular' | null>(null)

  const lancamentoId = Number(id)

  const { data: lancamento, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['lancamentos', lancamentoId],
    queryFn: () => lancamentoApi.obterLancamento(lancamentoId),
    enabled: Number.isFinite(lancamentoId),
  })

  const mutacaoPublicar = useMutation({
    mutationFn: () => lancamentoApi.publicarLancamento(lancamentoId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lancamentos'] })
      setConfirmacao(null)
    },
  })

  const mutacaoAnular = useMutation({
    mutationFn: () => lancamentoApi.anularLancamento(lancamentoId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lancamentos'] })
      setConfirmacao(null)
    },
  })

  const aExecutarAcao = mutacaoPublicar.isPending || mutacaoAnular.isPending

  function confirmar() {
    if (confirmacao === 'publicar') mutacaoPublicar.mutate()
    if (confirmacao === 'anular') mutacaoAnular.mutate()
  }

  return (
    <Box>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/lancamentos')}
        sx={{ mb: 2 }}
        color="inherit"
      >
        Voltar
      </Button>

      {isLoading && <LoadingState linhas={5} />}

      {isError && <ErrorState message={extrairMensagemErro(error)} onRetry={() => refetch()} />}

      {!isLoading && !isError && lancamento && (
        <>
          <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
            <Box>
              <Typography variant="h1">{lancamento.historico}</Typography>
              <Typography variant="body2" color="text.secondary">
                {formatarData(lancamento.data)}
              </Typography>
            </Box>
            <StatusLancamentoChip status={lancamento.status} />
          </Stack>

          {(mutacaoPublicar.isError || mutacaoAnular.isError) && (
            <Alert severity="error" role="alert" sx={{ mb: 2 }}>
              {extrairMensagemErro(mutacaoPublicar.error ?? mutacaoAnular.error)}
            </Alert>
          )}

          <Paper variant="outlined">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Conta</TableCell>
                  <TableCell>Tipo</TableCell>
                  <TableCell align="right">Valor</TableCell>
                  <TableCell>Descrição</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {lancamento.linhas.map((linha) => (
                  <TableRow key={linha.id}>
                    <TableCell>
                      {linha.contaContabil
                        ? `${linha.contaContabil.codigo} · ${linha.contaContabil.nome}`
                        : linha.contaContabilId}
                    </TableCell>
                    <TableCell>{linha.tipo === 'DEBITO' ? 'Débito' : 'Crédito'}</TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatarValor(linha.valor)}
                    </TableCell>
                    <TableCell>{linha.descricao ?? '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>

          <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'flex-end', mt: 3 }}>
            {lancamento.status === 'RASCUNHO' && (
              <Button
                variant="contained"
                disabled={aExecutarAcao}
                onClick={() => setConfirmacao('publicar')}
              >
                Publicar
              </Button>
            )}
            {lancamento.status === 'PUBLICADO' && (
              <Button
                variant="outlined"
                color="error"
                disabled={aExecutarAcao}
                onClick={() => setConfirmacao('anular')}
              >
                Anular
              </Button>
            )}
          </Stack>
        </>
      )}

      <Dialog open={confirmacao !== null} onClose={() => setConfirmacao(null)}>
        <DialogTitle>
          {confirmacao === 'publicar' ? 'Publicar lançamento?' : 'Anular lançamento?'}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {confirmacao === 'publicar'
              ? 'Depois de publicado, o lançamento só pode ser anulado — não pode voltar a rascunho.'
              : 'O lançamento anulado fica registado para auditoria, mas deixa de valer para efeitos contábeis.'}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setConfirmacao(null)} color="inherit">
            Cancelar
          </Button>
          <Button variant="contained" onClick={confirmar} disabled={aExecutarAcao}>
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
