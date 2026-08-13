import { z } from "zod";

const idParam = z.object({ id: z.coerce.number().int().positive() });

export const idParamSchema = z.object({ params: idParam });

export const criarPerfilSchema = z.object({
  body: z.object({
    nome: z.string().trim().min(2).max(100),
    descricao: z.string().trim().max(255).optional(),
  }),
});

export const editarPerfilSchema = z.object({
  params: idParam,
  body: z.object({
    nome: z.string().trim().min(2).max(100).optional(),
    descricao: z.string().trim().max(255).nullish(),
  }),
});

export const definirPermissoesSchema = z.object({
  params: idParam,
  body: z.object({
    permissaoIds: z.array(z.number().int().positive()),
  }),
});

export type CriarPerfilInput = z.infer<typeof criarPerfilSchema>["body"];
export type EditarPerfilInput = z.infer<typeof editarPerfilSchema>["body"];
export type DefinirPermissoesInput = z.infer<
  typeof definirPermissoesSchema
>["body"];
