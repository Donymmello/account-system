import axios from 'axios'

export const apiClient = axios.create({
  baseURL: '/api',
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')

      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  },
)

interface ApiErrorBody {
  success: false
  message: string
}

/** Extrai a mensagem de erro do backend (sempre { success: false, message }
 * via error.middleware.ts), com um texto de reserva para erros de rede. */
export function extrairMensagemErro(
  error: unknown,
  padrao = 'Ocorreu um erro inesperado. Tente novamente.',
): string {
  if (axios.isAxiosError(error)) {
    const body = error.response?.data as ApiErrorBody | undefined

    if (body?.message) {
      return body.message
    }

    if (error.code === 'ERR_NETWORK') {
      return 'Não foi possível ligar ao servidor.'
    }
  }

  return padrao
}
