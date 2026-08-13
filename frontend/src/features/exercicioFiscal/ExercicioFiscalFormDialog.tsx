import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'

import { extrairMensagemErro } from '../../api/client'

const formSchema = z.object({
  nome: z.string().trim().min(2, 'Indique o nome.').max(100),
  mesInicio: z
    .string()
    .regex(/^\d{4}-\d{2}$/, 'Escolha o mês de início.'),
})

export type ExercicioFiscalFormValues = z.infer<typeof formSchema>

interface ExercicioFiscalFormDialogProps {
  aberto: boolean
  erroSubmissao: unknown
  aSubmeter: boolean
  onFechar: () => void
  onSubmeter: (valores: ExercicioFiscalFormValues) => void
}

export function ExercicioFiscalFormDialog({
  aberto,
  erroSubmissao,
  aSubmeter,
  onFechar,
  onSubmeter,
}: ExercicioFiscalFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ExercicioFiscalFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { nome: '', mesInicio: '' },
  })

  useEffect(() => {
    if (aberto) {
      reset({ nome: '', mesInicio: '' })
    }
  }, [aberto, reset])

  return (
    <Dialog open={aberto} onClose={onFechar} fullWidth maxWidth="xs">
      <DialogTitle>Novo exercício fiscal</DialogTitle>
      <form onSubmit={handleSubmit(onSubmeter)} noValidate>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Os 12 períodos mensais são gerados automaticamente a partir do mês de
            início.
          </DialogContentText>
          <Stack spacing={2}>
            {erroSubmissao != null && (
              <Alert severity="error" role="alert">
                {extrairMensagemErro(erroSubmissao)}
              </Alert>
            )}

            <TextField
              {...register('nome')}
              label="Nome"
              placeholder="Ex.: Exercício 2026"
              fullWidth
              autoFocus
              error={Boolean(errors.nome)}
              helperText={errors.nome?.message}
            />

            <TextField
              {...register('mesInicio')}
              label="Mês de início"
              type="month"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              error={Boolean(errors.mesInicio)}
              helperText={errors.mesInicio?.message}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onFechar} color="inherit">
            Cancelar
          </Button>
          <Button type="submit" variant="contained" disabled={aSubmeter}>
            {aSubmeter ? 'A criar…' : 'Criar exercício'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
