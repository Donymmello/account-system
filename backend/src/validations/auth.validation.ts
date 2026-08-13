import { z } from "zod";

export const signupSchema = z.object({
  body: z.object({
    organizacao: z.object({
      nome: z.string().trim().min(2).max(150),
      identificador: z
        .string()
        .trim()
        .toLowerCase()
        .regex(/^[a-z0-9-]+$/, "Utilize apenas letras minúsculas, números e hífen."),
    }),

    usuario: z.object({
      nome: z.string().trim().min(2).max(150),
      email: z.string().trim().toLowerCase().email(),
      senha: z.string().min(8).max(72),
    }),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().toLowerCase().email(),
    senha: z.string().min(1),
  }),
});

export type SignupInput = z.infer<typeof signupSchema>["body"];
export type LoginInput = z.infer<typeof loginSchema>["body"];
