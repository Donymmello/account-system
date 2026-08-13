import { z } from "zod";

import { NATUREZAS_CONTA, TIPOS_CONTA } from "../models/contaContabil.model";

const idParam = z.object({ id: z.coerce.number().int().positive() });

export const criarContaContabilSchema = z.object({
  body: z.object({
    codigo: z.string().trim().min(1).max(30),
    nome: z.string().trim().min(2).max(150),
    tipo: z.enum(TIPOS_CONTA),
    natureza: z.enum(NATUREZAS_CONTA),
    contaPaiId: z.number().int().positive().nullish(),
    aceitaLancamento: z.boolean().optional(),
  }),
});

export const idParamSchema = z.object({ params: idParam });

export const editarContaContabilSchema = z.object({
  params: idParam,
  body: z.object({
    nome: z.string().trim().min(2).max(150).optional(),
    contaPaiId: z.number().int().positive().nullish(),
    aceitaLancamento: z.boolean().optional(),
    ativo: z.boolean().optional(),
  }),
});

export type CriarContaContabilInput = z.infer<
  typeof criarContaContabilSchema
>["body"];

export type EditarContaContabilInput = z.infer<
  typeof editarContaContabilSchema
>["body"];
