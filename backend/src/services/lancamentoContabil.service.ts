import Decimal from "decimal.js";
import { Op } from "sequelize";

import sequelize from "../config/db";
import {
  ContaContabil,
  LancamentoContabil,
  LinhaLancamento,
  PeriodoContabil,
} from "../models";
import { AppError } from "../utils/AppError";
import { ContextoAuditoria, registrarAuditoria } from "./logAuditoria.service";
import { LancamentoBodyInput } from "../validations/lancamentoContabil.validation";

const INCLUDE_LINHAS = [
  {
    model: LinhaLancamento,
    as: "linhas",
    include: [{ model: ContaContabil, as: "contaContabil" }],
  },
];

async function resolverPeriodoAberto(
  organizacaoId: number,
  data: string
): Promise<PeriodoContabil> {
  const periodo = await PeriodoContabil.findOne({
    where: {
      organizacaoId,
      dataInicio: { [Op.lte]: data },
      dataFim: { [Op.gte]: data },
    },
  });

  if (!periodo) {
    throw new AppError(
      "Nenhum período contabilístico cobre esta data (crie o exercício fiscal correspondente).",
      422
    );
  }

  if (periodo.status === "FECHADO") {
    throw new AppError("O período contabilístico desta data está fechado.", 422);
  }

  return periodo;
}

async function validarContas(
  organizacaoId: number,
  linhas: LancamentoBodyInput["linhas"]
): Promise<void> {
  const ids = [...new Set(linhas.map((linha) => linha.contaContabilId))];

  const contas = await ContaContabil.findAll({
    where: { id: { [Op.in]: ids }, organizacaoId },
  });

  const contasPorId = new Map(contas.map((conta) => [conta.id, conta]));

  for (const id of ids) {
    const conta = contasPorId.get(id);

    if (!conta) {
      throw new AppError(`Conta contábil ${id} não encontrada.`, 404);
    }

    if (!conta.ativo) {
      throw new AppError(`Conta contábil ${conta.codigo} está inativa.`, 422);
    }

    if (!conta.aceitaLancamento) {
      throw new AppError(
        `Conta contábil ${conta.codigo} não aceita lançamentos diretos.`,
        422
      );
    }
  }
}

export function validarSaldo(linhas: LancamentoBodyInput["linhas"]): void {
  let totalDebito = new Decimal(0);
  let totalCredito = new Decimal(0);

  for (const linha of linhas) {
    if (linha.tipo === "DEBITO") {
      totalDebito = totalDebito.plus(linha.valor);
    } else {
      totalCredito = totalCredito.plus(linha.valor);
    }
  }

  if (!totalDebito.equals(totalCredito)) {
    throw new AppError(
      `Lançamento desequilibrado: débito ${totalDebito.toFixed(2)} != crédito ${totalCredito.toFixed(2)}.`,
      422
    );
  }

  if (totalDebito.isZero()) {
    throw new AppError("Lançamento não pode ter valor total zero.", 422);
  }
}

export async function criarLancamento(
  organizacaoId: number,
  contexto: ContextoAuditoria,
  input: LancamentoBodyInput
): Promise<LancamentoContabil> {
  validarSaldo(input.linhas);
  await validarContas(organizacaoId, input.linhas);

  const periodo = await resolverPeriodoAberto(organizacaoId, input.data);

  return sequelize.transaction(async (transaction) => {
    const lancamento = await LancamentoContabil.create(
      {
        organizacaoId,
        periodoContabilId: periodo.id,
        data: input.data,
        historico: input.historico,
      },
      { transaction }
    );

    await LinhaLancamento.bulkCreate(
      input.linhas.map((linha) => ({
        organizacaoId,
        lancamentoContabilId: lancamento.id,
        contaContabilId: linha.contaContabilId,
        tipo: linha.tipo,
        valor: linha.valor,
        descricao: linha.descricao ?? null,
      })),
      { transaction }
    );

    await registrarAuditoria(
      contexto,
      organizacaoId,
      "CRIAR_LANCAMENTO",
      "LancamentoContabil",
      lancamento.id,
      { depois: { data: input.data, historico: input.historico, linhas: input.linhas } },
      transaction
    );

    return lancamento;
  });
}

export async function listarLancamentos(
  organizacaoId: number,
  pagina = 1,
  tamanhoPagina = 20
): Promise<{ total: number; lancamentos: LancamentoContabil[] }> {
  const { count, rows } = await LancamentoContabil.findAndCountAll({
    where: { organizacaoId },
    include: INCLUDE_LINHAS,
    order: [["data", "DESC"]],
    limit: tamanhoPagina,
    offset: (pagina - 1) * tamanhoPagina,
  });

  return { total: count, lancamentos: rows };
}

export async function obterLancamento(
  organizacaoId: number,
  id: number
): Promise<LancamentoContabil> {
  const lancamento = await LancamentoContabil.findOne({
    where: { id, organizacaoId },
    include: INCLUDE_LINHAS,
  });

  if (!lancamento) {
    throw new AppError("Lançamento contábil não encontrado.", 404);
  }

  return lancamento;
}

export async function editarLancamento(
  organizacaoId: number,
  contexto: ContextoAuditoria,
  id: number,
  input: LancamentoBodyInput
): Promise<LancamentoContabil> {
  const lancamento = await obterLancamento(organizacaoId, id);

  if (lancamento.status !== "RASCUNHO") {
    throw new AppError("Só é possível editar lançamentos em rascunho.", 422);
  }

  validarSaldo(input.linhas);
  await validarContas(organizacaoId, input.linhas);

  const periodo = await resolverPeriodoAberto(organizacaoId, input.data);

  const linhasAntes = lancamento.get("linhas");

  return sequelize.transaction(async (transaction) => {
    await LinhaLancamento.destroy({
      where: { lancamentoContabilId: id },
      transaction,
    });

    await LinhaLancamento.bulkCreate(
      input.linhas.map((linha) => ({
        organizacaoId,
        lancamentoContabilId: id,
        contaContabilId: linha.contaContabilId,
        tipo: linha.tipo,
        valor: linha.valor,
        descricao: linha.descricao ?? null,
      })),
      { transaction }
    );

    lancamento.set({
      data: input.data,
      historico: input.historico,
      periodoContabilId: periodo.id,
    });

    await lancamento.save({ transaction });

    await registrarAuditoria(
      contexto,
      organizacaoId,
      "EDITAR_LANCAMENTO",
      "LancamentoContabil",
      id,
      {
        antes: { linhas: linhasAntes },
        depois: { data: input.data, historico: input.historico, linhas: input.linhas },
      },
      transaction
    );

    return lancamento;
  });
}

export async function publicarLancamento(
  organizacaoId: number,
  contexto: ContextoAuditoria,
  id: number
): Promise<LancamentoContabil> {
  const lancamento = await obterLancamento(organizacaoId, id);

  if (lancamento.status !== "RASCUNHO") {
    throw new AppError("Só é possível publicar lançamentos em rascunho.", 422);
  }

  const periodo = await PeriodoContabil.findOne({
    where: { id: lancamento.periodoContabilId, organizacaoId },
  });

  if (!periodo || periodo.status === "FECHADO") {
    throw new AppError("O período contabilístico deste lançamento está fechado.", 422);
  }

  const linhas = lancamento.get("linhas") as LinhaLancamento[];

  validarSaldo(
    linhas.map((linha) => ({
      contaContabilId: linha.contaContabilId,
      tipo: linha.tipo,
      valor: linha.valor,
    }))
  );

  await validarContas(
    organizacaoId,
    linhas.map((linha) => ({ contaContabilId: linha.contaContabilId, tipo: linha.tipo, valor: linha.valor }))
  );

  return sequelize.transaction(async (transaction) => {
    lancamento.status = "PUBLICADO";
    await lancamento.save({ transaction });

    await registrarAuditoria(
      contexto,
      organizacaoId,
      "PUBLICAR_LANCAMENTO",
      "LancamentoContabil",
      id,
      { antes: { status: "RASCUNHO" }, depois: { status: "PUBLICADO" } },
      transaction
    );

    return lancamento;
  });
}

export async function anularLancamento(
  organizacaoId: number,
  contexto: ContextoAuditoria,
  id: number
): Promise<LancamentoContabil> {
  const lancamento = await obterLancamento(organizacaoId, id);

  if (lancamento.status !== "PUBLICADO") {
    throw new AppError("Só é possível anular lançamentos publicados.", 422);
  }

  return sequelize.transaction(async (transaction) => {
    // ponytail: anulação é só uma marca de estado (preserva o lançamento
    // original para auditoria), sem gerar um lançamento de estorno
    // espelhado automaticamente. Adicionar geração automática de estorno
    // se a regra de negócio vier a exigir reversão contabilística real.
    lancamento.status = "ANULADO";
    await lancamento.save({ transaction });

    await registrarAuditoria(
      contexto,
      organizacaoId,
      "ANULAR_LANCAMENTO",
      "LancamentoContabil",
      id,
      { antes: { status: "PUBLICADO" }, depois: { status: "ANULADO" } },
      transaction
    );

    return lancamento;
  });
}
