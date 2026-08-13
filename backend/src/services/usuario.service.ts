import bcrypt from "bcryptjs";
import { Transaction } from "sequelize";

import { Usuario } from "../models";
import { AppError } from "../utils/AppError";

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
