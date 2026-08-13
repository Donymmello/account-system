import { Request, Response } from "express";

import * as logAuditoriaService from "../services/logAuditoria.service";
import { organizacaoIdDoRequest as organizacaoId } from "../utils/requestContext";

export class AuditoriaController {
  public async listar(req: Request, res: Response): Promise<Response> {
    const pagina = req.query.pagina ? Number(req.query.pagina) : undefined;
    const tamanhoPagina = req.query.tamanhoPagina
      ? Number(req.query.tamanhoPagina)
      : undefined;

    const resultado = await logAuditoriaService.listarAuditoria(
      organizacaoId(req),
      {
        entidade: req.query.entidade as string | undefined,
        entidadeId: req.query.entidadeId ? Number(req.query.entidadeId) : undefined,
        usuarioId: req.query.usuarioId ? Number(req.query.usuarioId) : undefined,
        acao: req.query.acao as string | undefined,
        dataInicio: req.query.dataInicio as string | undefined,
        dataFim: req.query.dataFim as string | undefined,
      },
      pagina,
      tamanhoPagina
    );

    return res.status(200).json({ success: true, data: resultado });
  }
}

export default new AuditoriaController();
