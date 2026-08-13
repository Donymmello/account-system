import { Request } from "express";

import { AppError } from "./AppError";
import { ContextoAuditoria } from "../services/logAuditoria.service";

/** organizacaoId do tenant autenticado. Falha se o token for de escritório
 * sem ter "entrado" numa organização (tenantMiddleware já bloqueia isto
 * antes de chegar aqui — esta função só estreita o tipo para o controller). */
export function organizacaoIdDoRequest(req: Request): number {
  if (!req.auth) {
    throw new AppError("Utilizador não autenticado.", 401);
  }

  if (req.auth.tipo !== "ORGANIZACAO") {
    throw new AppError("Este token não está associado a uma organização.", 403);
  }

  return req.auth.organizacaoId;
}

export function escritorioIdDoRequest(req: Request): number {
  if (!req.auth) {
    throw new AppError("Utilizador não autenticado.", 401);
  }

  if (req.auth.tipo !== "ESCRITORIO") {
    throw new AppError("Este token não está associado a um escritório.", 403);
  }

  return req.auth.escritorioId;
}

/** id do Usuario autenticado (organização ou escritório) — presente nos
 * dois tipos de token. */
export function usuarioIdDoRequest(req: Request): number {
  if (!req.auth) {
    throw new AppError("Utilizador não autenticado.", 401);
  }

  return req.auth.usuarioId;
}

export function contextoAuditoriaDoRequest(req: Request): ContextoAuditoria {
  if (!req.auth) {
    throw new AppError("Utilizador não autenticado.", 401);
  }

  const userAgent = req.headers["user-agent"];

  return {
    usuarioId: req.auth.usuarioId,
    ip: req.ip ?? null,
    userAgent: typeof userAgent === "string" ? userAgent : null,
  };
}
