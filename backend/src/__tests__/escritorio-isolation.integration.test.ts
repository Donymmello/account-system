/**
 * Teste de integração: exige um Postgres real (ver
 * tenant-isolation.integration.test.ts para detalhes de setup).
 *
 * Cobre o invariante equivalente ao dos tenants, mas para o novo modelo
 * de escritórios: um escritório nunca consegue "entrar" numa empresa
 * gerida por outro escritório, mesmo conhecendo o id da organização.
 */
import request from "supertest";

import app from "../app";
import sequelize from "../config/db";
import "../models";
import { seedPermissoesGlobais } from "../seeders/permissoes.seed";

const sufixo = Date.now();

async function signupEscritorio(
  identificador: string,
  email: string
): Promise<string> {
  const resposta = await request(app)
    .post("/api/escritorios/signup")
    .send({
      escritorio: { nome: `E2E ${identificador}`, identificador },
      usuario: { nome: "Staff E2E", email, senha: "12345678" },
    });

  if (resposta.status !== 201) {
    throw new Error(
      `signup de escritório falhou (${resposta.status}): ${JSON.stringify(resposta.body)}`
    );
  }

  return resposta.body.data.token as string;
}

describe("isolamento entre escritórios", () => {
  let tokenEscritorioA: string;
  let tokenEscritorioB: string;
  let clienteIdEscritorioA: number;

  beforeAll(async () => {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    await seedPermissoesGlobais();

    tokenEscritorioA = await signupEscritorio(
      `e2e-esc-a-${sufixo}`,
      `staff-a-${sufixo}@teste.com`
    );
    tokenEscritorioB = await signupEscritorio(
      `e2e-esc-b-${sufixo}`,
      `staff-b-${sufixo}@teste.com`
    );
  });

  afterAll(async () => {
    await sequelize.close();
  });

  it("escritório A cria um cliente gerido", async () => {
    const resposta = await request(app)
      .post("/api/escritorios/clientes")
      .set("Authorization", `Bearer ${tokenEscritorioA}`)
      .send({ nome: "Cliente da A", identificador: `cliente-a-${sufixo}` });

    expect(resposta.status).toBe(201);
    clienteIdEscritorioA = resposta.body.data.id;
  });

  it("escritório A consegue entrar no seu próprio cliente", async () => {
    const resposta = await request(app)
      .post(`/api/escritorios/clientes/${clienteIdEscritorioA}/entrar`)
      .set("Authorization", `Bearer ${tokenEscritorioA}`);

    expect(resposta.status).toBe(200);
    expect(resposta.body.data.token).toBeDefined();
  });

  it("escritório B não consegue entrar no cliente do escritório A", async () => {
    const resposta = await request(app)
      .post(`/api/escritorios/clientes/${clienteIdEscritorioA}/entrar`)
      .set("Authorization", `Bearer ${tokenEscritorioB}`);

    expect(resposta.status).toBe(404);
  });

  it("a listagem de clientes do escritório B não inclui o cliente da A", async () => {
    const resposta = await request(app)
      .get("/api/escritorios/clientes")
      .set("Authorization", `Bearer ${tokenEscritorioB}`);

    expect(resposta.status).toBe(200);

    const ids = resposta.body.data.map((org: { id: number }) => org.id);

    expect(ids).not.toContain(clienteIdEscritorioA);
  });
});
