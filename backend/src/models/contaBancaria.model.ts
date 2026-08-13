import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from "sequelize";

import sequelize from "../config/db";

import { BaseModel } from "./base.model";

export class ContaBancaria extends BaseModel<
  InferAttributes<ContaBancaria>,
  InferCreationAttributes<ContaBancaria>
> {
  declare nome: string;

  declare banco: string;

  declare agencia: string | null;

  declare numero: string;

  declare contaContabilId: number;

  declare ativo: CreationOptional<boolean>;

  declare organizacaoId: number;
}

ContaBancaria.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    nome: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    banco: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    agencia: {
      type: DataTypes.STRING(30),
      allowNull: true,
    },

    numero: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },

    contaContabilId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "conta_contabil_id",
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

    tableName: "contas_bancarias",

    indexes: [
      {
        unique: true,
        fields: ["organizacao_id", "numero"],
      },
    ],
  }
);
