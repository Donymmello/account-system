import { NextFunction, Request, Response } from "express";

import { Organizacao } from "../models";
import { AppError } from "../utils/AppError";

/**
 * Determina e valida a organização (tenant) do utilizador autenticado.
 *
 * Deve correr sempre depois de authMiddleware. A organizacaoId usada é
 * exclusivamente a que veio do JWT verificado (req.auth) — um
 * organizacaoId enviado em body/query/params é sempre ignorado para
 * efeitos de isolamento de dados.
 */
export async function tenantMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!req.auth) {
    throw new AppError("Utilizador não autenticado.", 401);
  }

  if (req.auth.tipo !== "ORGANIZACAO") {
    throw new AppError(
      "Este token não está associado a uma organização. Pessoal de escritório deve usar POST /escritorios/clientes/:id/entrar primeiro.",
      403
    );
  }

  const organizacao = await Organizacao.findByPk(req.auth.organizacaoId);

  if (!organizacao || !organizacao.ativo) {
    throw new AppError("Organização inativa ou não encontrada.", 403);
  }

  req.organizacao = organizacao;

  next();
}
