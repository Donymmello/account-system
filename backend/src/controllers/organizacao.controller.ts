import { Request, Response } from "express";

import * as organizacaoService from "../services/organizacao.service";
import { organizacaoIdDoRequest as organizacaoId } from "../utils/requestContext";

export class OrganizacaoController {
  public async obter(req: Request, res: Response): Promise<Response> {
    const organizacao = await organizacaoService.obterOrganizacaoAtual(
      organizacaoId(req)
    );

    return res.status(200).json({ success: true, data: organizacao });
  }

  public async editar(req: Request, res: Response): Promise<Response> {
    const organizacao = await organizacaoService.editarOrganizacao(
      organizacaoId(req),
      req.body
    );

    return res.status(200).json({ success: true, data: organizacao });
  }
}

export default new OrganizacaoController();
