import { apiClient } from './client'
import type { LancamentoContabil, LancamentoInput } from './types'

export interface ListarLancamentosResultado {
  total: number
  lancamentos: LancamentoContabil[]
}

export async function listarLancamentos(
  pagina: number,
  tamanhoPagina = 20,
): Promise<ListarLancamentosResultado> {
  const { data } = await apiClient.get<{
    success: true
    data: ListarLancamentosResultado
  }>('/lancamentos', { params: { pagina, tamanhoPagina } })

  return data.data
}

export async function obterLancamento(id: number): Promise<LancamentoContabil> {
  const { data } = await apiClient.get<{ success: true; data: LancamentoContabil }>(
    `/lancamentos/${id}`,
  )

  return data.data
}

export async function criarLancamento(
  payload: LancamentoInput,
): Promise<LancamentoContabil> {
  const { data } = await apiClient.post<{ success: true; data: LancamentoContabil }>(
    '/lancamentos',
    payload,
  )

  return data.data
}

export async function publicarLancamento(id: number): Promise<LancamentoContabil> {
  const { data } = await apiClient.patch<{ success: true; data: LancamentoContabil }>(
    `/lancamentos/${id}/publicar`,
  )

  return data.data
}

export async function anularLancamento(id: number): Promise<LancamentoContabil> {
  const { data } = await apiClient.patch<{ success: true; data: LancamentoContabil }>(
    `/lancamentos/${id}/anular`,
  )

  return data.data
}
