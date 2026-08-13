import { Request, Response } from "express";

import * as relatorioService from "../services/relatorio.service";
import { organizacaoIdDoRequest as organizacaoId } from "../utils/requestContext";

export class RelatorioController {
  public async diario(req: Request, res: Response): Promise<Response> {
    const pagina = req.query.pagina ? Number(req.query.pagina) : undefined;
    const tamanhoPagina = req.query.tamanhoPagina
      ? Number(req.query.tamanhoPagina)
      : undefined;

    const resultado = await relatorioService.relatorioDiario(
      organizacaoId(req),
      {
        dataInicio: req.query.dataInicio as string | undefined,
        dataFim: req.query.dataFim as string | undefined,
      },
      pagina,
      tamanhoPagina
    );

    return res.status(200).json({ success: true, data: resultado });
  }

  public async razao(req: Request, res: Response): Promise<Response> {
    const resultado = await relatorioService.relatorioRazao(
      organizacaoId(req),
      Number(req.query.contaContabilId),
      {
        dataInicio: req.query.dataInicio as string | undefined,
        dataFim: req.query.dataFim as string | undefined,
      }
    );

    return res.status(200).json({ success: true, data: resultado });
  }

  public async balancete(req: Request, res: Response): Promise<Response> {
    const resultado = await relatorioService.relatorioBalancete(organizacaoId(req), {
      dataInicio: req.query.dataInicio as string | undefined,
      dataFim: req.query.dataFim as string | undefined,
    });

    return res.status(200).json({ success: true, data: resultado });
  }

  public async balanco(req: Request, res: Response): Promise<Response> {
    const resultado = await relatorioService.relatorioBalanco(
      organizacaoId(req),
      req.query.dataFim as string | undefined
    );

    return res.status(200).json({ success: true, data: resultado });
  }

  public async dre(req: Request, res: Response): Promise<Response> {
    const resultado = await relatorioService.relatorioDre(
      organizacaoId(req),
      req.query.dataInicio as string,
      req.query.dataFim as string
    );

    return res.status(200).json({ success: true, data: resultado });
  }
}

export default new RelatorioController();
