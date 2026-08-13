import { Request, Response } from "express";

import * as terceiroService from "../services/terceiro.service";
import { organizacaoIdDoRequest as organizacaoId } from "../utils/requestContext";

export class TerceiroController {
  public async criar(req: Request, res: Response): Promise<Response> {
    const terceiro = await terceiroService.criarTerceiro(
      organizacaoId(req),
      req.body
    );

    return res.status(201).json({ success: true, data: terceiro });
  }

  public async listar(req: Request, res: Response): Promise<Response> {
    const terceiros = await terceiroService.listarTerceiros(organizacaoId(req));

    return res.status(200).json({ success: true, data: terceiros });
  }

  public async obter(req: Request, res: Response): Promise<Response> {
    const terceiro = await terceiroService.obterTerceiro(
      organizacaoId(req),
      Number(req.params.id)
    );

    return res.status(200).json({ success: true, data: terceiro });
  }

  public async editar(req: Request, res: Response): Promise<Response> {
    const terceiro = await terceiroService.editarTerceiro(
      organizacaoId(req),
      Number(req.params.id),
      req.body
    );

    return res.status(200).json({ success: true, data: terceiro });
  }
}

export default new TerceiroController();
