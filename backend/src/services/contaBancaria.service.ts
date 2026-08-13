import { ContaBancaria, ContaContabil } from "../models";
import { AppError } from "../utils/AppError";
import {
  CriarContaBancariaInput,
  EditarContaBancariaInput,
} from "../validations/contaBancaria.validation";

async function validarContaContabil(
  contaContabilId: number,
  organizacaoId: number
): Promise<ContaContabil> {
  const contaContabil = await ContaContabil.findOne({
    where: { id: contaContabilId, organizacaoId },
  });

  if (!contaContabil) {
    throw new AppError("Conta contábil não encontrada nesta organização.", 404);
  }

  if (!contaContabil.aceitaLancamento) {
    throw new AppError(
      "A conta contábil ligada a uma conta bancária tem de aceitar lançamentos diretos.",
      422
    );
  }

  return contaContabil;
}

export async function criarContaBancaria(
  organizacaoId: number,
  input: CriarContaBancariaInput
): Promise<ContaBancaria> {
  const existente = await ContaBancaria.findOne({
    where: { organizacaoId, numero: input.numero },
  });

  if (existente) {
    throw new AppError("Já existe uma conta bancária com este número.", 409);
  }

  await validarContaContabil(input.contaContabilId, organizacaoId);

  return ContaBancaria.create({
    organizacaoId,
    nome: input.nome,
    banco: input.banco,
    agencia: input.agencia ?? null,
    numero: input.numero,
    contaContabilId: input.contaContabilId,
  });
}

export async function listarContasBancarias(
  organizacaoId: number
): Promise<ContaBancaria[]> {
  return ContaBancaria.findAll({
    where: { organizacaoId },
    order: [["nome", "ASC"]],
  });
}

export async function obterContaBancaria(
  organizacaoId: number,
  id: number
): Promise<ContaBancaria> {
  const conta = await ContaBancaria.findOne({
    where: { id, organizacaoId },
  });

  if (!conta) {
    throw new AppError("Conta bancária não encontrada.", 404);
  }

  return conta;
}

export async function editarContaBancaria(
  organizacaoId: number,
  id: number,
  input: EditarContaBancariaInput
): Promise<ContaBancaria> {
  const conta = await obterContaBancaria(organizacaoId, id);

  if (input.numero !== undefined && input.numero !== conta.numero) {
    const existente = await ContaBancaria.findOne({
      where: { organizacaoId, numero: input.numero },
    });

    if (existente) {
      throw new AppError("Já existe uma conta bancária com este número.", 409);
    }
  }

  conta.set({
    nome: input.nome ?? conta.nome,
    banco: input.banco ?? conta.banco,
    agencia: input.agencia !== undefined ? input.agencia : conta.agencia,
    numero: input.numero ?? conta.numero,
    ativo: input.ativo ?? conta.ativo,
  });

  await conta.save();

  return conta;
}
