import Decimal from "decimal.js";
import { z } from "zod";

import { TIPOS_LINHA } from "../models/linhaLancamento.model";

const idParam = z.object({ id: z.coerce.number().int().positive() });

export const idParamSchema = z.object({ params: idParam });

const valorDecimal = z
  .string()
  .regex(/^\d+(\.\d{1,2})?$/, "valor deve ser um número decimal com até 2 casas.")
  .refine((v) => new Decimal(v).greaterThan(0), "valor deve ser maior que zero.");

const linhaSchema = z.object({
  contaContabilId: z.number().int().positive(),
  tipo: z.enum(TIPOS_LINHA),
  valor: valorDecimal,
  descricao: z.string().trim().max(255).optional(),
});

const lancamentoBodySchema = z.object({
  data: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "data deve estar no formato YYYY-MM-DD.")
    .refine((v) => !Number.isNaN(Date.parse(v)), "data inválida."),
  historico: z.string().trim().min(2).max(255),
  linhas: z.array(linhaSchema).min(2, "um lançamento precisa de pelo menos 2 linhas."),
});

export const criarLancamentoSchema = z.object({ body: lancamentoBodySchema });

export const editarLancamentoSchema = z.object({
  params: idParam,
  body: lancamentoBodySchema,
});

export const listarLancamentosSchema = z.object({
  query: z.object({
    // Único endpoint com potencial de crescer sem limite (lançamentos
    // acumulam ao longo do tempo, ao contrário de contas/exercícios).
    pagina: z.coerce.number().int().positive().optional(),
    tamanhoPagina: z.coerce.number().int().positive().max(100).optional(),
  }),
});

export type LancamentoBodyInput = z.infer<typeof lancamentoBodySchema>;
export type ListarLancamentosQuery = z.infer<
  typeof listarLancamentosSchema
>["query"];
