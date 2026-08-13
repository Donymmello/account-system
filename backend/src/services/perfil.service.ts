import sequelize from "../config/db";
import { Perfil, PerfilPermissao, Permissao } from "../models";
import { PAPEIS_INICIAIS } from "../seeders/perfisPadrao.seed";
import { AppError } from "../utils/AppError";
import {
  CriarPerfilInput,
  EditarPerfilInput,
} from "../validations/perfil.validation";

const INCLUDE_PERMISSOES = [{ model: Permissao, as: "permissoes" }];

export async function criarPerfil(
  organizacaoId: number,
  input: CriarPerfilInput
): Promise<Perfil> {
  const existente = await Perfil.findOne({
    where: { organizacaoId, nome: input.nome },
  });

  if (existente) {
    throw new AppError("Já existe um perfil com este nome.", 409);
  }

  return Perfil.create({
    organizacaoId,
    nome: input.nome,
    descricao: input.descricao ?? null,
  });
}

export async function listarPerfis(organizacaoId: number): Promise<Perfil[]> {
  return Perfil.findAll({
    where: { organizacaoId },
    include: INCLUDE_PERMISSOES,
    order: [["nome", "ASC"]],
  });
}

export async function obterPerfil(
  organizacaoId: number,
  id: number
): Promise<Perfil> {
  const perfil = await Perfil.findOne({
    where: { id, organizacaoId },
    include: INCLUDE_PERMISSOES,
  });

  if (!perfil) {
    throw new AppError("Perfil não encontrado.", 404);
  }

  return perfil;
}

/**
 * Os 4 papéis seedados no signup (ADMIN/CONTABILISTA/AUDITOR/OPERADOR) têm
 * o nome usado como chave de resolução noutros pontos do sistema — hoje só
 * `entrarNoCliente` (escritorio.service.ts), que procura o perfil
 * "CONTABILISTA" pelo nome. Bloquear a renomeação evita quebrar isso
 * silenciosamente; descrição continua livremente editável.
 */
function bloquearRenomeacaoDePapelPadrao(
  perfil: Perfil,
  novoNome: string | undefined
): void {
  if (novoNome === undefined || novoNome === perfil.nome) {
    return;
  }

  if ((PAPEIS_INICIAIS as readonly string[]).includes(perfil.nome)) {
    throw new AppError(
      `O perfil "${perfil.nome}" é um papel padrão e não pode ser renomeado.`,
      422
    );
  }
}

export async function editarPerfil(
  organizacaoId: number,
  id: number,
  input: EditarPerfilInput
): Promise<Perfil> {
  const perfil = await obterPerfil(organizacaoId, id);

  bloquearRenomeacaoDePapelPadrao(perfil, input.nome);

  if (input.nome !== undefined && input.nome !== perfil.nome) {
    const existente = await Perfil.findOne({
      where: { organizacaoId, nome: input.nome },
    });

    if (existente) {
      throw new AppError("Já existe um perfil com este nome.", 409);
    }
  }

  perfil.set({
    nome: input.nome ?? perfil.nome,
    descricao: input.descricao !== undefined ? input.descricao : perfil.descricao,
  });

  await perfil.save();

  return obterPerfil(organizacaoId, id);
}

/**
 * O perfil ADMIN mantém sempre o catálogo completo de permissões — editar
 * o seu conjunto por aqui está bloqueado para evitar que uma organização
 * se tranque fora da própria gestão (sem ninguém com GERIR_USUARIOS, por
 * exemplo).
 */
export async function definirPermissoesPerfil(
  organizacaoId: number,
  perfilId: number,
  permissaoIds: number[]
): Promise<Perfil> {
  const perfil = await obterPerfil(organizacaoId, perfilId);

  if (perfil.nome === "ADMIN") {
    throw new AppError(
      "O perfil ADMIN mantém sempre o catálogo completo de permissões.",
      422
    );
  }

  const idsUnicos = [...new Set(permissaoIds)];

  const permissoes = await Permissao.findAll({
    where: { id: idsUnicos },
  });

  if (permissoes.length !== idsUnicos.length) {
    throw new AppError("Uma ou mais permissões indicadas não existem.", 422);
  }

  await sequelize.transaction(async (transaction) => {
    await PerfilPermissao.destroy({ where: { perfilId }, transaction });

    if (idsUnicos.length > 0) {
      await PerfilPermissao.bulkCreate(
        idsUnicos.map((permissaoId) => ({ perfilId, permissaoId })),
        { transaction }
      );
    }
  });

  return obterPerfil(organizacaoId, perfilId);
}

export async function listarCatalogoPermissoes(): Promise<Permissao[]> {
  return Permissao.findAll({ order: [["nome", "ASC"]] });
}
