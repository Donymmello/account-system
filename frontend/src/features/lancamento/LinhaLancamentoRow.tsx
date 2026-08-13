import type { Control, FieldErrors } from 'react-hook-form'
import { Controller } from 'react-hook-form'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'

import type { ContaContabil } from '../../api/types'
import type { LancamentoFormValues } from './lancamentoFormSchema'

interface LinhaLancamentoRowProps {
  indice: number
  control: Control<LancamentoFormValues>
  errors: FieldErrors<LancamentoFormValues>
  contasDisponiveis: ContaContabil[]
  podeRemover: boolean
  onRemover: () => void
}

export function LinhaLancamentoRow({
  indice,
  control,
  errors,
  contasDisponiveis,
  podeRemover,
  onRemover,
}: LinhaLancamentoRowProps) {
  const errosLinha = errors.linhas?.[indice]

  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 1.5, alignItems: 'flex-start' }}>
      <Controller
        name={`linhas.${indice}.contaContabilId`}
        control={control}
        render={({ field }) => (
          <TextField
            select
            label="Conta"
            size="small"
            sx={{ flex: 2, minWidth: 200 }}
            value={field.value ?? ''}
            onChange={(evento) => field.onChange(Number(evento.target.value))}
            error={Boolean(errosLinha?.contaContabilId)}
            helperText={errosLinha?.contaContabilId?.message}
          >
            {contasDisponiveis.map((conta) => (
              <MenuItem key={conta.id} value={conta.id}>
                {conta.codigo} · {conta.nome}
              </MenuItem>
            ))}
          </TextField>
        )}
      />

      <Controller
        name={`linhas.${indice}.tipo`}
        control={control}
        render={({ field }) => (
          <TextField {...field} select label="Tipo" size="small" sx={{ flex: 1, minWidth: 120 }}>
            <MenuItem value="DEBITO">Débito</MenuItem>
            <MenuItem value="CREDITO">Crédito</MenuItem>
          </TextField>
        )}
      />

      <Controller
        name={`linhas.${indice}.valor`}
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Valor"
            size="small"
            sx={{ flex: 1, minWidth: 120 }}
            slotProps={{ htmlInput: { inputMode: 'decimal' } }}
            error={Boolean(errosLinha?.valor)}
            helperText={errosLinha?.valor?.message}
          />
        )}
      />

      <Controller
        name={`linhas.${indice}.descricao`}
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            label="Descrição (opcional)"
            size="small"
            sx={{ flex: 2, minWidth: 180 }}
          />
        )}
      />

      <IconButton
        aria-label="Remover linha"
        onClick={onRemover}
        disabled={!podeRemover}
        sx={{ mt: { xs: 0, sm: 0.5 } }}
      >
        <DeleteOutlineIcon fontSize="small" />
      </IconButton>
    </Stack>
  )
}
