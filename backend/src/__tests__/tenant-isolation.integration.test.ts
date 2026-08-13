/**
 * Teste de integração: exige um Postgres real e acessível através das
 * variáveis DB_* do .env (ex.: `docker compose up` já a correr).
 * Corre com `npm run test:integration`, nunca com `npm test`.
 *
 * Cobre o invariante mais crítico do sistema: um utilizador da organização
 * A nunca consegue ler dados da organização B, mesmo conhecendo o id do
 * registo.
 */
import request from "supertest";

import app from "../app";
import sequelize from "../config/db";
import "../models";
import { seedPermissoesGlobais } from "../seeders/permissoes.seed";

const sufixo = Date.now();

async function signup(identificador: string, email: string): Promise<string> {
  const resposta = await request(app)
    .post("/api/auth/signup")
    .send({
      organizacao: { nome: `E2E ${identificador}`, identificador },
      usuario: { nome: "Admin E2E", email, senha: "12345678" },
    });

  if (resposta.status !== 201) {
    throw new Error(
      `signup falhou (${resposta.status}): ${JSON.stringify(resposta.body)}`
    );
  }

  return resposta.body.data.token as string;
}

describe("isolamento entre organizações (tenant)", () => {
  let tokenA: string;
  let tokenB: string;
  let contaIdOrgA: number;

  beforeAll(async () => {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    await seedPermissoesGlobais();

    tokenA = await signup(`e2e-org-a-${sufixo}`, `admin-a-${sufixo}@teste.com`);
    tokenB = await signup(`e2e-org-b-${sufixo}`, `admin-b-${sufixo}@teste.com`);
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it("cria uma conta contábil na organização A", async () => {
    const resposta = await request(app)
      .post("/api/contas-contabeis")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({
        codigo: `1.1.${sufixo}`,
        nome: "Caixa",
        tipo: "ATIVO",
        natureza: "DEVEDORA",
      });

    expect(resposta.status).toBe(201);
    contaIdOrgA = resposta.body.data.id;
  });

  it("a organização B não consegue obter a conta da organização A pelo id", async () => {
    const resposta = await request(app)
      .get(`/api/contas-contabeis/${contaIdOrgA}`)
      .set("Authorization", `Bearer ${tokenB}`);

    expect(resposta.status).toBe(404);
  });

  it("a listagem da organização B não inclui a conta da organização A", async () => {
    const resposta = await request(app)
      .get("/api/contas-contabeis")
      .set("Authorization", `Bearer ${tokenB}`);

    expect(resposta.status).toBe(200);

    const ids = resposta.body.data.map((conta: { id: number }) => conta.id);

    expect(ids).not.toContain(contaIdOrgA);
  });

  it("um token sem Authorization é rejeitado", async () => {
    const resposta = await request(app).get("/api/contas-contabeis");

    expect(resposta.status).toBe(401);
  });
});
