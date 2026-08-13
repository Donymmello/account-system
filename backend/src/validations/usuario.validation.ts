import { z } from "zod";

const idParam = z.object({ id: z.coerce.number().int().positive() });

export const idParamSchema = z.object({ params: idParam });

export const convidarUsuarioSchema = z.object({
  body: z.object({
    nome: z.string().trim().min(2).max(150),
    email: z.string().trim().toLowerCase().email(),
    senha: z.string().min(8).max(72),
    perfilId: z.number().int().positive(),
  }),
});

export const editarUsuarioSchema = z.object({
  params: idParam,
  body: z.object({
    nome: z.string().trim().min(2).max(150).optional(),
    perfilId: z.number().int().positive().optional(),
    ativo: z.boolean().optional(),
  }),
});

export type ConvidarUsuarioInput = z.infer<typeof convidarUsuarioSchema>["body"];
export type EditarUsuarioInput = z.infer<typeof editarUsuarioSchema>["body"];
