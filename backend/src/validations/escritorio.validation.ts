import { z } from "zod";

const identificador = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9-]+$/, "Utilize apenas letras minúsculas, números e hífen.");

export const signupEscritorioSchema = z.object({
  body: z.object({
    escritorio: z.object({
      nome: z.string().trim().min(2).max(150),
      identificador,
    }),

    usuario: z.object({
      nome: z.string().trim().min(2).max(150),
      email: z.string().trim().toLowerCase().email(),
      senha: z.string().min(8).max(72),
    }),
  }),
});

export const criarClienteGeridoSchema = z.object({
  body: z.object({
    nome: z.string().trim().min(2).max(150),
    identificador,
  }),
});

export const idParamSchema = z.object({
  params: z.object({ id: z.coerce.number().int().positive() }),
});

export type SignupEscritorioInput = z.infer<
  typeof signupEscritorioSchema
>["body"];
export type CriarClienteGeridoInput = z.infer<
  typeof criarClienteGeridoSchema
>["body"];
