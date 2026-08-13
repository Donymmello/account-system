import { NextFunction, Request, Response } from "express";

import { AppError } from "../utils/AppError";
import { verifyToken } from "../utils/jwt";

/**
 * Verifica o JWT e identifica o utilizador autenticado.
 * Popula req.auth a partir do token assinado — nunca a partir de dados
 * enviados livremente pelo cliente. Pode ser um token de organização
 * (organizacaoId + perfilId) ou de escritório (só escritorioId).
 */
export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    throw new AppError("Token não fornecido.", 401);
  }

  const [scheme, token] = authHeader.split(" ");

  if (!/^Bearer$/i.test(scheme) || !token) {
    throw new AppError("Token mal formatado.", 401);
  }

  const payload = verifyToken(token);

  if (payload.tipo === "ORGANIZACAO") {
    req.auth = {
      tipo: "ORGANIZACAO",
      usuarioId: payload.sub,
      organizacaoId: payload.organizacaoId,
      perfilId: payload.perfilId,
    };
  } else {
    req.auth = {
      tipo: "ESCRITORIO",
      usuarioId: payload.sub,
      escritorioId: payload.escritorioId,
    };
  }

  next();
}
