import { NextFunction, Request, Response } from "express";

import { Perfil } from "../models";
import { AppError } from "../utils/AppError";

/**
 * Restringe o acesso a utilizadores cujo perfil (papel) tenha um dos
 * nomes indicados. Deve correr depois de authMiddleware.
 */
export function roleMiddleware(...papeisPermitidos: string[]) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    if (!req.auth) {
      throw new AppError("Utilizador não autenticado.", 401);
    }

    if (req.auth.tipo !== "ORGANIZACAO") {
      throw new AppError("Este token não está associado a uma organização.", 403);
    }

    const perfil = await Perfil.findOne({
      where: {
        id: req.auth.perfilId,
        organizacaoId: req.auth.organizacaoId,
      },
    });

    if (!perfil || !papeisPermitidos.includes(perfil.nome)) {
      throw new AppError("Acesso negado para este perfil.", 403);
    }

    next();
  };
}
