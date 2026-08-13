import { z } from "zod";

import { TIPOS_TERCEIRO } from "../models/terceiro.model";

const idParam = z.object({ id: z.coerce.number().int().positive() });

export const criarTerceiroSchema = z.object({
  body: z.object({
    tipo: z.enum(TIPOS_TERCEIRO),
    nome: z.string().trim().min(2).max(150),
    documento: z.string().trim().min(1).max(50).optional(),
    email: z.string().trim().toLowerCase().email().optional(),
    telefone: z.string().trim().min(1).max(30).optional(),
  }),
});

export const idParamSchema = z.object({ params: idParam });

export const editarTerceiroSchema = z.object({
  params: idParam,
  body: z.object({
    nome: z.string().trim().min(2).max(150).optional(),
    documento: z.string().trim().min(1).max(50).nullish(),
    email: z.string().trim().toLowerCase().email().nullish(),
    telefone: z.string().trim().min(1).max(30).nullish(),
    ativo: z.boolean().optional(),
  }),
});

export type CriarTerceiroInput = z.infer<typeof criarTerceiroSchema>["body"];
export type EditarTerceiroInput = z.infer<typeof editarTerceiroSchema>["body"];
