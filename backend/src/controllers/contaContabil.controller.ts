import { Request, Response } from "express";

import * as contaContabilService from "../services/contaContabil.service";
import { organizacaoIdDoRequest as organizacaoId } from "../utils/requestContext";

export class ContaContabilController {
  public async criar(req: Request, res: Response): Promise<Response> {
    const conta = await contaContabilService.criarContaContabil(
      organizacaoId(req),
      req.body
    );

    return res.status(201).json({ success: true, data: conta });
  }

  public async listar(req: Request, res: Response): Promise<Response> {
    const contas = await contaContabilService.listarContasContabeis(
      organizacaoId(req)
    );

    return res.status(200).json({ success: true, data: contas });
  }

  public async obter(req: Request, res: Response): Promise<Response> {
    const conta = await contaContabilService.obterContaContabil(
      organizacaoId(req),
      Number(req.params.id)
    );

    return res.status(200).json({ success: true, data: conta });
  }

  public async editar(req: Request, res: Response): Promise<Response> {
    const conta = await contaContabilService.editarContaContabil(
      organizacaoId(req),
      Number(req.params.id),
      req.body
    );

    return res.status(200).json({ success: true, data: conta });
  }
}

export default new ContaContabilController();
