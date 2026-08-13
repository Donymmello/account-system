import Box from '@mui/material/Box'
import Skeleton from '@mui/material/Skeleton'

export function LoadingState({ linhas = 4 }: { linhas?: number }) {
  return (
    <Box aria-busy="true" aria-label="A carregar" sx={{ py: 1 }}>
      {Array.from({ length: linhas }).map((_, indice) => (
        <Skeleton key={indice} variant="rounded" height={44} sx={{ mb: 1 }} />
      ))}
    </Box>
  )
}
