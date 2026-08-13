import { ContaContabil } from "../models";
import { AppError } from "../utils/AppError";
import {
  CriarContaContabilInput,
  EditarContaContabilInput,
} from "../validations/contaContabil.validation";

async function validarContaPai(
  contaPaiId: number | null | undefined,
  organizacaoId: number
): Promise<void> {
  if (!contaPaiId) {
    return;
  }

  const contaPai = await ContaContabil.findOne({
    where: { id: contaPaiId, organizacaoId },
  });

  if (!contaPai) {
    throw new AppError("Conta pai não encontrada nesta organização.", 404);
  }
}

export async function criarContaContabil(
  organizacaoId: number,
  input: CriarContaContabilInput
): Promise<ContaContabil> {
  const existente = await ContaContabil.findOne({
    where: { organizacaoId, codigo: input.codigo },
  });

  if (existente) {
    throw new AppError("Já existe uma conta com este código.", 409);
  }

  await validarContaPai(input.contaPaiId, organizacaoId);

  return ContaContabil.create({
    organizacaoId,
    codigo: input.codigo,
    nome: input.nome,
    tipo: input.tipo,
    natureza: input.natureza,
    contaPaiId: input.contaPaiId ?? null,
    aceitaLancamento: input.aceitaLancamento ?? true,
  });
}

export async function listarContasContabeis(
  organizacaoId: number
): Promise<ContaContabil[]> {
  return ContaContabil.findAll({
    where: { organizacaoId },
    order: [["codigo", "ASC"]],
  });
}

export async function obterContaContabil(
  organizacaoId: number,
  id: number
): Promise<ContaContabil> {
  const conta = await ContaContabil.findOne({
    where: { id, organizacaoId },
  });

  if (!conta) {
    throw new AppError("Conta contábil não encontrada.", 404);
  }

  return conta;
}

export async function editarContaContabil(
  organizacaoId: number,
  id: number,
  input: EditarContaContabilInput
): Promise<ContaContabil> {
  const conta = await obterContaContabil(organizacaoId, id);

  if (input.contaPaiId !== undefined) {
    if (input.contaPaiId === id) {
      throw new AppError("Uma conta não pode ser pai de si mesma.", 422);
    }

    await validarContaPai(input.contaPaiId, organizacaoId);
  }

  conta.set({
    nome: input.nome ?? conta.nome,
    contaPaiId:
      input.contaPaiId !== undefined ? input.contaPaiId : conta.contaPaiId,
    aceitaLancamento: input.aceitaLancamento ?? conta.aceitaLancamento,
    ativo: input.ativo ?? conta.ativo,
  });

  await conta.save();

  return conta;
}
