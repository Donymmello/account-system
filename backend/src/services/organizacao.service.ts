import { Transaction } from "sequelize";

import { Organizacao } from "../models";
import { AppError } from "../utils/AppError";
import { EditarOrganizacaoInput } from "../validations/organizacao.validation";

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

export async function obterOrganizacaoAtual(
  organizacaoId: number
): Promise<Organizacao> {
  const organizacao = await Organizacao.findByPk(organizacaoId);

  if (!organizacao) {
    throw new AppError("Organização não encontrada.", 404);
  }

  return organizacao;
}

/**
 * `identificador` é imutável — usado como chave estável fora da base de
 * dados (ex.: URLs, integrações futuras); permitir alterá-lo abriria a
 * porta a referências quebradas silenciosamente noutro lado.
 */
export async function editarOrganizacao(
  organizacaoId: number,
  input: EditarOrganizacaoInput
): Promise<Organizacao> {
  const organizacao = await obterOrganizacaoAtual(organizacaoId);

  organizacao.set({ nome: input.nome ?? organizacao.nome });

  await organizacao.save();

  return organizacao;
}
