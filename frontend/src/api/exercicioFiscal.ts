import { apiClient } from './client'
import type { ExercicioFiscal } from './types'

export interface CriarExercicioFiscalPayload {
  nome: string
  dataInicio: string
}

export async function listarExerciciosFiscais(): Promise<ExercicioFiscal[]> {
  const { data } = await apiClient.get<{ success: true; data: ExercicioFiscal[] }>(
    '/exercicios-fiscais',
  )

  return data.data
}

export async function criarExercicioFiscal(
  payload: CriarExercicioFiscalPayload,
): Promise<ExercicioFiscal> {
  const { data } = await apiClient.post<{ success: true; data: ExercicioFiscal }>(
    '/exercicios-fiscais',
    payload,
  )

  return data.data
}
