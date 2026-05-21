import dotenv from "dotenv";

dotenv.config();

import app from "./app";
import sequelize from "./config/db";
import "./models";

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await sequelize.authenticate();

    console.log("MySQL conectado com sucesso.");

    await sequelize.sync();

    console.log("Modelos sincronizados.");

    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  } catch (error) {
    console.error("Erro ao iniciar servidor:", error);
  }
}

startServer();