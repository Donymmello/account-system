import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from "sequelize";

import sequelize from "../config/db";

import { BaseModel } from "./base.model";

export class Usuario extends BaseModel<
  InferAttributes<Usuario>,
  InferCreationAttributes<Usuario>
> {
  declare nome: string;

  declare email: string;

  declare senhaHash: string;

  declare ativo: CreationOptional<boolean>;

  declare perfilId: number;
}

Usuario.init(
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

    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },

    senhaHash: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: "senha_hash",
    },

    ativo: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },

    perfilId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "perfil_id",
    },
  },
  {
    sequelize,

    tableName: "usuarios",

    defaultScope: {
      attributes: {
        exclude: ["senhaHash"],
      },
    },

    scopes: {
      withPassword: {
        attributes: {
          include: ["senhaHash"],
        },
      },
    },
  }
);