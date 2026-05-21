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
      unique: true,
    },

    descricao: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
  },
  {
    sequelize,

    tableName: "perfis",
  }
);