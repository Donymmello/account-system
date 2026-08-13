import { Request, Response } from "express";

import * as perfilService from "../services/perfil.service";
import { organizacaoIdDoRequest as organizacaoId } from "../utils/requestContext";

export class PerfilController {
  public async criar(req: Request, res: Response): Promise<Response> {
    const perfil = await perfilService.criarPerfil(organizacaoId(req), req.body);

    return res.status(201).json({ success: true, data: perfil });
  }

  public async listar(req: Request, res: Response): Promise<Response> {
    const perfis = await perfilService.listarPerfis(organizacaoId(req));

    return res.status(200).json({ success: true, data: perfis });
  }

  public async obter(req: Request, res: Response): Promise<Response> {
    const perfil = await perfilService.obterPerfil(
      organizacaoId(req),
      Number(req.params.id)
    );

    return res.status(200).json({ success: true, data: perfil });
  }

  public async editar(req: Request, res: Response): Promise<Response> {
    const perfil = await perfilService.editarPerfil(
      organizacaoId(req),
      Number(req.params.id),
      req.body
    );

    return res.status(200).json({ success: true, data: perfil });
  }

  public async definirPermissoes(req: Request, res: Response): Promise<Response> {
    const perfil = await perfilService.definirPermissoesPerfil(
      organizacaoId(req),
      Number(req.params.id),
      req.body.permissaoIds
    );

    return res.status(200).json({ success: true, data: perfil });
  }

  public async permissoesDisponiveis(req: Request, res: Response): Promise<Response> {
    const permissoes = await perfilService.listarCatalogoPermissoes();

    return res.status(200).json({ success: true, data: permissoes });
  }
}

export default new PerfilController();
