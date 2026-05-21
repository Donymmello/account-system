import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
} from "sequelize";

import sequelize from "../config/db";

import { BaseModel } from "./base.model";

export class Permissao extends BaseModel<
  InferAttributes<Permissao>,
  InferCreationAttributes<Permissao>
> {
  declare nome: string;

  declare descricao: string | null;
}

Permissao.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    nome: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },

    descricao: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    sequelize,

    tableName: "permissoes",
  }
);