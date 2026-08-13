import { Request, Response } from "express";

import { tenantMiddleware } from "./tenant.middleware";

describe("tenantMiddleware", () => {
  const res = {} as Response;
  const next = jest.fn();

  it("rejeita um token de escritório (sem organizacaoId) antes de tocar na BD", async () => {
    const req = {
      auth: { tipo: "ESCRITORIO", usuarioId: 1, escritorioId: 9 },
    } as unknown as Request;

    await expect(tenantMiddleware(req, res, next)).rejects.toThrow(
      /não está associado a uma organização/
    );
  });

  it("rejeita quando não há req.auth", async () => {
    const req = {} as Request;

    await expect(tenantMiddleware(req, res, next)).rejects.toThrow(
      /não autenticado/
    );
  });
});
