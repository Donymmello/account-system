import { Transaction } from "sequelize";

import { CATALOGO_PERMISSOES, NomePermissao } from "./permissoes.seed";

export const PAPEIS_INICIAIS = [
  "ADMIN",
  "CONTABILISTA",
  "AUDITOR",
  "OPERADOR",
] as const;

export type NomePapel = (typeof PAPEIS_INICIAIS)[number];

/**
 * Mapeamento inicial papel -> permissões (secção 9). ADMIN recebe o
 * catálogo completo; os restantes recebem um subconjunto razoável que
 * poderá ser ajustado depois pela organização via GERIR_PERMISSOES.
 */
const PERMISSOES_POR_PAPEL: Record<NomePapel, readonly NomePermissao[]> = {
  ADMIN: CATALOGO_PERMISSOES,

  CONTABILISTA: [
    "CRIAR_LANCAMENTO",
    "EDITAR_LANCAMENTO",
    "PUBLICAR_LANCAMENTO",
    "ANULAR_LANCAMENTO",
    "VER_LANCAMENTO",
    "CRIAR_CONTA_CONTABIL",
    "EDITAR_CONTA_CONTABIL",
    "CRIAR_TERCEIRO",
    "EDITAR_TERCEIRO",
    "CRIAR_CONTA_BANCARIA",
    "EDITAR_CONTA_BANCARIA",
    "IMPORTAR_EXTRATO",
    "CONCILIAR_MOVIMENTO",
    "FECHAR_PERIODO",
    "REABRIR_PERIODO",
    "FECHAR_EXERCICIO",
    "REABRIR_EXERCICIO",
    "VER_RELATORIOS",
  ],

  AUDITOR: ["VER_LANCAMENTO", "VER_RELATORIOS", "VER_AUDITORIA"],

  OPERADOR: ["CRIAR_LANCAMENTO", "VER_LANCAMENTO", "VER_RELATORIOS", "CRIAR_TERCEIRO"],
};

/**
 * Cria os perfis (papéis) iniciais para uma organização recém-criada e
 * associa as respetivas permissões. Assume que o catálogo global de
 * permissões já foi seedado (ver permissoes.seed.ts).
 *
 * Retorna o perfil ADMIN criado, para associação ao primeiro utilizador.
 */
export async function seedPerfisPadraoParaOrganizacao(
  organizacaoId: number,
  transaction: Transaction
) {
  const { Perfil, PerfilPermissao, Permissao } = await import("../models");

  const permissoes = await Permissao.findAll({ transaction });

  const permissaoIdPorNome = new Map(
    permissoes.map((permissao) => [permissao.nome, permissao.id])
  );

  let perfilAdmin: InstanceType<typeof Perfil> | null = null;

  for (const papel of PAPEIS_INICIAIS) {
    const perfil = await Perfil.create(
      {
        nome: papel,
        descricao: null,
        organizacaoId,
      },
      { transaction }
    );

    const permissoesDoPapel = PERMISSOES_POR_PAPEL[papel]
      .map((nome) => permissaoIdPorNome.get(nome))
      .filter((id): id is number => id !== undefined);

    if (permissoesDoPapel.length > 0) {
      await PerfilPermissao.bulkCreate(
        permissoesDoPapel.map((permissaoId) => ({
          perfilId: perfil.id,
          permissaoId,
        })),
        { transaction }
      );
    }

    if (papel === "ADMIN") {
      perfilAdmin = perfil;
    }
  }

  if (!perfilAdmin) {
    throw new Error("Falha ao criar o perfil ADMIN para a organização.");
  }

  return perfilAdmin;
}
