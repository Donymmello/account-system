import { ContaBancaria } from "./contaBancaria.model";
import { ContaContabil } from "./contaContabil.model";
import { Escritorio } from "./escritorio.model";
import { ExercicioFiscal } from "./exercicioFiscal.model";
import { LancamentoContabil } from "./lancamentoContabil.model";
import { LinhaLancamento } from "./linhaLancamento.model";
import { LogAuditoria } from "./logAuditoria.model";
import { MovimentoBancario } from "./movimentoBancario.model";
import { Organizacao } from "./organizacao.model";
import { PeriodoContabil } from "./periodoContabil.model";
import { Perfil } from "./perfil.model";
import { Permissao } from "./permissao.model";
import { PerfilPermissao } from "./perfilPermissao.model";
import { Terceiro } from "./terceiro.model";
import { Usuario } from "./usuario.model";

// Organizacao (tenant)
Organizacao.hasMany(Usuario, {
  foreignKey: "organizacao_id",

  as: "usuarios",
});

Usuario.belongsTo(Organizacao, {
  foreignKey: "organizacao_id",

  as: "organizacao",
});

Organizacao.hasMany(Perfil, {
  foreignKey: "organizacao_id",

  as: "perfis",
});

Perfil.belongsTo(Organizacao, {
  foreignKey: "organizacao_id",

  as: "organizacao",
});

// Escritorio de contabilidade (gere várias empresas-cliente)
Escritorio.hasMany(Organizacao, {
  foreignKey: "escritorio_id",

  as: "clientes",
});

Organizacao.belongsTo(Escritorio, {
  foreignKey: "escritorio_id",

  as: "escritorio",
});

Escritorio.hasMany(Usuario, {
  foreignKey: "escritorio_id",

  as: "membros",
});

Usuario.belongsTo(Escritorio, {
  foreignKey: "escritorio_id",

  as: "escritorio",
});

// RBAC
Perfil.belongsToMany(Permissao, {
  through: PerfilPermissao,

  foreignKey: "perfil_id",

  otherKey: "permissao_id",

  as: "permissoes",
});

Permissao.belongsToMany(Perfil, {
  through: PerfilPermissao,

  foreignKey: "permissao_id",

  otherKey: "perfil_id",

  as: "perfis",
});

Perfil.hasMany(Usuario, {
  foreignKey: "perfil_id",

  as: "usuarios",
});

Usuario.belongsTo(Perfil, {
  foreignKey: "perfil_id",

  as: "perfil",
});

// Núcleo contabilístico
Organizacao.hasMany(ContaContabil, {
  foreignKey: "organizacao_id",

  as: "contasContabeis",
});

ContaContabil.belongsTo(Organizacao, {
  foreignKey: "organizacao_id",

  as: "organizacao",
});

ContaContabil.hasMany(ContaContabil, {
  foreignKey: "conta_pai_id",

  as: "contasFilhas",
});

ContaContabil.belongsTo(ContaContabil, {
  foreignKey: "conta_pai_id",

  as: "contaPai",
});

Organizacao.hasMany(ExercicioFiscal, {
  foreignKey: "organizacao_id",

  as: "exerciciosFiscais",
});

ExercicioFiscal.belongsTo(Organizacao, {
  foreignKey: "organizacao_id",

  as: "organizacao",
});

ExercicioFiscal.hasMany(PeriodoContabil, {
  foreignKey: "exercicio_fiscal_id",

  as: "periodos",
});

PeriodoContabil.belongsTo(ExercicioFiscal, {
  foreignKey: "exercicio_fiscal_id",

  as: "exercicioFiscal",
});

Organizacao.hasMany(LogAuditoria, {
  foreignKey: "organizacao_id",

  as: "logsAuditoria",
});

LogAuditoria.belongsTo(Organizacao, {
  foreignKey: "organizacao_id",

  as: "organizacao",
});

Usuario.hasMany(LogAuditoria, {
  foreignKey: "usuario_id",

  as: "logsAuditoria",
});

LogAuditoria.belongsTo(Usuario, {
  foreignKey: "usuario_id",

  as: "usuario",
});

PeriodoContabil.hasMany(LancamentoContabil, {
  foreignKey: "periodo_contabil_id",

  as: "lancamentos",
});

LancamentoContabil.belongsTo(PeriodoContabil, {
  foreignKey: "periodo_contabil_id",

  as: "periodoContabil",
});

LancamentoContabil.hasMany(LinhaLancamento, {
  foreignKey: "lancamento_contabil_id",

  as: "linhas",
});

LinhaLancamento.belongsTo(LancamentoContabil, {
  foreignKey: "lancamento_contabil_id",

  as: "lancamento",
});

ContaContabil.hasMany(LinhaLancamento, {
  foreignKey: "conta_contabil_id",

  as: "linhasLancamento",
});

LinhaLancamento.belongsTo(ContaContabil, {
  foreignKey: "conta_contabil_id",

  as: "contaContabil",
});

Organizacao.hasMany(Terceiro, {
  foreignKey: "organizacao_id",

  as: "terceiros",
});

Terceiro.belongsTo(Organizacao, {
  foreignKey: "organizacao_id",

  as: "organizacao",
});

// Contas bancárias, extrato importado e reconciliação
Organizacao.hasMany(ContaBancaria, {
  foreignKey: "organizacao_id",

  as: "contasBancarias",
});

ContaBancaria.belongsTo(Organizacao, {
  foreignKey: "organizacao_id",

  as: "organizacao",
});

ContaContabil.hasMany(ContaBancaria, {
  foreignKey: "conta_contabil_id",

  as: "contasBancarias",
});

ContaBancaria.belongsTo(ContaContabil, {
  foreignKey: "conta_contabil_id",

  as: "contaContabil",
});

ContaBancaria.hasMany(MovimentoBancario, {
  foreignKey: "conta_bancaria_id",

  as: "movimentos",
});

MovimentoBancario.belongsTo(ContaBancaria, {
  foreignKey: "conta_bancaria_id",

  as: "contaBancaria",
});

Organizacao.hasMany(MovimentoBancario, {
  foreignKey: "organizacao_id",

  as: "movimentosBancarios",
});

MovimentoBancario.belongsTo(Organizacao, {
  foreignKey: "organizacao_id",

  as: "organizacao",
});

Terceiro.hasMany(MovimentoBancario, {
  foreignKey: "terceiro_id",

  as: "movimentosBancarios",
});

MovimentoBancario.belongsTo(Terceiro, {
  foreignKey: "terceiro_id",

  as: "terceiro",
});

LancamentoContabil.hasOne(MovimentoBancario, {
  foreignKey: "lancamento_contabil_id",

  as: "movimentoBancario",
});

MovimentoBancario.belongsTo(LancamentoContabil, {
  foreignKey: "lancamento_contabil_id",

  as: "lancamento",
});

export {
  ContaBancaria,
  ContaContabil,
  Escritorio,
  ExercicioFiscal,
  LancamentoContabil,
  LinhaLancamento,
  LogAuditoria,
  MovimentoBancario,
  Organizacao,
  Perfil,
  PeriodoContabil,
  Permissao,
  PerfilPermissao,
  Terceiro,
  Usuario,
};
