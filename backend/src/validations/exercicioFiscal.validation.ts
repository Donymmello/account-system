import { z } from "zod";

const idParam = z.object({ id: z.coerce.number().int().positive() });

export const criarExercicioFiscalSchema = z.object({
  body: z.object({
    nome: z.string().trim().min(2).max(100),
    // ponytail: só aceita exercícios de 12 meses alinhados ao início de um
    // mês — cobre o caso padrão (calendário ou fiscal simples). Um exercício
    // com duração customizada ficaria para quando algum cliente precisar.
    dataInicio: z
      .string()
      .regex(
        /^\d{4}-\d{2}-01$/,
        "dataInicio deve ser o primeiro dia de um mês, no formato YYYY-MM-01."
      ),
  }),
});

export const idParamSchema = z.object({ params: idParam });

export type CriarExercicioFiscalInput = z.infer<
  typeof criarExercicioFiscalSchema
>["body"];
