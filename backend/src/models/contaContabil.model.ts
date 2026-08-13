import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from "sequelize";

import sequelize from "../config/db";

import { BaseModel } from "./base.model";

export const TIPOS_CONTA = [
  "ATIVO",
  "PASSIVO",
  "PATRIMONIO_LIQUIDO",
  "RECEITA",
  "DESPESA",
] as const;

export type TipoConta = (typeof TIPOS_CONTA)[number];

export const NATUREZAS_CONTA = ["DEVEDORA", "CREDORA"] as const;

export type NaturezaConta = (typeof NATUREZAS_CONTA)[number];

export class ContaContabil extends BaseModel<
  InferAttributes<ContaContabil>,
  InferCreationAttributes<ContaContabil>
> {
  declare codigo: string;

  declare nome: string;

  declare tipo: TipoConta;

  declare natureza: NaturezaConta;

  declare contaPaiId: number | null;

  declare aceitaLancamento: CreationOptional<boolean>;

  declare ativo: CreationOptional<boolean>;

  declare organizacaoId: number;
}

ContaContabil.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    codigo: {
      type: DataTypes.STRING(30),
      allowNull: false,
    },

    nome: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    tipo: {
      type: DataTypes.ENUM(...TIPOS_CONTA),
      allowNull: false,
    },

    natureza: {
      type: DataTypes.ENUM(...NATUREZAS_CONTA),
      allowNull: false,
    },

    contaPaiId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      field: "conta_pai_id",
    },

    aceitaLancamento: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: "aceita_lancamento",
    },

    ativo: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },

    organizacaoId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "organizacao_id",
    },
  },
  {
    sequelize,

    tableName: "contas_contabeis",

    indexes: [
      {
        unique: true,
        fields: ["organizacao_id", "codigo"],
      },
    ],
  }
);
