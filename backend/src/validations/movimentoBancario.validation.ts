import { z } from "zod";

const idParam = z.object({ id: z.coerce.number().int().positive() });

const movimentoParam = z.object({
  id: z.coerce.number().int().positive(),
  movimentoId: z.coerce.number().int().positive(),
});

export const movimentoParamSchema = z.object({ params: movimentoParam });

const dataStr = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "data deve estar no formato YYYY-MM-DD.")
  .refine((v) => !Number.isNaN(Date.parse(v)), "data inválida.");

export const listarMovimentosSchema = z.object({
  params: idParam,
  query: z.object({
    conciliado: z.enum(["true", "false"]).optional(),
    dataInicio: dataStr.optional(),
    dataFim: dataStr.optional(),
    pagina: z.coerce.number().int().positive().optional(),
    tamanhoPagina: z.coerce.number().int().positive().max(200).optional(),
  }),
});

export const conciliarMovimentoSchema = z.object({
  params: movimentoParam,
  body: z.object({
    lancamentoContabilId: z.number().int().positive(),
  }),
});

export const classificarMovimentoSchema = z.object({
  params: movimentoParam,
  body: z.object({
    terceiroId: z.number().int().positive().nullable(),
  }),
});

export type ConciliarMovimentoInput = z.infer<
  typeof conciliarMovimentoSchema
>["body"];
export type ClassificarMovimentoInput = z.infer<
  typeof classificarMovimentoSchema
>["body"];
