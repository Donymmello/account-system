import { ExercicioFiscal, PeriodoContabil } from "../models";
import { AppError } from "../utils/AppError";

async function obterPeriodoComExercicio(
  organizacaoId: number,
  id: number
): Promise<{ periodo: PeriodoContabil; exercicio: ExercicioFiscal }> {
  const periodo = await PeriodoContabil.findOne({
    where: { id, organizacaoId },
  });

  if (!periodo) {
    throw new AppError("Período contabilístico não encontrado.", 404);
  }

  const exercicio = await ExercicioFiscal.findOne({
    where: { id: periodo.exercicioFiscalId, organizacaoId },
  });

  if (!exercicio) {
    throw new AppError("Exercício fiscal do período não encontrado.", 404);
  }

  return { periodo, exercicio };
}

export async function fecharPeriodoContabil(
  organizacaoId: number,
  id: number
): Promise<PeriodoContabil> {
  const { periodo, exercicio } = await obterPeriodoComExercicio(
    organizacaoId,
    id
  );

  if (exercicio.status === "FECHADO") {
    throw new AppError("O exercício fiscal deste período está fechado.", 422);
  }

  if (periodo.status === "FECHADO") {
    throw new AppError("Período já está fechado.", 422);
  }

  periodo.status = "FECHADO";
  await periodo.save();

  return periodo;
}

export async function reabrirPeriodoContabil(
  organizacaoId: number,
  id: number
): Promise<PeriodoContabil> {
  const { periodo, exercicio } = await obterPeriodoComExercicio(
    organizacaoId,
    id
  );

  if (exercicio.status === "FECHADO") {
    throw new AppError("O exercício fiscal deste período está fechado.", 422);
  }

  if (periodo.status === "ABERTO") {
    throw new AppError("Período já está aberto.", 422);
  }

  periodo.status = "ABERTO";
  await periodo.save();

  return periodo;
}
