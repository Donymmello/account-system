import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from "sequelize";

import sequelize from "../config/db";

import { BaseModel } from "./base.model";

export const STATUS_EXERCICIO = ["ABERTO", "FECHADO"] as const;

export type StatusExercicio = (typeof STATUS_EXERCICIO)[number];

export class ExercicioFiscal extends BaseModel<
  InferAttributes<ExercicioFiscal>,
  InferCreationAttributes<ExercicioFiscal>
> {
  declare nome: string;

  declare dataInicio: string;

  declare dataFim: string;

  declare status: CreationOptional<StatusExercicio>;

  declare organizacaoId: number;
}

ExercicioFiscal.init(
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

    dataInicio: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "data_inicio",
    },

    dataFim: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: "data_fim",
    },

    status: {
      type: DataTypes.ENUM(...STATUS_EXERCICIO),
      allowNull: false,
      defaultValue: "ABERTO",
    },

    organizacaoId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "organizacao_id",
    },
  },
  {
    sequelize,

    tableName: "exercicios_fiscais",

    indexes: [
      {
        unique: true,
        fields: ["organizacao_id", "nome"],
      },
    ],
  }
);
