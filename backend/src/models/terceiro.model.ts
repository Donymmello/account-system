import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from "sequelize";

import sequelize from "../config/db";

import { BaseModel } from "./base.model";

export const TIPOS_TERCEIRO = ["CLIENTE", "FORNECEDOR", "OUTRO"] as const;

export type TipoTerceiro = (typeof TIPOS_TERCEIRO)[number];

export class Terceiro extends BaseModel<
  InferAttributes<Terceiro>,
  InferCreationAttributes<Terceiro>
> {
  declare tipo: TipoTerceiro;

  declare nome: string;

  declare documento: string | null;

  declare email: string | null;

  declare telefone: string | null;

  declare ativo: CreationOptional<boolean>;

  declare organizacaoId: number;
}

Terceiro.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    tipo: {
      type: DataTypes.ENUM(...TIPOS_TERCEIRO),
      allowNull: false,
    },

    nome: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    documento: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },

    email: {
      type: DataTypes.STRING(150),
      allowNull: true,
      validate: {
        isEmail: true,
      },
    },

    telefone: {
      type: DataTypes.STRING(30),
      allowNull: true,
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

    tableName: "terceiros",

    indexes: [
      {
        // Múltiplos terceiros sem documento são permitidos (Postgres não
        // considera NULLs iguais entre si num índice único).
        unique: true,
        fields: ["organizacao_id", "documento"],
      },
    ],
  }
);
