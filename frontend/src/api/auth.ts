import { apiClient } from './client'
import type { LoginResponse, SignupResponse } from './types'

export interface LoginPayload {
  email: string
  senha: string
}

export interface SignupPayload {
  organizacao: {
    nome: string
    identificador: string
  }
  usuario: {
    nome: string
    email: string
    senha: string
  }
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const { data } = await apiClient.post<{ success: true; data: LoginResponse }>(
    '/auth/login',
    payload,
  )

  return data.data
}

export async function signup(payload: SignupPayload): Promise<SignupResponse> {
  const { data } = await apiClient.post<{ success: true; data: SignupResponse }>(
    '/auth/signup',
    payload,
  )

  return data.data
}
