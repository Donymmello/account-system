export interface Usuario {
  id: number
  nome: string
  email: string
  perfilId: number | null
  organizacaoId: number | null
}

export interface Organizacao {
  id: number
  nome: string
  identificador: string
  ativo?: boolean
}

export interface LoginResponse {
  token: string
  usuario: Usuario
}

export interface SignupResponse {
  token: string
  organizacao: Organizacao
  usuario: Usuario
}

export const TIPOS_CONTA = [
  'ATIVO',
  'PASSIVO',
  'PATRIMONIO_LIQUIDO',
  'RECEITA',
  'DESPESA',
] as const

export type TipoConta = (typeof TIPOS_CONTA)[number]

export const NATUREZAS_CONTA = ['DEVEDORA', 'CREDORA'] as const

export type NaturezaConta = (typeof NATUREZAS_CONTA)[number]

export interface ContaContabil {
  id: number
  codigo: string
  nome: string
  tipo: TipoConta
  natureza: NaturezaConta
  contaPaiId: number | null
  aceitaLancamento: boolean
  ativo: boolean
  organizacaoId: number
}

export const STATUS_EXERCICIO = ['ABERTO', 'FECHADO'] as const

export type StatusExercicio = (typeof STATUS_EXERCICIO)[number]

export interface ExercicioFiscal {
  id: number
  nome: string
  dataInicio: string
  dataFim: string
  status: StatusExercicio
  organizacaoId: number
}

export const TIPOS_LINHA = ['DEBITO', 'CREDITO'] as const

export type TipoLinha = (typeof TIPOS_LINHA)[number]

export const STATUS_LANCAMENTO = ['RASCUNHO', 'PUBLICADO', 'ANULADO'] as const

export type StatusLancamento = (typeof STATUS_LANCAMENTO)[number]

export interface LinhaLancamento {
  id: number
  tipo: TipoLinha
  valor: string
  descricao: string | null
  contaContabilId: number
  contaContabil?: ContaContabil
}

export interface LancamentoContabil {
  id: number
  data: string
  historico: string
  status: StatusLancamento
  periodoContabilId: number
  organizacaoId: number
  linhas: LinhaLancamento[]
}

export interface LinhaLancamentoInput {
  contaContabilId: number
  tipo: TipoLinha
  valor: string
  descricao?: string
}

export interface LancamentoInput {
  data: string
  historico: string
  linhas: LinhaLancamentoInput[]
}
