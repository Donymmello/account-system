import bcrypt from "bcryptjs";

import sequelize from "../config/db";
import { Escritorio, Organizacao, Usuario } from "../models";
import { criarOrganizacao } from "./organizacao.service";
import { criarUsuario } from "./usuario.service";
import { seedPerfisPadraoParaOrganizacao } from "../seeders/perfisPadrao.seed";
import { AppError } from "../utils/AppError";
import { signToken } from "../utils/jwt";
import { LoginInput, SignupInput } from "../validations/auth.validation";

function sanitizarUsuario(usuario: Usuario) {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    perfilId: usuario.perfilId,
    organizacaoId: usuario.organizacaoId,
  };
}

/**
 * Signup self-service: cria uma nova Organização, os perfis/permissões
 * padrão de RBAC e o primeiro utilizador (ADMIN) dessa organização.
 * Tudo dentro de uma única transação — se algo falhar, nada é persistido.
 */
export async function signup(input: SignupInput) {
  const resultado = await sequelize.transaction(async (transaction) => {
    const organizacao = await criarOrganizacao(
      input.organizacao,
      transaction
    );

    const perfilAdmin = await seedPerfisPadraoParaOrganizacao(
      organizacao.id,
      transaction
    );

    const usuario = await criarUsuario(
      {
        nome: input.usuario.nome,
        email: input.usuario.email,
        senha: input.usuario.senha,
        perfilId: perfilAdmin.id,
        organizacaoId: organizacao.id,
      },
      transaction
    );

    return { organizacao, usuario, perfilAdmin };
  });

  const token = signToken({
    tipo: "ORGANIZACAO",
    sub: resultado.usuario.id,
    organizacaoId: resultado.organizacao.id,
    // perfilAdmin.id em vez de resultado.usuario.perfilId: o utilizador
    // recém-criado é sempre um utilizador de organização, mas o tipo do
    // campo no model é number|null (para acomodar pessoal de escritório).
    perfilId: resultado.perfilAdmin.id,
  });

  return {
    token,
    organizacao: {
      id: resultado.organizacao.id,
      nome: resultado.organizacao.nome,
      identificador: resultado.organizacao.identificador,
    },
    usuario: sanitizarUsuario(resultado.usuario),
  };
}

export async function login(input: LoginInput) {
  const usuario = await Usuario.scope("withPassword").findOne({
    where: { email: input.email },
  });

  const credenciaisInvalidas = () =>
    new AppError("E-mail ou senha inválidos.", 401);

  if (!usuario || !usuario.ativo) {
    throw credenciaisInvalidas();
  }

  const senhaValida = await bcrypt.compare(input.senha, usuario.senhaHash);

  if (!senhaValida) {
    throw credenciaisInvalidas();
  }

  // Pessoal de escritório: token sem organizacaoId — só ganha acesso a
  // uma empresa-cliente concreta através de POST /escritorios/clientes/:id/entrar.
  if (usuario.escritorioId !== null) {
    const escritorio = await Escritorio.findByPk(usuario.escritorioId);

    if (!escritorio || !escritorio.ativo) {
      throw new AppError("Escritório inativo ou não encontrado.", 403);
    }

    return {
      token: signToken({ tipo: "ESCRITORIO", sub: usuario.id, escritorioId: escritorio.id }),
      usuario: sanitizarUsuario(usuario),
    };
  }

  if (usuario.organizacaoId === null || usuario.perfilId === null) {
    // O validador do model impede este estado; guarda de qualquer forma.
    throw new AppError("Utilizador com vínculo inválido.", 500);
  }

  const organizacao = await Organizacao.findByPk(usuario.organizacaoId);

  if (!organizacao || !organizacao.ativo) {
    throw new AppError("Organização inativa ou não encontrada.", 403);
  }

  const token = signToken({
    tipo: "ORGANIZACAO",
    sub: usuario.id,
    organizacaoId: usuario.organizacaoId,
    perfilId: usuario.perfilId,
  });

  return {
    token,
    usuario: sanitizarUsuario(usuario),
  };
}
