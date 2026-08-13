import { apiClient } from './client'
import type { ContaContabil } from './types'

export interface CriarContaContabilPayload {
  codigo: string
  nome: string
  tipo: ContaContabil['tipo']
  natureza: ContaContabil['natureza']
  contaPaiId?: number | null
  aceitaLancamento?: boolean
}

export interface EditarContaContabilPayload {
  nome?: string
  contaPaiId?: number | null
  aceitaLancamento?: boolean
  ativo?: boolean
}

export async function listarContasContabeis(): Promise<ContaContabil[]> {
  const { data } = await apiClient.get<{ success: true; data: ContaContabil[] }>(
    '/contas-contabeis',
  )

  return data.data
}

export async function criarContaContabil(
  payload: CriarContaContabilPayload,
): Promise<ContaContabil> {
  const { data } = await apiClient.post<{ success: true; data: ContaContabil }>(
    '/contas-contabeis',
    payload,
  )

  return data.data
}

export async function editarContaContabil(
  id: number,
  payload: EditarContaContabilPayload,
): Promise<ContaContabil> {
  const { data } = await apiClient.put<{ success: true; data: ContaContabil }>(
    `/contas-contabeis/${id}`,
    payload,
  )

  return data.data
}
