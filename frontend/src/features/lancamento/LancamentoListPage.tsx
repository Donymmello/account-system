import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import AddIcon from '@mui/icons-material/Add'
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TablePagination from '@mui/material/TablePagination'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'

import * as lancamentoApi from '../../api/lancamento'
import { extrairMensagemErro } from '../../api/client'
import { EmptyState } from '../../components/common/EmptyState'
import { ErrorState } from '../../components/common/ErrorState'
import { LoadingState } from '../../components/common/LoadingState'
import { StatusLancamentoChip } from '../../components/common/StatusChip'
import { formatarData } from '../../utils/format'

const TAMANHO_PAGINA = 20

export function LancamentoListPage() {
  const navigate = useNavigate()
  const [pagina, setPagina] = useState(0)

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['lancamentos', pagina],
    queryFn: () => lancamentoApi.listarLancamentos(pagina + 1, TAMANHO_PAGINA),
  })

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h1">Lançamentos</Typography>
          <Typography variant="body2" color="text.secondary">
            Lançamentos contábeis de partidas dobradas.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/lancamentos/novo')}
        >
          Novo lançamento
        </Button>
      </Box>

      {isLoading && <LoadingState linhas={6} />}

      {isError && <ErrorState message={extrairMensagemErro(error)} onRetry={() => refetch()} />}

      {!isLoading && !isError && data && data.lancamentos.length === 0 && (
        <EmptyState
          icon={<ReceiptLongOutlinedIcon />}
          title="Nenhum lançamento registado"
          description="Comece por registar o primeiro lançamento contábil."
          action={
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => navigate('/lancamentos/novo')}
            >
              Novo lançamento
            </Button>
          }
        />
      )}

      {!isLoading && !isError && data && data.lancamentos.length > 0 && (
        <Paper variant="outlined">
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Data</TableCell>
                  <TableCell>Histórico</TableCell>
                  <TableCell>Linhas</TableCell>
                  <TableCell>Estado</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.lancamentos.map((lancamento) => (
                  <TableRow
                    key={lancamento.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/lancamentos/${lancamento.id}`)}
                  >
                    <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatarData(lancamento.data)}
                    </TableCell>
                    <TableCell>{lancamento.historico}</TableCell>
                    <TableCell>{lancamento.linhas.length}</TableCell>
                    <TableCell>
                      <StatusLancamentoChip status={lancamento.status} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={data.total}
            page={pagina}
            onPageChange={(_evento, novaPagina) => setPagina(novaPagina)}
            rowsPerPage={TAMANHO_PAGINA}
            rowsPerPageOptions={[TAMANHO_PAGINA]}
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
          />
        </Paper>
      )}
    </Box>
  )
}
