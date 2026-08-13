import Chip from '@mui/material/Chip'
import type { ChipProps } from '@mui/material/Chip'

interface StatusChipProps {
  label: string
  color: ChipProps['color']
}

export function StatusChip({ label, color }: StatusChipProps) {
  return <Chip label={label} color={color} size="small" variant="outlined" />
}

const CORES_STATUS_LANCAMENTO: Record<string, ChipProps['color']> = {
  RASCUNHO: 'default',
  PUBLICADO: 'success',
  ANULADO: 'error',
}

const ROTULOS_STATUS_LANCAMENTO: Record<string, string> = {
  RASCUNHO: 'Rascunho',
  PUBLICADO: 'Publicado',
  ANULADO: 'Anulado',
}

export function StatusLancamentoChip({ status }: { status: string }) {
  return (
    <StatusChip
      label={ROTULOS_STATUS_LANCAMENTO[status] ?? status}
      color={CORES_STATUS_LANCAMENTO[status] ?? 'default'}
    />
  )
}

const CORES_STATUS_EXERCICIO: Record<string, ChipProps['color']> = {
  ABERTO: 'success',
  FECHADO: 'default',
}

const ROTULOS_STATUS_EXERCICIO: Record<string, string> = {
  ABERTO: 'Aberto',
  FECHADO: 'Fechado',
}

export function StatusExercicioChip({ status }: { status: string }) {
  return (
    <StatusChip
      label={ROTULOS_STATUS_EXERCICIO[status] ?? status}
      color={CORES_STATUS_EXERCICIO[status] ?? 'default'}
    />
  )
}
