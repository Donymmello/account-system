import { Dialect, Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME as string,
  process.env.DB_USER as string,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    dialect: (process.env.DB_DIALECT as Dialect) || "postgres",

    logging:
      process.env.NODE_ENV === "development"
        ? console.log
        : false,

    define: {
      timestamps: true,
      underscored: true,
    },
  }
);

export default sequelize;