import { apiClient } from './client'
import type { Organizacao } from './types'

export async function obterOrganizacaoAtual(): Promise<Organizacao> {
  const { data } = await apiClient.get<{ success: true; data: Organizacao }>(
    '/organizacao',
  )

  return data.data
}
