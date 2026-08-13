import dotenv from "dotenv";

dotenv.config();

import app from "./app";
import sequelize from "./config/db";
import "./models";
import { seedPermissoesGlobais } from "./seeders/permissoes.seed";

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await sequelize.authenticate();

    console.log("Base de dados conectada com sucesso.");

    // ponytail: alter:true compara os models com o schema real e ajusta
    // tabelas já existentes (ex.: coluna nova) sem exigir wipe manual do
    // volume a cada alteração. Aceitável enquanto não há dados reais de
    // clientes; antes de produção, trocar por migrations formais
    // (umzug/sequelize-cli) — alter:true não é seguro com dados reais.
    await sequelize.sync({ alter: process.env.NODE_ENV !== "production" });

    console.log("Modelos sincronizados.");

    // Idempotente (findOrCreate): garante que o catálogo de permissões
    // existe antes de qualquer signup, sem depender de um passo manual.
    await seedPermissoesGlobais();

    console.log("Catálogo de permissões verificado.");

    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  } catch (error) {
    console.error("Erro ao iniciar servidor:", error);
  }
}

startServer();