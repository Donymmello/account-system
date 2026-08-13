import { Transaction } from "sequelize";

import { LogAuditoria } from "../models";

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
