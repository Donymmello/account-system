import { Request, Response } from "express";

import * as usuarioService from "../services/usuario.service";
import {
  organizacaoIdDoRequest as organizacaoId,
  usuarioIdDoRequest,
} from "../utils/requestContext";

function sanitizar(usuario: {
  id: number;
  nome: string;
  email: string;
  ativo: boolean;
  perfilId: number | null;
}) {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    ativo: usuario.ativo,
    perfilId: usuario.perfilId,
  };
}

export class UsuarioController {
  public async convidar(req: Request, res: Response): Promise<Response> {
    const usuario = await usuarioService.convidarUsuario(
      organizacaoId(req),
      req.body
    );

    return res.status(201).json({ success: true, data: sanitizar(usuario) });
  }

  public async listar(req: Request, res: Response): Promise<Response> {
    const usuarios = await usuarioService.listarUsuarios(organizacaoId(req));

    return res.status(200).json({ success: true, data: usuarios.map(sanitizar) });
  }

  public async obter(req: Request, res: Response): Promise<Response> {
    const usuario = await usuarioService.obterUsuarioDaOrganizacao(
      organizacaoId(req),
      Number(req.params.id)
    );

    return res.status(200).json({ success: true, data: sanitizar(usuario) });
  }

  public async editar(req: Request, res: Response): Promise<Response> {
    const usuario = await usuarioService.editarUsuario(
      organizacaoId(req),
      Number(req.params.id),
      req.body,
      usuarioIdDoRequest(req)
    );

    return res.status(200).json({ success: true, data: sanitizar(usuario) });
  }

  public async desativar(req: Request, res: Response): Promise<Response> {
    const usuario = await usuarioService.editarUsuario(
      organizacaoId(req),
      Number(req.params.id),
      { ativo: false },
      usuarioIdDoRequest(req)
    );

    return res.status(200).json({ success: true, data: sanitizar(usuario) });
  }

  public async reativar(req: Request, res: Response): Promise<Response> {
    const usuario = await usuarioService.editarUsuario(
      organizacaoId(req),
      Number(req.params.id),
      { ativo: true },
      usuarioIdDoRequest(req)
    );

    return res.status(200).json({ success: true, data: sanitizar(usuario) });
  }
}

export default new UsuarioController();
