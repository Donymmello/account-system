import { Transaction } from "sequelize";

import { Organizacao } from "../models";
import { AppError } from "../utils/AppError";

interface CriarOrganizacaoInput {
  nome: string;
  identificador: string;
  escritorioId?: number;
}

export async function criarOrganizacao(
  input: CriarOrganizacaoInput,
  transaction: Transaction
): Promise<Organizacao> {
  const existente = await Organizacao.findOne({
    where: { identificador: input.identificador },
    transaction,
  });

  if (existente) {
    throw new AppError("Identificador de organização já está em uso.", 409);
  }

  return Organizacao.create(
    {
      nome: input.nome,
      identificador: input.identificador,
      escritorioId: input.escritorioId ?? null,
    },
    { transaction }
  );
}
