import { Op, Transaction } from "sequelize";

import { LogAuditoria, Usuario } from "../models";

export interface ContextoAuditoria {
  usuarioId: number;
  ip: string | null;
  userAgent: string | null;
}

export async function registrarAuditoria(
  contexto: ContextoAuditoria,
  organizacaoId: number,
  acao: string,
  entidade: string,
  entidadeId: number,
  dados: {
    antes?: Record<string, unknown> | null;
    depois?: Record<string, unknown> | null;
  },
  transaction: Transaction
): Promise<void> {
  await LogAuditoria.create(
    {
      usuarioId: contexto.usuarioId,
      organizacaoId,
      acao,
      entidade,
      entidadeId,
      dadosAntes: dados.antes ?? null,
      dadosDepois: dados.depois ?? null,
      ip: contexto.ip,
      userAgent: contexto.userAgent,
    },
    { transaction }
  );
}

export interface FiltroAuditoria {
  entidade?: string;
  entidadeId?: number;
  usuarioId?: number;
  acao?: string;
  dataInicio?: string;
  dataFim?: string;
}

export async function listarAuditoria(
  organizacaoId: number,
  filtro: FiltroAuditoria,
  pagina = 1,
  tamanhoPagina = 50
): Promise<{ total: number; logs: LogAuditoria[] }> {
  const where: Record<string, unknown> = { organizacaoId };

  if (filtro.entidade) {
    where.entidade = filtro.entidade;
  }

  if (filtro.entidadeId !== undefined) {
    where.entidadeId = filtro.entidadeId;
  }

  if (filtro.usuarioId !== undefined) {
    where.usuarioId = filtro.usuarioId;
  }

  if (filtro.acao) {
    where.acao = filtro.acao;
  }

  if (filtro.dataInicio || filtro.dataFim) {
    const condicaoData: { [Op.gte]?: Date; [Op.lte]?: Date } = {};

    if (filtro.dataInicio) {
      condicaoData[Op.gte] = new Date(`${filtro.dataInicio}T00:00:00.000Z`);
    }

    if (filtro.dataFim) {
      condicaoData[Op.lte] = new Date(`${filtro.dataFim}T23:59:59.999Z`);
    }

    where.createdAt = condicaoData;
  }

  const { count, rows } = await LogAuditoria.findAndCountAll({
    where,
    include: [
      { model: Usuario, as: "usuario", attributes: ["id", "nome", "email"] },
    ],
    order: [
      ["createdAt", "DESC"],
      ["id", "DESC"],
    ],
    limit: tamanhoPagina,
    offset: (pagina - 1) * tamanhoPagina,
  });

  return { total: count, logs: rows };
}
