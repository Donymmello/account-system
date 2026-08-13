import { Transaction } from "sequelize";

import sequelize from "../config/db";
import { Escritorio, Organizacao, Perfil } from "../models";
import { NomePapel, seedPerfisPadraoParaOrganizacao } from "../seeders/perfisPadrao.seed";
import { AppError } from "../utils/AppError";
import { signToken } from "../utils/jwt";
import { criarOrganizacao } from "./organizacao.service";
import { criarUsuarioEscritorio } from "./usuario.service";

interface SignupEscritorioInput {
  escritorio: { nome: string; identificador: string };
  usuario: { nome: string; email: string; senha: string };
}

async function criarEscritorio(
  input: SignupEscritorioInput["escritorio"],
  transaction: Transaction
): Promise<Escritorio> {
  const existente = await Escritorio.findOne({
    where: { identificador: input.identificador },
    transaction,
  });

  if (existente) {
    throw new AppError("Identificador de escritório já está em uso.", 409);
  }

  return Escritorio.create(
    { nome: input.nome, identificador: input.identificador },
    { transaction }
  );
}

export async function signupEscritorio(input: SignupEscritorioInput) {
  const resultado = await sequelize.transaction(async (transaction) => {
    const escritorio = await criarEscritorio(input.escritorio, transaction);

    const usuario = await criarUsuarioEscritorio(
      {
        nome: input.usuario.nome,
        email: input.usuario.email,
        senha: input.usuario.senha,
        escritorioId: escritorio.id,
      },
      transaction
    );

    return { escritorio, usuario };
  });

  return {
    token: signToken({ tipo: "ESCRITORIO", sub: resultado.usuario.id, escritorioId: resultado.escritorio.id }),
    escritorio: {
      id: resultado.escritorio.id,
      nome: resultado.escritorio.nome,
      identificador: resultado.escritorio.identificador,
    },
    usuario: {
      id: resultado.usuario.id,
      nome: resultado.usuario.nome,
      email: resultado.usuario.email,
    },
  };
}

interface CriarClienteGeridoInput {
  nome: string;
  identificador: string;
}

/**
 * Cria uma empresa-cliente gerida pelo escritório. Ao contrário do signup
 * self-service, não cria nenhum Usuario dentro da organização — o acesso
 * é sempre via entrarNoCliente, abaixo.
 */
export async function criarClienteGerido(
  escritorioId: number,
  input: CriarClienteGeridoInput
): Promise<Organizacao> {
  return sequelize.transaction(async (transaction) => {
    const organizacao = await criarOrganizacao(
      { nome: input.nome, identificador: input.identificador, escritorioId },
      transaction
    );

    await seedPerfisPadraoParaOrganizacao(organizacao.id, transaction);

    return organizacao;
  });
}

export async function listarClientesGeridos(
  escritorioId: number
): Promise<Organizacao[]> {
  return Organizacao.findAll({
    where: { escritorioId },
    order: [["nome", "ASC"]],
  });
}

// Tipado a partir do catálogo canónico de papéis (perfisPadrao.seed.ts) em
// vez de uma string solta — se esse seeder alguma vez renomear o papel,
// isto deixa de compilar em vez de falhar silenciosamente em runtime.
const PAPEL_PADRAO_ESCRITORIO: NomePapel = "CONTABILISTA";

/**
 * ponytail: nível de acesso fixo (equivalente ao perfil CONTABILISTA já
 * seedado em cada organização) para todo o pessoal do escritório — sem
 * granularidade por membro. Adicionar perfis configuráveis por cliente
 * se um escritório precisar de restringir alguns membros.
 */
export async function entrarNoCliente(
  escritorioId: number,
  usuarioId: number,
  organizacaoId: number
) {
  const organizacao = await Organizacao.findOne({
    where: { id: organizacaoId, escritorioId },
  });

  if (!organizacao) {
    throw new AppError("Esta empresa não é gerida pelo seu escritório.", 404);
  }

  if (!organizacao.ativo) {
    throw new AppError("Organização inativa.", 403);
  }

  const perfil = await Perfil.findOne({
    where: { organizacaoId, nome: PAPEL_PADRAO_ESCRITORIO },
  });

  if (!perfil) {
    throw new AppError(
      "Esta empresa não tem um perfil CONTABILISTA configurado — contacte o suporte.",
      500
    );
  }

  const token = signToken({
    tipo: "ORGANIZACAO",
    sub: usuarioId,
    organizacaoId: organizacao.id,
    perfilId: perfil.id,
  });

  return {
    token,
    organizacao: {
      id: organizacao.id,
      nome: organizacao.nome,
      identificador: organizacao.identificador,
    },
  };
}
