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

  // Um Usuario pertence exatamente a uma Organizacao (utilizador comum)
  // OU a um Escritorio (pessoal de um escritório de contabilidade que
  // gere várias empresas-cliente), nunca aos dois nem a nenhum — ver o
  // validador "vinculoUnico" nas opções do model, abaixo.
  declare perfilId: CreationOptional<number | null>;

  declare organizacaoId: CreationOptional<number | null>;

  declare escritorioId: CreationOptional<number | null>;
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
      allowNull: true,
      field: "perfil_id",
    },

    organizacaoId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      field: "organizacao_id",
    },

    escritorioId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
      field: "escritorio_id",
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

    validate: {
      vinculoUnico(this: Usuario) {
        const temOrganizacao = this.organizacaoId !== null && this.organizacaoId !== undefined;
        const temEscritorio = this.escritorioId !== null && this.escritorioId !== undefined;

        if (temOrganizacao === temEscritorio) {
          throw new Error(
            "Usuário deve pertencer exatamente a uma organização ou a um escritório, nunca ambos ou nenhum."
          );
        }

        if (temOrganizacao && (this.perfilId === null || this.perfilId === undefined)) {
          throw new Error("Usuário de organização precisa de um perfilId.");
        }
      },
    },
  }
);
