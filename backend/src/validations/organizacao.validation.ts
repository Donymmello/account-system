import { z } from "zod";

export const editarOrganizacaoSchema = z.object({
  body: z.object({
    nome: z.string().trim().min(2).max(150).optional(),
  }),
});

export type EditarOrganizacaoInput = z.infer<
  typeof editarOrganizacaoSchema
>["body"];
