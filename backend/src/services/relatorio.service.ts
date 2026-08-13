import Decimal from "decimal.js";
import { Op } from "sequelize";

import { ContaContabil, LancamentoContabil, LinhaLancamento } from "../models";
import { TipoConta } from "../models/contaContabil.model";
import { TipoLinha } from "../models/linhaLancamento.model";
import { AppError } from "../utils/AppError";
import { sinalMovimento } from "../utils/contabil";

// Condição de intervalo de datas a aplicar sobre a coluna `data` de
// LancamentoContabil (ex.: { [Op.gte]: "2026-01-01", [Op.lte]: "2026-01-31" }).
type CondicaoData = {
  [Op.gte]?: string;
  [Op.lte]?: string;
  [Op.lt]?: string;
};

export interface FiltroPeriodo {
  dataInicio?: string;
  dataFim?: string;
}

function whereData(filtro: FiltroPeriodo): CondicaoData | undefined {
  if (!filtro.dataInicio && !filtro.dataFim) {
    return undefined;
  }

  const condicao: CondicaoData = {};

  if (filtro.dataInicio) {
    condicao[Op.gte] = filtro.dataInicio;
  }

  if (filtro.dataFim) {
    condicao[Op.lte] = filtro.dataFim;
  }

  return condicao;
}

/**
 * Livro Diário: lançamentos publicados em ordem cronológica, com as
 * respetivas linhas. Só leitura — nenhuma escrita, deriva inteiramente de
 * LancamentoContabil/LinhaLancamento já existentes (secção 18).
 */
export async function relatorioDiario(
  organizacaoId: number,
  filtro: FiltroPeriodo,
  pagina = 1,
  tamanhoPagina = 50
): Promise<{ total: number; lancamentos: LancamentoContabil[] }> {
  const data = whereData(filtro);

  const { count, rows } = await LancamentoContabil.findAndCountAll({
    where: {
      organizacaoId,
      status: "PUBLICADO",
      ...(data ? { data } : {}),
    },
    include: [
      {
        model: LinhaLancamento,
        as: "linhas",
        include: [{ model: ContaContabil, as: "contaContabil" }],
      },
    ],
    order: [
      ["data", "ASC"],
      ["id", "ASC"],
    ],
    limit: tamanhoPagina,
    offset: (pagina - 1) * tamanhoPagina,
  });

  return { total: count, lancamentos: rows };
}

interface MovimentoRazao {
  data: string;
  lancamentoContabilId: number;
  historico: string;
  tipo: TipoLinha;
  valor: string;
  saldoAcumulado: string;
}

/**
 * Livro Razão de uma conta: saldo inicial (movimentos anteriores a
 * dataInicio, se indicada) + movimentos do período com saldo acumulado +
 * saldo final. O sinal de cada movimento depende da natureza da conta
 * (DEVEDORA aumenta com DEBITO, CREDORA aumenta com CREDITO) — mesma regra
 * usada em validarSaldo, aqui aplicada por Decimal.js linha a linha.
 */
export async function relatorioRazao(
  organizacaoId: number,
  contaContabilId: number,
  filtro: FiltroPeriodo
): Promise<{
  conta: ContaContabil;
  saldoInicial: string;
  movimentos: MovimentoRazao[];
  saldoFinal: string;
}> {
  const conta = await ContaContabil.findOne({
    where: { id: contaContabilId, organizacaoId },
  });

  if (!conta) {
    throw new AppError("Conta contábil não encontrada.", 404);
  }

  const sinal = (tipo: TipoLinha): 1 | -1 => sinalMovimento(conta.natureza, tipo);

  let saldoInicial = new Decimal(0);

  if (filtro.dataInicio) {
    const linhasAnteriores = await LinhaLancamento.findAll({
      where: { organizacaoId, contaContabilId },
      include: [
        {
          model: LancamentoContabil,
          as: "lancamento",
          required: true,
          attributes: [],
          where: { status: "PUBLICADO", data: { [Op.lt]: filtro.dataInicio } },
        },
      ],
    });

    for (const linha of linhasAnteriores) {
      saldoInicial = saldoInicial.plus(
        new Decimal(linha.valor).times(sinal(linha.tipo))
      );
    }
  }

  const data = whereData(filtro);

  const linhasPeriodo = await LinhaLancamento.findAll({
    where: { organizacaoId, contaContabilId },
    include: [
      {
        model: LancamentoContabil,
        as: "lancamento",
        required: true,
        where: { status: "PUBLICADO", ...(data ? { data } : {}) },
      },
    ],
    order: [
      ["lancamento", "data", "ASC"],
      ["lancamento", "id", "ASC"],
    ],
  });

  let saldoAcumulado = saldoInicial;

  const movimentos: MovimentoRazao[] = linhasPeriodo.map((linha) => {
    saldoAcumulado = saldoAcumulado.plus(
      new Decimal(linha.valor).times(sinal(linha.tipo))
    );

    const lancamento = linha.get("lancamento") as LancamentoContabil;

    return {
      data: lancamento.data,
      lancamentoContabilId: lancamento.id,
      historico: lancamento.historico,
      tipo: linha.tipo,
      valor: linha.valor,
      saldoAcumulado: saldoAcumulado.toFixed(2),
    };
  });

  return {
    conta,
    saldoInicial: saldoInicial.toFixed(2),
    movimentos,
    saldoFinal: saldoAcumulado.toFixed(2),
  };
}

async function buscarLinhasPorContas(
  organizacaoId: number,
  contaIds: number[],
  filtroData: CondicaoData | undefined
): Promise<LinhaLancamento[]> {
  return LinhaLancamento.findAll({
    where: { organizacaoId, contaContabilId: { [Op.in]: contaIds } },
    include: [
      {
        model: LancamentoContabil,
        as: "lancamento",
        attributes: [],
        required: true,
        where: { status: "PUBLICADO", ...(filtroData ? { data: filtroData } : {}) },
      },
    ],
  });
}

export interface LinhaBalancete {
  conta: ContaContabil;
  saldoInicial: string;
  totalDebito: string;
  totalCredito: string;
  saldoFinal: string;
}

/**
 * Balancete de Verificação: para cada conta com movimento, saldo inicial
 * (antes de dataInicio) + total debitado/creditado no período + saldo
 * final. Contas sem qualquer movimento (nem saldo inicial nem período) são
 * omitidas. total débitos == total créditos é sempre verdade por construção
 * (partidas dobradas), serve de conferência.
 */
export async function relatorioBalancete(
  organizacaoId: number,
  filtro: FiltroPeriodo
): Promise<{
  linhas: LinhaBalancete[];
  totalDebito: string;
  totalCredito: string;
}> {
  const contas = await ContaContabil.findAll({
    where: { organizacaoId, aceitaLancamento: true },
    order: [["codigo", "ASC"]],
  });

  if (contas.length === 0) {
    return { linhas: [], totalDebito: "0.00", totalCredito: "0.00" };
  }

  const contaPorId = new Map(contas.map((conta) => [conta.id, conta]));
  const contaIds = contas.map((conta) => conta.id);

  const saldoInicialPorConta = new Map<number, Decimal>();

  if (filtro.dataInicio) {
    const linhasAnteriores = await buscarLinhasPorContas(organizacaoId, contaIds, {
      [Op.lt]: filtro.dataInicio,
    });

    for (const linha of linhasAnteriores) {
      const conta = contaPorId.get(linha.contaContabilId)!;
      const atual = saldoInicialPorConta.get(linha.contaContabilId) ?? new Decimal(0);

      saldoInicialPorConta.set(
        linha.contaContabilId,
        atual.plus(new Decimal(linha.valor).times(sinalMovimento(conta.natureza, linha.tipo)))
      );
    }
  }

  const linhasPeriodo = await buscarLinhasPorContas(organizacaoId, contaIds, whereData(filtro));

  const debitoPorConta = new Map<number, Decimal>();
  const creditoPorConta = new Map<number, Decimal>();

  for (const linha of linhasPeriodo) {
    const mapa = linha.tipo === "DEBITO" ? debitoPorConta : creditoPorConta;
    const atual = mapa.get(linha.contaContabilId) ?? new Decimal(0);

    mapa.set(linha.contaContabilId, atual.plus(new Decimal(linha.valor)));
  }

  let totalDebito = new Decimal(0);
  let totalCredito = new Decimal(0);
  const linhas: LinhaBalancete[] = [];

  for (const conta of contas) {
    const saldoInicial = saldoInicialPorConta.get(conta.id) ?? new Decimal(0);
    const debito = debitoPorConta.get(conta.id) ?? new Decimal(0);
    const credito = creditoPorConta.get(conta.id) ?? new Decimal(0);

    if (saldoInicial.isZero() && debito.isZero() && credito.isZero()) {
      continue;
    }

    const saldoFinal = saldoInicial
      .plus(debito.times(sinalMovimento(conta.natureza, "DEBITO")))
      .plus(credito.times(sinalMovimento(conta.natureza, "CREDITO")));

    totalDebito = totalDebito.plus(debito);
    totalCredito = totalCredito.plus(credito);

    linhas.push({
      conta,
      saldoInicial: saldoInicial.toFixed(2),
      totalDebito: debito.toFixed(2),
      totalCredito: credito.toFixed(2),
      saldoFinal: saldoFinal.toFixed(2),
    });
  }

  return { linhas, totalDebito: totalDebito.toFixed(2), totalCredito: totalCredito.toFixed(2) };
}

export interface LinhaSaldoConta {
  conta: ContaContabil;
  saldo: string;
}

export interface GrupoSaldo {
  linhas: LinhaSaldoConta[];
  total: string;
}

/**
 * Soma o saldo acumulado (até filtroData) de cada conta dos tipos
 * indicados, agrupado por tipo. Base comum para Balanço e DRE — a
 * diferença entre os dois está em que filtro de data se passa (Balanço:
 * "até uma data"; DRE: "dentro de um período").
 */
async function agruparSaldosPorTipo(
  organizacaoId: number,
  tipos: readonly TipoConta[],
  filtroData: CondicaoData | undefined
): Promise<{ contas: ContaContabil[]; grupos: Map<TipoConta, GrupoSaldo> }> {
  const contas = await ContaContabil.findAll({
    where: { organizacaoId, aceitaLancamento: true, tipo: { [Op.in]: tipos } },
    order: [["codigo", "ASC"]],
  });

  const grupos = new Map<TipoConta, { linhas: LinhaSaldoConta[]; total: Decimal }>(
    tipos.map((tipo) => [tipo, { linhas: [], total: new Decimal(0) }])
  );

  if (contas.length === 0) {
    return {
      contas,
      grupos: new Map(tipos.map((tipo) => [tipo, { linhas: [], total: "0.00" }])),
    };
  }

  const contaIds = contas.map((conta) => conta.id);
  const linhas = await buscarLinhasPorContas(organizacaoId, contaIds, filtroData);

  const saldoPorConta = new Map<number, Decimal>();
  const contaPorId = new Map(contas.map((conta) => [conta.id, conta]));

  for (const linha of linhas) {
    const conta = contaPorId.get(linha.contaContabilId)!;
    const atual = saldoPorConta.get(linha.contaContabilId) ?? new Decimal(0);

    saldoPorConta.set(
      linha.contaContabilId,
      atual.plus(new Decimal(linha.valor).times(sinalMovimento(conta.natureza, linha.tipo)))
    );
  }

  for (const conta of contas) {
    const saldo = saldoPorConta.get(conta.id) ?? new Decimal(0);

    if (saldo.isZero()) {
      continue;
    }

    const grupo = grupos.get(conta.tipo)!;

    grupo.linhas.push({ conta, saldo: saldo.toFixed(2) });
    grupo.total = grupo.total.plus(saldo);
  }

  const gruposFinal = new Map<TipoConta, GrupoSaldo>(
    Array.from(grupos.entries()).map(([tipo, grupo]) => [
      tipo,
      { linhas: grupo.linhas, total: grupo.total.toFixed(2) },
    ])
  );

  return { contas, grupos: gruposFinal };
}

const TIPOS_BALANCO = ["ATIVO", "PASSIVO", "PATRIMONIO_LIQUIDO"] as const;

export interface RelatorioBalanco {
  dataFim: string | null;
  ativo: GrupoSaldo;
  passivo: GrupoSaldo;
  patrimonioLiquido: GrupoSaldo;
  diferenca: string;
}

/**
 * Balanço Patrimonial: saldo acumulado (desde sempre até dataFim, se
 * indicada) de cada conta ATIVO/PASSIVO/PATRIMONIO_LIQUIDO.
 *
 * `diferenca` (Ativo - (Passivo + PL)) só chega a zero depois de um
 * lançamento de apuração de resultado transferir o saldo de Receita/Despesa
 * para uma conta de PL — este sistema ainda não gera esse lançamento de
 * encerramento automaticamente, então a diferença aparece como o resultado
 * acumulado ainda não apurado. Documentado como limitação conhecida.
 */
export async function relatorioBalanco(
  organizacaoId: number,
  dataFim?: string
): Promise<RelatorioBalanco> {
  const filtroData = dataFim ? { [Op.lte]: dataFim } : undefined;

  const { grupos } = await agruparSaldosPorTipo(organizacaoId, TIPOS_BALANCO, filtroData);

  const ativo = grupos.get("ATIVO")!;
  const passivo = grupos.get("PASSIVO")!;
  const patrimonioLiquido = grupos.get("PATRIMONIO_LIQUIDO")!;

  const diferenca = new Decimal(ativo.total)
    .minus(new Decimal(passivo.total).plus(patrimonioLiquido.total))
    .toFixed(2);

  return { dataFim: dataFim ?? null, ativo, passivo, patrimonioLiquido, diferenca };
}

const TIPOS_DRE = ["RECEITA", "DESPESA"] as const;

export interface RelatorioDre {
  dataInicio: string;
  dataFim: string;
  receitas: GrupoSaldo;
  despesas: GrupoSaldo;
  resultadoLiquido: string;
}

/**
 * Demonstração de Resultados: soma de RECEITA e DESPESA só dentro do
 * período pedido (ao contrário do Balanço, não é acumulado desde sempre —
 * um DRE sempre descreve um período específico).
 */
export async function relatorioDre(
  organizacaoId: number,
  dataInicio: string,
  dataFim: string
): Promise<RelatorioDre> {
  const filtroData = { [Op.gte]: dataInicio, [Op.lte]: dataFim };

  const { grupos } = await agruparSaldosPorTipo(organizacaoId, TIPOS_DRE, filtroData);

  const receitas = grupos.get("RECEITA")!;
  const despesas = grupos.get("DESPESA")!;

  const resultadoLiquido = new Decimal(receitas.total).minus(despesas.total).toFixed(2);

  return { dataInicio, dataFim, receitas, despesas, resultadoLiquido };
}
