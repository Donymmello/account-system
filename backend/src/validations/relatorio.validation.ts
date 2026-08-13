import { z } from "zod";

const dataStr = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "data deve estar no formato YYYY-MM-DD.")
  .refine((v) => !Number.isNaN(Date.parse(v)), "data inválida.");

export const relatorioDiarioSchema = z.object({
  query: z.object({
    dataInicio: dataStr.optional(),
    dataFim: dataStr.optional(),
    pagina: z.coerce.number().int().positive().optional(),
    tamanhoPagina: z.coerce.number().int().positive().max(200).optional(),
  }),
});

export const relatorioRazaoSchema = z.object({
  query: z.object({
    contaContabilId: z.coerce.number().int().positive(),
    dataInicio: dataStr.optional(),
    dataFim: dataStr.optional(),
  }),
});

export const relatorioBalanceteSchema = z.object({
  query: z.object({
    dataInicio: dataStr.optional(),
    dataFim: dataStr.optional(),
  }),
});

export const relatorioBalancoSchema = z.object({
  query: z.object({
    dataFim: dataStr.optional(),
  }),
});

export const relatorioDreSchema = z.object({
  query: z.object({
    dataInicio: dataStr,
    dataFim: dataStr,
  }),
});

export type RelatorioDiarioQuery = z.infer<typeof relatorioDiarioSchema>["query"];
export type RelatorioRazaoQuery = z.infer<typeof relatorioRazaoSchema>["query"];
export type RelatorioBalanceteQuery = z.infer<typeof relatorioBalanceteSchema>["query"];
export type RelatorioBalancoQuery = z.infer<typeof relatorioBalancoSchema>["query"];
export type RelatorioDreQuery = z.infer<typeof relatorioDreSchema>["query"];
