import { NextFunction, Request, Response } from "express";

import { Perfil, Permissao } from "../models";
import { AppError } from "../utils/AppError";

/**
 * Restringe o acesso a utilizadores cujo perfil tenha a permissão
 * indicada associada. Deve correr depois de authMiddleware.
 */
export function permissionMiddleware(permissaoNecessaria: string) {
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
      include: [
        {
          model: Permissao,
          as: "permissoes",
          where: { nome: permissaoNecessaria },
          required: false,
        },
      ],
    });

    const permissoes = (perfil?.get("permissoes") as Permissao[]) ?? [];

    if (!perfil || permissoes.length === 0) {
      throw new AppError(
        `Permissão insuficiente: ${permissaoNecessaria}.`,
        403
      );
    }

    next();
  };
}
