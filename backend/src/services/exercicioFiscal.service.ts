import { Op } from "sequelize";

import sequelize from "../config/db";
import { ExercicioFiscal, PeriodoContabil } from "../models";
import { AppError } from "../utils/AppError";
import { CriarExercicioFiscalInput } from "../validations/exercicioFiscal.validation";

function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Gera os 12 meses [dataInicio, dataInicio + 12 meses) a partir de "YYYY-MM-01". */
function gerarMeses(dataInicio: string) {
  const [ano, mes] = dataInicio.split("-").map(Number);

  return Array.from({ length: 12 }, (_, i) => {
    const inicio = new Date(Date.UTC(ano, mes - 1 + i, 1));
    const fim = new Date(Date.UTC(ano, mes - 1 + i + 1, 0));

    return {
      numero: i + 1,
      dataInicio: toISODate(inicio),
      dataFim: toISODate(fim),
    };
  });
}

export async function criarExercicioFiscal(
  organizacaoId: number,
  input: CriarExercicioFiscalInput
): Promise<ExercicioFiscal> {
  const meses = gerarMeses(input.dataInicio);
  const dataInicio = meses[0].dataInicio;
  const dataFim = meses[meses.length - 1].dataFim;

  return sequelize.transaction(async (transaction) => {
    const sobreposto = await ExercicioFiscal.findOne({
      where: {
        organizacaoId,
        dataInicio: { [Op.lte]: dataFim },
        dataFim: { [Op.gte]: dataInicio },
      },
      transaction,
    });

    if (sobreposto) {
      throw new AppError(
        "Já existe um exercício fiscal com datas sobrepostas.",
        409
      );
    }

    const exercicio = await ExercicioFiscal.create(
      { organizacaoId, nome: input.nome, dataInicio, dataFim },
      { transaction }
    );

    await PeriodoContabil.bulkCreate(
      meses.map((mes) => ({ ...mes, organizacaoId, exercicioFiscalId: exercicio.id })),
      { transaction }
    );

    return exercicio;
  });
}

export async function listarExerciciosFiscais(
  organizacaoId: number
): Promise<ExercicioFiscal[]> {
  return ExercicioFiscal.findAll({
    where: { organizacaoId },
    order: [["dataInicio", "DESC"]],
  });
}

export async function obterExercicioFiscal(
  organizacaoId: number,
  id: number
): Promise<ExercicioFiscal> {
  const exercicio = await ExercicioFiscal.findOne({
    where: { id, organizacaoId },
    include: [{ model: PeriodoContabil, as: "periodos" }],
  });

  if (!exercicio) {
    throw new AppError("Exercício fiscal não encontrado.", 404);
  }

  return exercicio;
}

export async function fecharExercicioFiscal(
  organizacaoId: number,
  id: number
): Promise<ExercicioFiscal> {
  const exercicio = await obterExercicioFiscal(organizacaoId, id);

  if (exercicio.status === "FECHADO") {
    throw new AppError("Exercício já está fechado.", 422);
  }

  const periodosAbertos = await PeriodoContabil.count({
    where: { exercicioFiscalId: id, status: "ABERTO" },
  });

  if (periodosAbertos > 0) {
    throw new AppError(
      "Existem períodos contabilísticos ainda abertos neste exercício.",
      422
    );
  }

  exercicio.status = "FECHADO";
  await exercicio.save();

  return exercicio;
}

export async function reabrirExercicioFiscal(
  organizacaoId: number,
  id: number
): Promise<ExercicioFiscal> {
  const exercicio = await obterExercicioFiscal(organizacaoId, id);

  if (exercicio.status === "ABERTO") {
    throw new AppError("Exercício já está aberto.", 422);
  }

  exercicio.status = "ABERTO";
  await exercicio.save();

  return exercicio;
}
