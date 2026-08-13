import { Request, Response } from "express";
import { UniqueConstraintError, ValidationError } from "sequelize";

import { AppError } from "../utils/AppError";
import errorMiddleware from "./error.middleware";

function mockResponse(): Response {
  const res = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe("errorMiddleware", () => {
  const req = {} as Request;
  const next = jest.fn();

  beforeAll(() => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
  });

  it("usa o statusCode de um AppError", () => {
    const res = mockResponse();

    errorMiddleware(new AppError("não encontrado", 404), req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "não encontrado",
    });
  });

  it("cai para 500 num erro genérico", () => {
    const res = mockResponse();

    errorMiddleware(new Error("boom"), req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
  });

  it("mapeia SequelizeValidationError para 422 com a mensagem dos erros", () => {
    const res = mockResponse();
    const error = new ValidationError("falhou", [
      { message: "nome é obrigatório" } as any,
    ]);

    errorMiddleware(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "nome é obrigatório",
    });
  });

  it("mapeia SequelizeUniqueConstraintError para 409", () => {
    const res = mockResponse();
    const error = new UniqueConstraintError({
      message: "duplicado",
      errors: [{ message: "já existe" } as any],
    });

    errorMiddleware(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
  });
});
