import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from "sequelize";

import sequelize from "../config/db";

import { BaseModel } from "./base.model";

export const STATUS_LANCAMENTO = ["RASCUNHO", "PUBLICADO", "ANULADO"] as const;

export type StatusLancamento = (typeof STATUS_LANCAMENTO)[number];

export class LancamentoContabil extends BaseModel<
  InferAttributes<LancamentoContabil>,
  InferCreationAttributes<LancamentoContabil>
> {
  declare data: string;

  declare historico: string;

  declare status: CreationOptional<StatusLancamento>;

  declare periodoContabilId: number;

  declare organizacaoId: number;
}

LancamentoContabil.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    data: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    historico: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    status: {
      type: DataTypes.ENUM(...STATUS_LANCAMENTO),
      allowNull: false,
      defaultValue: "RASCUNHO",
    },

    periodoContabilId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "periodo_contabil_id",
    },

    organizacaoId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "organizacao_id",
    },
  },
  {
    sequelize,

    tableName: "lancamentos_contabeis",
  }
);
