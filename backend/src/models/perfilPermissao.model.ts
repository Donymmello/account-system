import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
} from "sequelize";

import sequelize from "../config/db";

import { BaseModel } from "./base.model";

export class PerfilPermissao extends BaseModel<
  InferAttributes<PerfilPermissao>,
  InferCreationAttributes<PerfilPermissao>
> {
  declare perfilId: number;

  declare permissaoId: number;
}

PerfilPermissao.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    perfilId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "perfil_id",
    },

    permissaoId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "permissao_id",
    },
  },
  {
    sequelize,

    tableName: "perfil_permissoes",

    indexes: [
      {
        unique: true,
        fields: ["perfil_id", "permissao_id"],
      },
    ],
  }
);