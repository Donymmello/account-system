import {
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  CreationOptional,
} from "sequelize";

import sequelize from "../config/db";

import { BaseModel } from "./base.model";
import { TIPOS_LINHA, TipoLinha } from "./linhaLancamento.model";

export class MovimentoBancario extends BaseModel<
  InferAttributes<MovimentoBancario>,
  InferCreationAttributes<MovimentoBancario>
> {
  declare data: string;

  declare descricao: string;

  // Sempre positivo — a direção (entrada/saída) vem de `tipo`, na mesma
  // convenção de LinhaLancamento (perspetiva da contaContabil ligada à
  // conta bancária, não do extrato do banco).
  declare valor: string;

  declare tipo: TipoLinha;

  declare conciliado: CreationOptional<boolean>;

  declare lancamentoContabilId: number | null;

  declare terceiroId: number | null;

  declare contaBancariaId: number;

  declare organizacaoId: number;
}

MovimentoBancario.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },

    data: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    descricao: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    valor: {
      type: DataTypes.DECIMAL(18, 2),
      allowNull: false,
    },

    tipo: {
      type: DataTypes.ENUM(...TIPOS_LINHA),
      allowNull: false,
    },

    conciliado: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },

    lancamentoContabilId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      field: "lancamento_contabil_id",
    },

    terceiroId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      field: "terceiro_id",
    },

    contaBancariaId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "conta_bancaria_id",
    },

    organizacaoId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      field: "organizacao_id",
    },
  },
  {
    sequelize,

    tableName: "movimentos_bancarios",

    indexes: [
      {
        // Não é único: acelera as listagens/sugestões por conta bancária e
        // período, sem impedir movimentos legitimamente repetidos (mesmo
        // valor/data podem ocorrer mais que uma vez num extrato real).
        fields: ["conta_bancaria_id", "data"],
      },
    ],
  }
);
