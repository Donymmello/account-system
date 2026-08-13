import Decimal from "decimal.js";
import * as XLSX from "xlsx";

import sequelize from "../config/db";
import { ContaBancaria, ContaContabil, MovimentoBancario } from "../models";
import { AppError } from "../utils/AppError";
import { tipoParaSinal } from "../utils/contabil";

interface LinhaExtratoValidada {
  data: string;
  descricao: string;
  valor: string; // sempre positivo — o sinal fica em `sinal`
  sinal: 1 | -1;
}

const DATA_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const VALOR_REGEX = /^-?\d+(\.\d{1,2})?$/;

function pad2(numero: number): string {
  return numero < 10 ? `0${numero}` : `${numero}`;
}

function normalizarData(valor: unknown, linha: number): string {
  if (valor instanceof Date) {
    // cellDates:true devolve Date; usar componentes UTC evita o
    // deslocamento de fuso horário que o SheetJS já corrige internamente
    // para células de data.
    return `${valor.getUTCFullYear()}-${pad2(valor.getUTCMonth() + 1)}-${pad2(valor.getUTCDate())}`;
  }

  if (typeof valor === "string" && DATA_REGEX.test(valor.trim())) {
    return valor.trim();
  }

  throw new AppError(
    `Linha ${linha} do extrato: coluna "data" inválida (use o formato YYYY-MM-DD).`,
    422
  );
}

function normalizarValor(valor: unknown, linha: number): Decimal {
  if (typeof valor === "number" && Number.isFinite(valor)) {
    return new Decimal(valor);
  }

  if (typeof valor === "string" && VALOR_REGEX.test(valor.trim())) {
    return new Decimal(valor.trim());
  }

  throw new AppError(
    `Linha ${linha} do extrato: coluna "valor" inválida (número, negativo para saídas).`,
    422
  );
}

/**
 * Lê um extrato bancário (.csv ou .xlsx) com colunas fixas `data`,
 * `descricao`, `valor` (assinado: positivo = entrada, negativo = saída).
 * Valida todas as linhas antes de devolver — quem chama decide o que fazer
 * com o resultado (aqui, gravar tudo numa única transação).
 *
 * ponytail: template fixo, sem deteção automática de colunas/cabeçalhos
 * alternativos nem suporte a OFX. Suficiente para um primeiro fluxo de
 * importação; alargar só se um formato real de banco não couber aqui.
 */
export function parseExtrato(buffer: Buffer): LinhaExtratoValidada[] {
  let linhas: Record<string, unknown>[];

  try {
    const workbook = XLSX.read(buffer, { type: "buffer", cellDates: true });
    const primeiraFolha = workbook.SheetNames[0];

    if (!primeiraFolha) {
      throw new AppError("Ficheiro de extrato vazio ou ilegível.", 422);
    }

    linhas = XLSX.utils.sheet_to_json<Record<string, unknown>>(
      workbook.Sheets[primeiraFolha],
      { defval: null }
    );
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("Não foi possível ler o ficheiro de extrato.", 422);
  }

  if (linhas.length === 0) {
    throw new AppError(
      'Ficheiro de extrato sem linhas (esperado cabeçalho: data, descricao, valor).',
      422
    );
  }

  return linhas.map((linha, indice) => {
    const numeroLinha = indice + 2; // +1 cabeçalho, +1 índice base 1

    const dataRaw = linha.data;
    const descricaoRaw = linha.descricao;
    const valorRaw = linha.valor;

    if (dataRaw === null || dataRaw === undefined) {
      throw new AppError(`Linha ${numeroLinha} do extrato: coluna "data" em falta.`, 422);
    }

    if (
      descricaoRaw === null ||
      descricaoRaw === undefined ||
      String(descricaoRaw).trim() === ""
    ) {
      throw new AppError(
        `Linha ${numeroLinha} do extrato: coluna "descricao" em falta.`,
        422
      );
    }

    if (valorRaw === null || valorRaw === undefined) {
      throw new AppError(`Linha ${numeroLinha} do extrato: coluna "valor" em falta.`, 422);
    }

    const data = normalizarData(dataRaw, numeroLinha);
    const valorDecimal = normalizarValor(valorRaw, numeroLinha);

    if (valorDecimal.isZero()) {
      throw new AppError(`Linha ${numeroLinha} do extrato: valor não pode ser zero.`, 422);
    }

    return {
      data,
      descricao: String(descricaoRaw).trim().slice(0, 255),
      valor: valorDecimal.abs().toFixed(2),
      sinal: valorDecimal.isPositive() ? (1 as const) : (-1 as const),
    };
  });
}

/**
 * Importa um extrato para uma conta bancária: parseia e valida o ficheiro
 * inteiro primeiro, só depois grava (tudo ou nada, numa transação).
 *
 * ponytail: sem deduplicação entre importações — reimportar o mesmo
 * ficheiro cria movimentos duplicados. Evitar reimportar o mesmo período;
 * se um banco real exportar um ID de transação próprio, isso dá uma chave
 * natural para dedup — hoje o template não assume que existe.
 */
export async function importarExtrato(
  organizacaoId: number,
  contaBancariaId: number,
  buffer: Buffer
): Promise<{ importados: number }> {
  const contaBancaria = await ContaBancaria.findOne({
    where: { id: contaBancariaId, organizacaoId },
  });

  if (!contaBancaria) {
    throw new AppError("Conta bancária não encontrada.", 404);
  }

  if (!contaBancaria.ativo) {
    throw new AppError("Conta bancária está inativa.", 422);
  }

  const contaContabil = await ContaContabil.findOne({
    where: { id: contaBancaria.contaContabilId, organizacaoId },
  });

  if (!contaContabil) {
    throw new AppError(
      "Conta contábil ligada à conta bancária não encontrada.",
      404
    );
  }

  const linhas = parseExtrato(buffer);

  return sequelize.transaction(async (transaction) => {
    await MovimentoBancario.bulkCreate(
      linhas.map((linha) => ({
        organizacaoId,
        contaBancariaId,
        data: linha.data,
        descricao: linha.descricao,
        valor: linha.valor,
        tipo: tipoParaSinal(contaContabil.natureza, linha.sinal),
      })),
      { transaction }
    );

    return { importados: linhas.length };
  });
}
