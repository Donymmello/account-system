import { Request, Response } from "express";

import * as lancamentoService from "../services/lancamentoContabil.service";
import {
  contextoAuditoriaDoRequest as contexto,
  organizacaoIdDoRequest as organizacaoId,
} from "../utils/requestContext";

export class LancamentoContabilController {
  public async criar(req: Request, res: Response): Promise<Response> {
    const lancamento = await lancamentoService.criarLancamento(
      organizacaoId(req),
      contexto(req),
      req.body
    );

    return res.status(201).json({ success: true, data: lancamento });
  }

  public async listar(req: Request, res: Response): Promise<Response> {
    const pagina = req.query.pagina ? Number(req.query.pagina) : undefined;
    const tamanhoPagina = req.query.tamanhoPagina
      ? Number(req.query.tamanhoPagina)
      : undefined;

    const resultado = await lancamentoService.listarLancamentos(
      organizacaoId(req),
      pagina,
      tamanhoPagina
    );

    return res.status(200).json({ success: true, data: resultado });
  }

  public async obter(req: Request, res: Response): Promise<Response> {
    const lancamento = await lancamentoService.obterLancamento(
      organizacaoId(req),
      Number(req.params.id)
    );

    return res.status(200).json({ success: true, data: lancamento });
  }

  public async editar(req: Request, res: Response): Promise<Response> {
    const lancamento = await lancamentoService.editarLancamento(
      organizacaoId(req),
      contexto(req),
      Number(req.params.id),
      req.body
    );

    return res.status(200).json({ success: true, data: lancamento });
  }

  public async publicar(req: Request, res: Response): Promise<Response> {
    const lancamento = await lancamentoService.publicarLancamento(
      organizacaoId(req),
      contexto(req),
      Number(req.params.id)
    );

    return res.status(200).json({ success: true, data: lancamento });
  }

  public async anular(req: Request, res: Response): Promise<Response> {
    const lancamento = await lancamentoService.anularLancamento(
      organizacaoId(req),
      contexto(req),
      Number(req.params.id)
    );

    return res.status(200).json({ success: true, data: lancamento });
  }
}

export default new LancamentoContabilController();
