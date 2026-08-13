/**
 * Catálogo global de permissões da plataforma (secção 9 do documento de
 * contexto). Permissões são um catálogo partilhado por toda a plataforma;
 * o que varia por organização é a associação Perfil <-> Permissao.
 */
export const CATALOGO_PERMISSOES = [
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
  "GERIR_USUARIOS",
  "GERIR_PERMISSOES",
  "GERIR_ORGANIZACAO",
  "VER_AUDITORIA",
] as const;

export type NomePermissao = (typeof CATALOGO_PERMISSOES)[number];

/**
 * Garante que todas as permissões do catálogo existem na base de dados.
 * Idempotente: pode ser corrido múltiplas vezes.
 */
export async function seedPermissoesGlobais(): Promise<void> {
  const { Permissao } = await import("../models");

  for (const nome of CATALOGO_PERMISSOES) {
    await Permissao.findOrCreate({
      where: { nome },
      defaults: { nome, descricao: null },
    });
  }
}
