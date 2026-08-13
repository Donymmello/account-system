import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from "sequelize";

import sequelize from "../config/db";

import { BaseModel } from "./base.model";
import { StatusExercicio, STATUS_EXERCICIO } from "./exercicioFiscal.model";

export class PeriodoContabil extends BaseModel<
  InferAttributes<PeriodoContabil>,
  InferCreationAttributes<PeriodoContabil>
> {
  declare numero: number;

  declare dataInicio: string;

  declare dataFim: string;

  declare status: CreationOptional<StatusExercicio>;

  declare exercicioFiscalId: number;

  declare organizacaoId: number;
}

PeriodoContabil.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    numero: {
      // INTEGER simples: TINYINT tem suporte inconsistente entre dialetos
      // Sequelize, e o intervalo 1-12 não justifica um tipo mais estreito.
      type: DataTypes.INTEGER.UNSIGNED,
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
      // Reutiliza o mesmo vocabulário ABERTO/FECHADO do ExercicioFiscal.
      type: DataTypes.ENUM(...STATUS_EXERCICIO),
      allowNull: false,
      defaultValue: "ABERTO",
    },

    exercicioFiscalId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "exercicio_fiscal_id",
    },

    organizacaoId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "organizacao_id",
    },
  },
  {
    sequelize,

    tableName: "periodos_contabeis",

    indexes: [
      {
        unique: true,
        fields: ["exercicio_fiscal_id", "numero"],
      },
    ],
  }
);
