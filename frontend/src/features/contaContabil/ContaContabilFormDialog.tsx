import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import FormControlLabel from '@mui/material/FormControlLabel'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Alert from '@mui/material/Alert'

import { NATUREZAS_CONTA, TIPOS_CONTA } from '../../api/types'
import type { ContaContabil } from '../../api/types'
import { extrairMensagemErro } from '../../api/client'

const RETULOS_TIPO: Record<string, string> = {
  ATIVO: 'Ativo',
  PASSIVO: 'Passivo',
  PATRIMONIO_LIQUIDO: 'Património Líquido',
  RECEITA: 'Receita',
  DESPESA: 'Despesa',
}

const RETULOS_NATUREZA: Record<string, string> = {
  DEVEDORA: 'Devedora',
  CREDORA: 'Credora',
}

const formSchema = z.object({
  codigo: z.string().trim().min(1, 'Indique o código.').max(30),
  nome: z.string().trim().min(2, 'Indique o nome.').max(150),
  tipo: z.enum(TIPOS_CONTA),
  natureza: z.enum(NATUREZAS_CONTA),
  contaPaiId: z.number().int().positive().nullable(),
  aceitaLancamento: z.boolean(),
  ativo: z.boolean(),
})

export type ContaContabilFormValues = z.infer<typeof formSchema>

interface ContaContabilFormDialogProps {
  aberto: boolean
  conta: ContaContabil | null
  contasDisponiveis: ContaContabil[]
  erroSubmissao: unknown
  aSubmeter: boolean
  onFechar: () => void
  onSubmeter: (valores: ContaContabilFormValues) => void
}

export function ContaContabilFormDialog({
  aberto,
  conta,
  contasDisponiveis,
  erroSubmissao,
  aSubmeter,
  onFechar,
  onSubmeter,
}: ContaContabilFormDialogProps) {
  const modoEdicao = conta !== null

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContaContabilFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      codigo: '',
      nome: '',
      tipo: 'ATIVO',
      natureza: 'DEVEDORA',
      contaPaiId: null,
      aceitaLancamento: true,
      ativo: true,
    },
  })

  useEffect(() => {
    if (aberto) {
      reset(
        conta
          ? {
              codigo: conta.codigo,
              nome: conta.nome,
              tipo: conta.tipo,
              natureza: conta.natureza,
              contaPaiId: conta.contaPaiId,
              aceitaLancamento: conta.aceitaLancamento,
              ativo: conta.ativo,
            }
          : {
              codigo: '',
              nome: '',
              tipo: 'ATIVO',
              natureza: 'DEVEDORA',
              contaPaiId: null,
              aceitaLancamento: true,
              ativo: true,
            },
      )
    }
  }, [aberto, conta, reset])

  const opcoesContaPai = contasDisponiveis.filter((c) => c.id !== conta?.id)

  return (
    <Dialog open={aberto} onClose={onFechar} fullWidth maxWidth="sm">
      <DialogTitle>{modoEdicao ? 'Editar conta' : 'Nova conta contábil'}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmeter)} noValidate>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 0.5 }}>
            {erroSubmissao != null && (
              <Alert severity="error" role="alert">
                {extrairMensagemErro(erroSubmissao)}
              </Alert>
            )}

            <TextField
              {...register('codigo')}
              label="Código"
              fullWidth
              disabled={modoEdicao}
              autoFocus={!modoEdicao}
              error={Boolean(errors.codigo)}
              helperText={errors.codigo?.message ?? (modoEdicao ? 'Não pode ser alterado.' : undefined)}
            />

            <TextField
              {...register('nome')}
              label="Nome"
              fullWidth
              error={Boolean(errors.nome)}
              helperText={errors.nome?.message}
            />

            <Stack direction="row" spacing={2}>
              <Controller
                name="tipo"
                control={control}
                render={({ field }) => (
                  <TextField {...field} select label="Tipo" fullWidth disabled={modoEdicao}>
                    {TIPOS_CONTA.map((tipo) => (
                      <MenuItem key={tipo} value={tipo}>
                        {RETULOS_TIPO[tipo]}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />

              <Controller
                name="natureza"
                control={control}
                render={({ field }) => (
                  <TextField {...field} select label="Natureza" fullWidth disabled={modoEdicao}>
                    {NATUREZAS_CONTA.map((natureza) => (
                      <MenuItem key={natureza} value={natureza}>
                        {RETULOS_NATUREZA[natureza]}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              />
            </Stack>

            <Controller
              name="contaPaiId"
              control={control}
              render={({ field }) => (
                <TextField
                  select
                  label="Conta pai (opcional)"
                  fullWidth
                  value={field.value ?? ''}
                  onChange={(evento) =>
                    field.onChange(evento.target.value === '' ? null : Number(evento.target.value))
                  }
                >
                  <MenuItem value="">— Nenhuma (conta de topo) —</MenuItem>
                  {opcoesContaPai.map((c) => (
                    <MenuItem key={c.id} value={c.id}>
                      {c.codigo} · {c.nome}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <Controller
              name="aceitaLancamento"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Checkbox checked={field.value} onChange={field.onChange} />}
                  label="Aceita lançamentos diretos"
                />
              )}
            />

            {modoEdicao && (
              <Controller
                name="ativo"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={<Checkbox checked={field.value} onChange={field.onChange} />}
                    label="Ativa"
                  />
                )}
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onFechar} color="inherit">
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={aSubmeter}>
            {aSubmeter ? 'A guardar…' : 'Guardar'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
