import { Request, Response } from "express";

import * as movimentoService from "../services/movimentoBancario.service";
import { organizacaoIdDoRequest as organizacaoId } from "../utils/requestContext";

export class MovimentoBancarioController {
  public async listar(req: Request, res: Response): Promise<Response> {
    const pagina = req.query.pagina ? Number(req.query.pagina) : undefined;
    const tamanhoPagina = req.query.tamanhoPagina
      ? Number(req.query.tamanhoPagina)
      : undefined;
    const conciliado =
      req.query.conciliado === undefined
        ? undefined
        : req.query.conciliado === "true";

    const resultado = await movimentoService.listarMovimentos(
      organizacaoId(req),
      Number(req.params.id),
      {
        conciliado,
        dataInicio: req.query.dataInicio as string | undefined,
        dataFim: req.query.dataFim as string | undefined,
      },
      pagina,
      tamanhoPagina
    );

    return res.status(200).json({ success: true, data: resultado });
  }

  public async sugestoes(req: Request, res: Response): Promise<Response> {
    const sugestoes = await movimentoService.obterSugestoes(
      organizacaoId(req),
      Number(req.params.id),
      Number(req.params.movimentoId)
    );

    return res.status(200).json({ success: true, data: sugestoes });
  }

  public async conciliar(req: Request, res: Response): Promise<Response> {
    const movimento = await movimentoService.conciliarMovimento(
      organizacaoId(req),
      Number(req.params.id),
      Number(req.params.movimentoId),
      req.body.lancamentoContabilId
    );

    return res.status(200).json({ success: true, data: movimento });
  }

  public async desconciliar(req: Request, res: Response): Promise<Response> {
    const movimento = await movimentoService.desconciliarMovimento(
      organizacaoId(req),
      Number(req.params.id),
      Number(req.params.movimentoId)
    );

    return res.status(200).json({ success: true, data: movimento });
  }

  public async classificar(req: Request, res: Response): Promise<Response> {
    const movimento = await movimentoService.classificarMovimento(
      organizacaoId(req),
      Number(req.params.id),
      Number(req.params.movimentoId),
      req.body.terceiroId ?? null
    );

    return res.status(200).json({ success: true, data: movimento });
  }
}

export default new MovimentoBancarioController();
