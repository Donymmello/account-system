import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import AddIcon from '@mui/icons-material/Add'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'

import * as contaContabilApi from '../../api/contaContabil'
import type { ContaContabil } from '../../api/types'
import { EmptyState } from '../../components/common/EmptyState'
import { ErrorState } from '../../components/common/ErrorState'
import { LoadingState } from '../../components/common/LoadingState'
import { extrairMensagemErro } from '../../api/client'
import {
  ContaContabilFormDialog,
  type ContaContabilFormValues,
} from './ContaContabilFormDialog'

const RETULOS_TIPO: Record<string, string> = {
  ATIVO: 'Ativo',
  PASSIVO: 'Passivo',
  PATRIMONIO_LIQUIDO: 'Património Líquido',
  RECEITA: 'Receita',
  DESPESA: 'Despesa',
}

export function ContaContabilListPage() {
  const queryClient = useQueryClient()
  const [dialogAberto, setDialogAberto] = useState(false)
  const [contaEmEdicao, setContaEmEdicao] = useState<ContaContabil | null>(null)

  const { data: contas, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['contas-contabeis'],
    queryFn: contaContabilApi.listarContasContabeis,
  })

  const mapaCodigoPorId = useMemo(() => {
    const mapa = new Map<number, string>()
    contas?.forEach((c) => mapa.set(c.id, c.codigo))
    return mapa
  }, [contas])

  const mutacaoCriar = useMutation({
    mutationFn: contaContabilApi.criarContaContabil,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contas-contabeis'] })
      setDialogAberto(false)
    },
  })

  const mutacaoEditar = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: contaContabilApi.EditarContaContabilPayload }) =>
      contaContabilApi.editarContaContabil(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contas-contabeis'] })
      setDialogAberto(false)
    },
  })

  function abrirCriacao() {
    setContaEmEdicao(null)
    mutacaoCriar.reset()
    mutacaoEditar.reset()
    setDialogAberto(true)
  }

  function abrirEdicao(conta: ContaContabil) {
    setContaEmEdicao(conta)
    mutacaoCriar.reset()
    mutacaoEditar.reset()
    setDialogAberto(true)
  }

  function aoSubmeterFormulario(valores: ContaContabilFormValues) {
    if (contaEmEdicao) {
      mutacaoEditar.mutate({
        id: contaEmEdicao.id,
        payload: {
          nome: valores.nome,
          contaPaiId: valores.contaPaiId,
          aceitaLancamento: valores.aceitaLancamento,
          ativo: valores.ativo,
        },
      })
    } else {
      mutacaoCriar.mutate({
        codigo: valores.codigo,
        nome: valores.nome,
        tipo: valores.tipo,
        natureza: valores.natureza,
        contaPaiId: valores.contaPaiId,
        aceitaLancamento: valores.aceitaLancamento,
      })
    }
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
        <Box>
          <Typography variant="h1">Plano de Contas</Typography>
          <Typography variant="body2" color="text.secondary">
            Estrutura de contas contábeis da sua organização.
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={abrirCriacao}>
          Nova conta
        </Button>
      </Box>

      {isLoading && <LoadingState linhas={6} />}

      {isError && <ErrorState message={extrairMensagemErro(error)} onRetry={() => refetch()} />}

      {!isLoading && !isError && contas && contas.length === 0 && (
        <EmptyState
          icon={<AccountTreeOutlinedIcon />}
          title="Nenhuma conta cadastrada"
          description="Comece por criar as contas que representam o seu plano contábil."
          action={
            <Button variant="outlined" startIcon={<AddIcon />} onClick={abrirCriacao}>
              Nova conta
            </Button>
          }
        />
      )}

      {!isLoading && !isError && contas && contas.length > 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Código</TableCell>
                <TableCell>Nome</TableCell>
                <TableCell>Tipo</TableCell>
                <TableCell>Natureza</TableCell>
                <TableCell>Conta pai</TableCell>
                <TableCell>Aceita lançamento</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {contas.map((conta) => (
                <TableRow key={conta.id} hover>
                  <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{conta.codigo}</TableCell>
                  <TableCell>{conta.nome}</TableCell>
                  <TableCell>{RETULOS_TIPO[conta.tipo]}</TableCell>
                  <TableCell>{conta.natureza === 'DEVEDORA' ? 'Devedora' : 'Credora'}</TableCell>
                  <TableCell>
                    {conta.contaPaiId ? mapaCodigoPorId.get(conta.contaPaiId) ?? '—' : '—'}
                  </TableCell>
                  <TableCell>{conta.aceitaLancamento ? 'Sim' : 'Não'}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      label={conta.ativo ? 'Ativa' : 'Inativa'}
                      color={conta.ativo ? 'success' : 'default'}
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      aria-label={`Editar conta ${conta.nome}`}
                      size="small"
                      onClick={() => abrirEdicao(conta)}
                    >
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <ContaContabilFormDialog
        aberto={dialogAberto}
        conta={contaEmEdicao}
        contasDisponiveis={contas ?? []}
        erroSubmissao={mutacaoCriar.error ?? mutacaoEditar.error}
        aSubmeter={mutacaoCriar.isPending || mutacaoEditar.isPending}
        onFechar={() => setDialogAberto(false)}
        onSubmeter={aoSubmeterFormulario}
      />
    </Box>
  )
}
