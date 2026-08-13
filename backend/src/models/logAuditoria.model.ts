import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from "sequelize";

import sequelize from "../config/db";

import { BaseModel } from "./base.model";

export class LogAuditoria extends BaseModel<
  InferAttributes<LogAuditoria>,
  InferCreationAttributes<LogAuditoria>
> {
  declare usuarioId: number;

  declare organizacaoId: number;

  declare acao: string;

  declare entidade: string;

  declare entidadeId: number;

  declare dadosAntes: CreationOptional<Record<string, unknown> | null>;

  declare dadosDepois: CreationOptional<Record<string, unknown> | null>;

  declare ip: string | null;

  declare userAgent: string | null;
}

LogAuditoria.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    usuarioId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "usuario_id",
    },

    organizacaoId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "organizacao_id",
    },

    acao: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },

    entidade: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },

    entidadeId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "entidade_id",
    },

    dadosAntes: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: null,
      field: "dados_antes",
    },

    dadosDepois: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: null,
      field: "dados_depois",
    },

    ip: {
      type: DataTypes.STRING(45),
      allowNull: true,
    },

    userAgent: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: "user_agent",
    },
  },
  {
    sequelize,

    // Mantém createdAt/updatedAt herdados do BaseModel por consistência com
    // os restantes models; updatedAt não tem significado de negócio aqui
    // (o registo é sempre append-only) mas não vale a pena um BaseModel
    // à parte só para este caso.
    tableName: "logs_auditoria",
  }
);
