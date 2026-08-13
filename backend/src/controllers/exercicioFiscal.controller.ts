import { Request, Response } from "express";

import * as exercicioFiscalService from "../services/exercicioFiscal.service";
import { organizacaoIdDoRequest as organizacaoId } from "../utils/requestContext";

export class ExercicioFiscalController {
  public async criar(req: Request, res: Response): Promise<Response> {
    const exercicio = await exercicioFiscalService.criarExercicioFiscal(
      organizacaoId(req),
      req.body
    );

    return res.status(201).json({ success: true, data: exercicio });
  }

  public async listar(req: Request, res: Response): Promise<Response> {
    const exercicios = await exercicioFiscalService.listarExerciciosFiscais(
      organizacaoId(req)
    );

    return res.status(200).json({ success: true, data: exercicios });
  }

  public async obter(req: Request, res: Response): Promise<Response> {
    const exercicio = await exercicioFiscalService.obterExercicioFiscal(
      organizacaoId(req),
      Number(req.params.id)
    );

    return res.status(200).json({ success: true, data: exercicio });
  }

  public async fechar(req: Request, res: Response): Promise<Response> {
    const exercicio = await exercicioFiscalService.fecharExercicioFiscal(
      organizacaoId(req),
      Number(req.params.id)
    );

    return res.status(200).json({ success: true, data: exercicio });
  }

  public async reabrir(req: Request, res: Response): Promise<Response> {
    const exercicio = await exercicioFiscalService.reabrirExercicioFiscal(
      organizacaoId(req),
      Number(req.params.id)
    );

    return res.status(200).json({ success: true, data: exercicio });
  }
}

export default new ExercicioFiscalController();
