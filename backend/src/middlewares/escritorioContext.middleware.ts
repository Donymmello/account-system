import { NextFunction, Request, Response } from "express";

import { Escritorio } from "../models";
import { AppError } from "../utils/AppError";

/**
 * Análogo ao tenantMiddleware, mas para tokens de pessoal de escritório
 * (sem organizacaoId). Deve correr sempre depois de authMiddleware.
 */
export async function escritorioContextMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!req.auth) {
    throw new AppError("Utilizador não autenticado.", 401);
  }

  if (req.auth.tipo !== "ESCRITORIO") {
    throw new AppError("Este token não está associado a um escritório.", 403);
  }

  const escritorio = await Escritorio.findByPk(req.auth.escritorioId);

  if (!escritorio || !escritorio.ativo) {
    throw new AppError("Escritório inativo ou não encontrado.", 403);
  }

  req.escritorio = escritorio;

  next();
}
