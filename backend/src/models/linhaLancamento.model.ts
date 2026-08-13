import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
} from "sequelize";

import sequelize from "../config/db";

import { BaseModel } from "./base.model";

export const TIPOS_LINHA = ["DEBITO", "CREDITO"] as const;

export type TipoLinha = (typeof TIPOS_LINHA)[number];

export class LinhaLancamento extends BaseModel<
  InferAttributes<LinhaLancamento>,
  InferCreationAttributes<LinhaLancamento>
> {
  declare tipo: TipoLinha;

  // DECIMAL vem do Sequelize como string — nunca usar number/parseFloat
  // sobre este campo, só Decimal.js (secção 7 do documento de contexto).
  declare valor: string;

  declare descricao: string | null;

  declare lancamentoContabilId: number;

  declare contaContabilId: number;

  declare organizacaoId: number;
}

LinhaLancamento.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    tipo: {
      type: DataTypes.ENUM(...TIPOS_LINHA),
      allowNull: false,
    },

    valor: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: false,
    },

    descricao: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    lancamentoContabilId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "lancamento_contabil_id",
    },

    contaContabilId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "conta_contabil_id",
    },

    organizacaoId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "organizacao_id",
    },
  },
  {
    sequelize,

    tableName: "linhas_lancamento",
  }
);
