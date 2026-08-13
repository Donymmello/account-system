/**
 * Runner standalone para seeds globais (catálogo de permissões).
 * Uso: npm run seed
 */
import dotenv from "dotenv";

dotenv.config();

import sequelize from "../config/db";
import "../models";
import { seedPermissoesGlobais } from "./permissoes.seed";

async function main() {
  await sequelize.authenticate();

  await seedPermissoesGlobais();

  console.log("Catálogo global de permissões seedado com sucesso.");

  await sequelize.close();
}

main().catch((error) => {
  console.error("Erro ao correr seeders:", error);

  process.exitCode = 1;
});
