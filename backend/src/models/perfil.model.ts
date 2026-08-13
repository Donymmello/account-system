import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
} from "sequelize";

import sequelize from "../config/db";

import { BaseModel } from "./base.model";

export class Perfil extends BaseModel<
  InferAttributes<Perfil>,
  InferCreationAttributes<Perfil>
> {
  declare nome: string;

  declare descricao: string | null;

  declare organizacaoId: number;
}

Perfil.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    nome: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    descricao: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },

    organizacaoId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "organizacao_id",
    },
  },
  {
    sequelize,

    tableName: "perfis",

    indexes: [
      {
        unique: true,
        fields: ["organizacao_id", "nome"],
      },
    ],
  }
);