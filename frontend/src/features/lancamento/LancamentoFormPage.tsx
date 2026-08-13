import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { useMutation, useQuery } from '@tanstack/react-query'
import AddIcon from '@mui/icons-material/Add'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

import * as contaContabilApi from '../../api/contaContabil'
import * as lancamentoApi from '../../api/lancamento'
import { extrairMensagemErro } from '../../api/client'
import { lancamentoFormSchema } from './lancamentoFormSchema'
import type { LancamentoFormValues } from './lancamentoFormSchema'
import { LinhaLancamentoRow } from './LinhaLancamentoRow'

function linhaVazia() {
  return { contaContabilId: 0, tipo: 'DEBITO' as const, valor: '', descricao: '' }
}

export function LancamentoFormPage() {
  const navigate = useNavigate()
  const [erroSubmissao, setErroSubmissao] = useState<unknown>(null)

  const { data: contas } = useQuery({
    queryKey: ['contas-contabeis'],
    queryFn: contaContabilApi.listarContasContabeis,
  })

  const contasLancaveis = useMemo(
    () => (contas ?? []).filter((conta) => conta.aceitaLancamento && conta.ativo),
    [contas],
  )

  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LancamentoFormValues>({
    resolver: zodResolver(lancamentoFormSchema),
    defaultValues: {
      data: new Date().toISOString().slice(0, 10),
      historico: '',
      linhas: [linhaVazia(), linhaVazia()],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'linhas' })
  const linhasObservadas = useWatch({ control, name: 'linhas' })

  const totais = useMemo(() => {
    let debito = 0
    let credito = 0

    for (const linha of linhasObservadas ?? []) {
      const valor = Number(linha?.valor)

      if (!Number.isFinite(valor)) continue

      if (linha?.tipo === 'DEBITO') debito += valor
      else credito += valor
    }

    return { debito, credito, diferenca: debito - credito }
  }, [linhasObservadas])

  const balanceado = totais.debito > 0 && Math.abs(totais.diferenca) < 0.005

  const mutacaoCriar = useMutation({
    mutationFn: lancamentoApi.criarLancamento,
    onSuccess: (lancamento) => navigate(`/lancamentos/${lancamento.id}`, { replace: true }),
    onError: (erro) => setErroSubmissao(erro),
  })

  function aoSubmeter(valores: LancamentoFormValues) {
    setErroSubmissao(null)
    mutacaoCriar.mutate({
      data: valores.data,
      historico: valores.historico,
      linhas: valores.linhas.map((linha) => ({
        contaContabilId: linha.contaContabilId,
        tipo: linha.tipo,
        valor: linha.valor,
        descricao: linha.descricao || undefined,
      })),
    })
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

      <Typography variant="h1" sx={{ mb: 3 }}>
        Novo lançamento
      </Typography>

      <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
        <Box component="form" onSubmit={handleSubmit(aoSubmeter)} noValidate>
          {erroSubmissao != null && (
            <Alert severity="error" role="alert" sx={{ mb: 2 }}>
              {extrairMensagemErro(erroSubmissao)}
            </Alert>
          )}

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 2 }}>
            <TextField
              {...register('data')}
              label="Data"
              type="date"
              sx={{ maxWidth: 220 }}
              slotProps={{ inputLabel: { shrink: true } }}
              error={Boolean(errors.data)}
              helperText={errors.data?.message}
            />
            <TextField
              {...register('historico')}
              label="Histórico"
              fullWidth
              error={Boolean(errors.historico)}
              helperText={errors.historico?.message}
            />
          </Stack>

          <Divider sx={{ mb: 2 }} />

          <Typography variant="h3" sx={{ mb: 1.5 }}>
            Linhas
          </Typography>

          {errors.linhas?.message && (
            <Alert severity="warning" sx={{ mb: 1.5 }}>
              {errors.linhas.message}
            </Alert>
          )}

          {fields.map((field, indice) => (
            <LinhaLancamentoRow
              key={field.id}
              indice={indice}
              control={control}
              errors={errors}
              contasDisponiveis={contasLancaveis}
              podeRemover={fields.length > 2}
              onRemover={() => remove(indice)}
            />
          ))}

          <Button
            startIcon={<AddIcon />}
            onClick={() => append(linhaVazia())}
            size="small"
            sx={{ mt: 0.5, mb: 2.5 }}
          >
            Adicionar linha
          </Button>

          <Divider sx={{ mb: 2 }} />

          <Stack direction="row" spacing={4} sx={{ mb: 3 }}>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Total débito
              </Typography>
              <Typography variant="h3">{totais.debito.toFixed(2)}</Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Total crédito
              </Typography>
              <Typography variant="h3">{totais.credito.toFixed(2)}</Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Diferença
              </Typography>
              <Typography
                variant="h3"
                sx={{ color: balanceado ? 'success.main' : 'error.main' }}
              >
                {totais.diferenca.toFixed(2)}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1.5} sx={{ justifyContent: 'flex-end' }}>
            <Button color="inherit" onClick={() => navigate('/lancamentos')}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={!balanceado || isSubmitting || contasLancaveis.length === 0}
            >
              {isSubmitting ? 'A guardar…' : 'Guardar rascunho'}
            </Button>
          </Stack>

          {contasLancaveis.length === 0 && (
            <Alert severity="info" sx={{ mt: 2 }}>
              Não existem contas que aceitem lançamento direto. Crie o plano de
              contas primeiro.
            </Alert>
          )}
        </Box>
      </Paper>
    </Box>
  )
}
