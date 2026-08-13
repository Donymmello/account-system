import { Terceiro } from "../models";
import { AppError } from "../utils/AppError";
import {
  CriarTerceiroInput,
  EditarTerceiroInput,
} from "../validations/terceiro.validation";

export async function criarTerceiro(
  organizacaoId: number,
  input: CriarTerceiroInput
): Promise<Terceiro> {
  if (input.documento) {
    const existente = await Terceiro.findOne({
      where: { organizacaoId, documento: input.documento },
    });

    if (existente) {
      throw new AppError("Já existe um terceiro com este documento.", 409);
    }
  }

  return Terceiro.create({
    organizacaoId,
    tipo: input.tipo,
    nome: input.nome,
    documento: input.documento ?? null,
    email: input.email ?? null,
    telefone: input.telefone ?? null,
  });
}

export async function listarTerceiros(
  organizacaoId: number
): Promise<Terceiro[]> {
  return Terceiro.findAll({
    where: { organizacaoId },
    order: [["nome", "ASC"]],
  });
}

export async function obterTerceiro(
  organizacaoId: number,
  id: number
): Promise<Terceiro> {
  const terceiro = await Terceiro.findOne({
    where: { id, organizacaoId },
  });

  if (!terceiro) {
    throw new AppError("Terceiro não encontrado.", 404);
  }

  return terceiro;
}

export async function editarTerceiro(
  organizacaoId: number,
  id: number,
  input: EditarTerceiroInput
): Promise<Terceiro> {
  const terceiro = await obterTerceiro(organizacaoId, id);

  terceiro.set({
    nome: input.nome ?? terceiro.nome,
    documento: input.documento !== undefined ? input.documento : terceiro.documento,
    email: input.email !== undefined ? input.email : terceiro.email,
    telefone: input.telefone !== undefined ? input.telefone : terceiro.telefone,
    ativo: input.ativo ?? terceiro.ativo,
  });

  await terceiro.save();

  return terceiro;
}
