import { z } from "zod";

const dataStr = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "data deve estar no formato YYYY-MM-DD.")
  .refine((v) => !Number.isNaN(Date.parse(v)), "data inválida.");

export const listarAuditoriaSchema = z.object({
  query: z.object({
    entidade: z.string().trim().min(1).max(50).optional(),
    entidadeId: z.coerce.number().int().positive().optional(),
    usuarioId: z.coerce.number().int().positive().optional(),
    acao: z.string().trim().min(1).max(50).optional(),
    dataInicio: dataStr.optional(),
    dataFim: dataStr.optional(),
    pagina: z.coerce.number().int().positive().optional(),
    tamanhoPagina: z.coerce.number().int().positive().max(200).optional(),
  }),
});

export type ListarAuditoriaQuery = z.infer<typeof listarAuditoriaSchema>["query"];
