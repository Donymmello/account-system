import { Request, Response } from "express";

import * as escritorioService from "../services/escritorio.service";
import { AppError } from "../utils/AppError";
import { escritorioIdDoRequest as escritorioId } from "../utils/requestContext";

export class EscritorioController {
  public async signup(req: Request, res: Response): Promise<Response> {
    const resultado = await escritorioService.signupEscritorio(req.body);

    return res.status(201).json({ success: true, data: resultado });
  }

  public async criarCliente(req: Request, res: Response): Promise<Response> {
    const organizacao = await escritorioService.criarClienteGerido(
      escritorioId(req),
      req.body
    );

    return res.status(201).json({ success: true, data: organizacao });
  }

  public async listarClientes(req: Request, res: Response): Promise<Response> {
    const clientes = await escritorioService.listarClientesGeridos(
      escritorioId(req)
    );

    return res.status(200).json({ success: true, data: clientes });
  }

  public async entrar(req: Request, res: Response): Promise<Response> {
    if (!req.auth) {
      throw new AppError("Utilizador não autenticado.", 401);
    }

    const resultado = await escritorioService.entrarNoCliente(
      escritorioId(req),
      req.auth.usuarioId,
      Number(req.params.id)
    );

    return res.status(200).json({ success: true, data: resultado });
  }
}

export default new EscritorioController();
