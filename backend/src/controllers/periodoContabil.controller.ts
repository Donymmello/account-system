import { Request, Response } from "express";

import * as periodoContabilService from "../services/periodoContabil.service";
import { organizacaoIdDoRequest as organizacaoId } from "../utils/requestContext";

export class PeriodoContabilController {
  public async fechar(req: Request, res: Response): Promise<Response> {
    const periodo = await periodoContabilService.fecharPeriodoContabil(
      organizacaoId(req),
      Number(req.params.id)
    );

    return res.status(200).json({ success: true, data: periodo });
  }

  public async reabrir(req: Request, res: Response): Promise<Response> {
    const periodo = await periodoContabilService.reabrirPeriodoContabil(
      organizacaoId(req),
      Number(req.params.id)
    );

    return res.status(200).json({ success: true, data: periodo });
  }
}

export default new PeriodoContabilController();
