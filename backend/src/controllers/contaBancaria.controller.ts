import { Request, Response } from "express";

import * as contaBancariaService from "../services/contaBancaria.service";
import * as extratoService from "../services/extrato.service";
import { AppError } from "../utils/AppError";
import { organizacaoIdDoRequest as organizacaoId } from "../utils/requestContext";

export class ContaBancariaController {
  public async criar(req: Request, res: Response): Promise<Response> {
    const conta = await contaBancariaService.criarContaBancaria(
      organizacaoId(req),
      req.body
    );

    return res.status(201).json({ success: true, data: conta });
  }

  public async listar(req: Request, res: Response): Promise<Response> {
    const contas = await contaBancariaService.listarContasBancarias(
      organizacaoId(req)
    );

    return res.status(200).json({ success: true, data: contas });
  }

  public async obter(req: Request, res: Response): Promise<Response> {
    const conta = await contaBancariaService.obterContaBancaria(
      organizacaoId(req),
      Number(req.params.id)
    );

    return res.status(200).json({ success: true, data: conta });
  }

  public async editar(req: Request, res: Response): Promise<Response> {
    const conta = await contaBancariaService.editarContaBancaria(
      organizacaoId(req),
      Number(req.params.id),
      req.body
    );

    return res.status(200).json({ success: true, data: conta });
  }

  public async importarExtrato(req: Request, res: Response): Promise<Response> {
    if (!req.file) {
      throw new AppError("Ficheiro de extrato em falta (campo \"arquivo\").", 422);
    }

    const resultado = await extratoService.importarExtrato(
      organizacaoId(req),
      Number(req.params.id),
      req.file.buffer
    );

    return res.status(201).json({ success: true, data: resultado });
  }
}

export default new ContaBancariaController();
