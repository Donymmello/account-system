import { z } from 'zod'

const linhaSchema = z.object({
  contaContabilId: z
    .number({
      invalid_type_error: 'Escolha uma conta.',
      required_error: 'Escolha uma conta.',
    })
    .int()
    .positive('Escolha uma conta.'),
  tipo: z.enum(['DEBITO', 'CREDITO']),
  valor: z
    .string()
    .trim()
    .regex(/^\d+(\.\d{1,2})?$/, 'Valor inválido (ex.: 150.00).')
    .refine((valor) => Number(valor) > 0, 'O valor deve ser maior que zero.'),
  descricao: z.string().trim().max(255).optional(),
})

export const lancamentoFormSchema = z.object({
  data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Escolha a data.'),
  historico: z.string().trim().min(2, 'Indique o histórico.').max(255),
  linhas: z
    .array(linhaSchema)
    .min(2, 'Um lançamento precisa de pelo menos 2 linhas.'),
})

export type LancamentoFormValues = z.infer<typeof lancamentoFormSchema>
