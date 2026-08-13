import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import * as authApi from '../api/auth'
import { obterOrganizacaoAtual } from '../api/organizacao'
import type { Organizacao, Usuario } from '../api/types'

interface AuthContextValue {
  usuario: Usuario | null
  organizacao: Organizacao | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (payload: authApi.LoginPayload) => Promise<void>
  signup: (payload: authApi.SignupPayload) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

function lerUsuarioGuardado(): Usuario | null {
  const bruto = localStorage.getItem('usuario')

  if (!bruto) return null

  try {
    return JSON.parse(bruto) as Usuario
  } catch {
    return null
  }
}

function lerOrganizacaoGuardada(): Organizacao | null {
  const bruto = localStorage.getItem('organizacao')

  if (!bruto) return null

  try {
    return JSON.parse(bruto) as Organizacao
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(lerUsuarioGuardado)
  const [organizacao, setOrganizacao] = useState<Organizacao | null>(
    lerOrganizacaoGuardada,
  )
  const [isLoading, setIsLoading] = useState(false)

  const persistirSessao = useCallback(
    (token: string, usuarioAutenticado: Usuario, org: Organizacao | null) => {
      localStorage.setItem('token', token)
      localStorage.setItem('usuario', JSON.stringify(usuarioAutenticado))

      if (org) {
        localStorage.setItem('organizacao', JSON.stringify(org))
      }

      setUsuario(usuarioAutenticado)
      setOrganizacao(org)
    },
    [],
  )

  const login = useCallback(
    async (payload: authApi.LoginPayload) => {
      setIsLoading(true)

      try {
        const resultado = await authApi.login(payload)

        // login não devolve dados da organização — busca-os à parte para
        // conseguirmos mostrar o nome no topo do ecrã desde o primeiro pedido.
        let org: Organizacao | null = null

        try {
          org = await obterOrganizacaoAtual()
        } catch {
          org = null
        }

        persistirSessao(resultado.token, resultado.usuario, org)
      } finally {
        setIsLoading(false)
      }
    },
    [persistirSessao],
  )

  const signup = useCallback(
    async (payload: authApi.SignupPayload) => {
      setIsLoading(true)

      try {
        const resultado = await authApi.signup(payload)

        persistirSessao(resultado.token, resultado.usuario, resultado.organizacao)
      } finally {
        setIsLoading(false)
      }
    },
    [persistirSessao],
  )

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    localStorage.removeItem('organizacao')
    setUsuario(null)
    setOrganizacao(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      usuario,
      organizacao,
      isAuthenticated: usuario !== null,
      isLoading,
      login,
      signup,
      logout,
    }),
    [usuario, organizacao, isLoading, login, signup, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider.')
  }

  return context
}
