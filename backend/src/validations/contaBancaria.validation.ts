import { z } from "zod";

const idParam = z.object({ id: z.coerce.number().int().positive() });

export const idParamSchema = z.object({ params: idParam });

export const criarContaBancariaSchema = z.object({
  body: z.object({
    nome: z.string().trim().min(2).max(150),
    banco: z.string().trim().min(2).max(150),
    agencia: z.string().trim().min(1).max(30).optional(),
    numero: z.string().trim().min(1).max(50),
    contaContabilId: z.number().int().positive(),
  }),
});

export const editarContaBancariaSchema = z.object({
  params: idParam,
  body: z.object({
    nome: z.string().trim().min(2).max(150).optional(),
    banco: z.string().trim().min(2).max(150).optional(),
    agencia: z.string().trim().min(1).max(30).nullish(),
    numero: z.string().trim().min(1).max(50).optional(),
    ativo: z.boolean().optional(),
  }),
});

export type CriarContaBancariaInput = z.infer<
  typeof criarContaBancariaSchema
>["body"];
export type EditarContaBancariaInput = z.infer<
  typeof editarContaBancariaSchema
>["body"];
