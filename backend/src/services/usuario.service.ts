import bcrypt from "bcryptjs";
import { Transaction } from "sequelize";

import { Perfil, Usuario } from "../models";
import { AppError } from "../utils/AppError";
import {
  ConvidarUsuarioInput,
  EditarUsuarioInput,
} from "../validations/usuario.validation";

const SALT_ROUNDS = 12;

interface CriarUsuarioInput {
  nome: string;
  email: string;
  senha: string;
  perfilId: number;
  organizacaoId: number;
}

export async function criarUsuario(
  input: CriarUsuarioInput,
  transaction: Transaction
): Promise<Usuario> {
  const existente = await Usuario.findOne({
    where: { email: input.email },
    transaction,
  });

  if (existente) {
    throw new AppError("E-mail já cadastrado.", 409);
  }

  const senhaHash = await bcrypt.hash(input.senha, SALT_ROUNDS);

  return Usuario.create(
    {
      nome: input.nome,
      email: input.email,
      senhaHash,
      perfilId: input.perfilId,
      organizacaoId: input.organizacaoId,
    },
    { transaction }
  );
}

interface CriarUsuarioEscritorioInput {
  nome: string;
  email: string;
  senha: string;
  escritorioId: number;
}

/**
 * Pessoal de um escritório de contabilidade: sem organizacaoId/perfilId
 * próprios — o nível de acesso a cada empresa-cliente é resolvido no
 * momento de "entrar" (ver escritorio.service.ts), não guardado aqui.
 */
export async function criarUsuarioEscritorio(
  input: CriarUsuarioEscritorioInput,
  transaction: Transaction
): Promise<Usuario> {
  const existente = await Usuario.findOne({
    where: { email: input.email },
    transaction,
  });

  if (existente) {
    throw new AppError("E-mail já cadastrado.", 409);
  }

  const senhaHash = await bcrypt.hash(input.senha, SALT_ROUNDS);

  return Usuario.create(
    {
      nome: input.nome,
      email: input.email,
      senhaHash,
      escritorioId: input.escritorioId,
    },
    { transaction }
  );
}

async function validarPerfilDaOrganizacao(
  perfilId: number,
  organizacaoId: number
): Promise<void> {
  const perfil = await Perfil.findOne({ where: { id: perfilId, organizacaoId } });

  if (!perfil) {
    throw new AppError("Perfil não encontrado nesta organização.", 404);
  }
}

/**
 * Cria um utilizador numa organização já existente (fora do fluxo de
 * signup). ponytail: sem convite por e-mail/token — quem gere define a
 * senha inicial diretamente e comunica-a por fora; construir um fluxo de
 * convite assíncrono só se isso vier a ser mesmo necessário.
 */
export async function convidarUsuario(
  organizacaoId: number,
  input: ConvidarUsuarioInput
): Promise<Usuario> {
  await validarPerfilDaOrganizacao(input.perfilId, organizacaoId);

  const existente = await Usuario.findOne({ where: { email: input.email } });

  if (existente) {
    throw new AppError("E-mail já cadastrado.", 409);
  }

  const senhaHash = await bcrypt.hash(input.senha, SALT_ROUNDS);

  return Usuario.create({
    nome: input.nome,
    email: input.email,
    senhaHash,
    perfilId: input.perfilId,
    organizacaoId,
  });
}

export async function listarUsuarios(organizacaoId: number): Promise<Usuario[]> {
  return Usuario.findAll({
    where: { organizacaoId },
    order: [["nome", "ASC"]],
  });
}

export async function obterUsuarioDaOrganizacao(
  organizacaoId: number,
  id: number
): Promise<Usuario> {
  const usuario = await Usuario.findOne({ where: { id, organizacaoId } });

  if (!usuario) {
    throw new AppError("Utilizador não encontrado.", 404);
  }

  return usuario;
}

/**
 * `usuarioAutenticadoId` existe só para bloquear a auto-desativação — um
 * utilizador não pode remover o seu próprio acesso por esta via (evita
 * lockout acidental numa organização sem mais nenhum ADMIN ativo).
 */
export async function editarUsuario(
  organizacaoId: number,
  id: number,
  input: EditarUsuarioInput,
  usuarioAutenticadoId: number
): Promise<Usuario> {
  const usuario = await obterUsuarioDaOrganizacao(organizacaoId, id);

  if (input.ativo === false && id === usuarioAutenticadoId) {
    throw new AppError("Não pode desativar o seu próprio utilizador.", 422);
  }

  if (input.perfilId !== undefined) {
    await validarPerfilDaOrganizacao(input.perfilId, organizacaoId);
  }

  usuario.set({
    nome: input.nome ?? usuario.nome,
    perfilId: input.perfilId ?? usuario.perfilId,
    ativo: input.ativo ?? usuario.ativo,
  });

  await usuario.save();

  return usuario;
}
