import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from "sequelize";

import sequelize from "../config/db";

import { BaseModel } from "./base.model";

export class Organizacao extends BaseModel<
  InferAttributes<Organizacao>,
  InferCreationAttributes<Organizacao>
> {
  declare nome: string;

  declare identificador: string;

  declare ativo: CreationOptional<boolean>;

  // Vazio = organização self-service. Preenchido = gerida por um
  // escritório de contabilidade (ver escritorio.model.ts).
  declare escritorioId: number | null;
}

Organizacao.init(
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

    identificador: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      field: "identificador",
      validate: {
        is: /^[a-z0-9-]+$/,
      },
    },

    ativo: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },

    escritorioId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      field: "escritorio_id",
    },
  },
  {
    sequelize,

    tableName: "organizacoes",
  }
);
