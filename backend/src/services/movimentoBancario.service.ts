import { Op } from "sequelize";

import {
  ContaBancaria,
  LancamentoContabil,
  LinhaLancamento,
  MovimentoBancario,
  Terceiro,
} from "../models";
import { AppError } from "../utils/AppError";

export interface FiltroMovimentos {
  conciliado?: boolean;
  dataInicio?: string;
  dataFim?: string;
}

async function obterContaBancariaOuFalhar(
  organizacaoId: number,
  contaBancariaId: number
): Promise<ContaBancaria> {
  const contaBancaria = await ContaBancaria.findOne({
    where: { id: contaBancariaId, organizacaoId },
  });

  if (!contaBancaria) {
    throw new AppError("Conta bancária não encontrada.", 404);
  }

  return contaBancaria;
}

async function obterMovimentoOuFalhar(
  organizacaoId: number,
  contaBancariaId: number,
  movimentoId: number
): Promise<MovimentoBancario> {
  const movimento = await MovimentoBancario.findOne({
    where: { id: movimentoId, organizacaoId, contaBancariaId },
  });

  if (!movimento) {
    throw new AppError("Movimento bancário não encontrado.", 404);
  }

  return movimento;
}

export async function listarMovimentos(
  organizacaoId: number,
  contaBancariaId: number,
  filtro: FiltroMovimentos,
  pagina = 1,
  tamanhoPagina = 50
): Promise<{ total: number; movimentos: MovimentoBancario[] }> {
  await obterContaBancariaOuFalhar(organizacaoId, contaBancariaId);

  const where: Record<string, unknown> = { organizacaoId, contaBancariaId };

  if (filtro.conciliado !== undefined) {
    where.conciliado = filtro.conciliado;
  }

  if (filtro.dataInicio || filtro.dataFim) {
    const condicaoData: { [Op.gte]?: string; [Op.lte]?: string } = {};

    if (filtro.dataInicio) {
      condicaoData[Op.gte] = filtro.dataInicio;
    }

    if (filtro.dataFim) {
      condicaoData[Op.lte] = filtro.dataFim;
    }

    where.data = condicaoData;
  }

  const { count, rows } = await MovimentoBancario.findAndCountAll({
    where,
    order: [
      ["data", "ASC"],
      ["id", "ASC"],
    ],
    limit: tamanhoPagina,
    offset: (pagina - 1) * tamanhoPagina,
  });

  return { total: count, movimentos: rows };
}

interface SugestaoConciliacao {
  lancamentoContabilId: number;
  data: string;
  historico: string;
  valor: string;
  diferencaDias: number;
}

/**
 * Heurística simples: candidatos são linhas da mesma contaContabil ligada
 * à conta bancária, com o mesmo tipo (DEBITO/CREDITO) e o mesmo valor de
 * um lançamento PUBLICADO, ainda não usadas por outro movimento
 * conciliado. Ordenados pela proximidade de data. Sem fuzzy matching de
 * valor/descrição — se o valor não bater exatamente, não aparece como
 * sugestão (o utilizador pode sempre conciliar manualmente indicando o
 * lançamento).
 */
export async function obterSugestoes(
  organizacaoId: number,
  contaBancariaId: number,
  movimentoId: number
): Promise<SugestaoConciliacao[]> {
  const contaBancaria = await obterContaBancariaOuFalhar(
    organizacaoId,
    contaBancariaId
  );

  const movimento = await obterMovimentoOuFalhar(
    organizacaoId,
    contaBancariaId,
    movimentoId
  );

  if (movimento.conciliado) {
    throw new AppError("Movimento já está conciliado.", 422);
  }

  const jaUsados = await MovimentoBancario.findAll({
    where: {
      organizacaoId,
      conciliado: true,
      lancamentoContabilId: { [Op.ne]: null },
    },
    attributes: ["lancamentoContabilId"],
  });

  const idsExcluidos = jaUsados
    .map((m) => m.lancamentoContabilId)
    .filter((id): id is number => id !== null);

  const candidatos = await LinhaLancamento.findAll({
    where: {
      organizacaoId,
      contaContabilId: contaBancaria.contaContabilId,
      tipo: movimento.tipo,
      valor: movimento.valor,
      ...(idsExcluidos.length > 0
        ? { lancamentoContabilId: { [Op.notIn]: idsExcluidos } }
        : {}),
    },
    include: [
      {
        model: LancamentoContabil,
        as: "lancamento",
        required: true,
        where: { status: "PUBLICADO" },
      },
    ],
  });

  const dataMovimento = new Date(movimento.data).getTime();
  const umDiaMs = 24 * 60 * 60 * 1000;

  return candidatos
    .map((linha) => {
      const lancamento = linha.get("lancamento") as LancamentoContabil;
      const diferencaDias = Math.round(
        Math.abs(new Date(lancamento.data).getTime() - dataMovimento) / umDiaMs
      );

      return {
        lancamentoContabilId: lancamento.id,
        data: lancamento.data,
        historico: lancamento.historico,
        valor: linha.valor,
        diferencaDias,
      };
    })
    .sort((a, b) => a.diferencaDias - b.diferencaDias)
    .slice(0, 5);
}

export async function conciliarMovimento(
  organizacaoId: number,
  contaBancariaId: number,
  movimentoId: number,
  lancamentoContabilId: number
): Promise<MovimentoBancario> {
  const contaBancaria = await obterContaBancariaOuFalhar(
    organizacaoId,
    contaBancariaId
  );

  const movimento = await obterMovimentoOuFalhar(
    organizacaoId,
    contaBancariaId,
    movimentoId
  );

  if (movimento.conciliado) {
    throw new AppError("Movimento já está conciliado.", 422);
  }

  const lancamento = await LancamentoContabil.findOne({
    where: { id: lancamentoContabilId, organizacaoId },
  });

  if (!lancamento) {
    throw new AppError("Lançamento contábil não encontrado.", 404);
  }

  if (lancamento.status !== "PUBLICADO") {
    throw new AppError("Só é possível conciliar com lançamentos publicados.", 422);
  }

  const jaUsado = await MovimentoBancario.findOne({
    where: { organizacaoId, lancamentoContabilId, conciliado: true },
  });

  if (jaUsado) {
    throw new AppError("Este lançamento já está conciliado com outro movimento.", 409);
  }

  const linhaCorrespondente = await LinhaLancamento.findOne({
    where: {
      lancamentoContabilId,
      contaContabilId: contaBancaria.contaContabilId,
      tipo: movimento.tipo,
      valor: movimento.valor,
    },
  });

  if (!linhaCorrespondente) {
    throw new AppError(
      "O lançamento não tem uma linha com o mesmo valor e tipo nesta conta contábil.",
      422
    );
  }

  movimento.set({ conciliado: true, lancamentoContabilId });
  await movimento.save();

  return movimento;
}

/**
 * Classifica (ou remove a classificação de) um movimento por terceiro —
 * independente da conciliação, útil já na chegada do extrato, antes de
 * qualquer lançamento correspondente existir.
 */
export async function classificarMovimento(
  organizacaoId: number,
  contaBancariaId: number,
  movimentoId: number,
  terceiroId: number | null
): Promise<MovimentoBancario> {
  const movimento = await obterMovimentoOuFalhar(
    organizacaoId,
    contaBancariaId,
    movimentoId
  );

  if (terceiroId !== null) {
    const terceiro = await Terceiro.findOne({
      where: { id: terceiroId, organizacaoId },
    });

    if (!terceiro) {
      throw new AppError("Terceiro não encontrado nesta organização.", 404);
    }
  }

  movimento.set({ terceiroId });
  await movimento.save();

  return movimento;
}

export async function desconciliarMovimento(
  organizacaoId: number,
  contaBancariaId: number,
  movimentoId: number
): Promise<MovimentoBancario> {
  const movimento = await obterMovimentoOuFalhar(
    organizacaoId,
    contaBancariaId,
    movimentoId
  );

  if (!movimento.conciliado) {
    throw new AppError("Movimento não está conciliado.", 422);
  }

  movimento.set({ conciliado: false, lancamentoContabilId: null });
  await movimento.save();

  return movimento;
}
