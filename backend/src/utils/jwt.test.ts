process.env.JWT_SECRET = "segredo-de-teste-nao-usar-em-producao";
process.env.JWT_EXPIRES_IN = "1h";

import jwt from "jsonwebtoken";

import { AuthTokenPayload, signToken, verifyToken } from "./jwt";

describe("jwt utils", () => {
  const payloadOrganizacao: AuthTokenPayload = {
    tipo: "ORGANIZACAO",
    sub: 1,
    organizacaoId: 2,
    perfilId: 3,
  };

  const payloadEscritorio: AuthTokenPayload = {
    tipo: "ESCRITORIO",
    sub: 1,
    escritorioId: 9,
  };

  it("round-trips um payload de organização", () => {
    const token = signToken(payloadOrganizacao);
    const decoded = verifyToken(token);

    // toMatchObject, não toEqual: o jsonwebtoken acrescenta iat/exp ao payload.
    expect(decoded).toMatchObject(payloadOrganizacao);
  });

  it("round-trips um payload de escritório", () => {
    const token = signToken(payloadEscritorio);
    const decoded = verifyToken(token);

    expect(decoded).toMatchObject(payloadEscritorio);
  });

  // Regressão do finding "Required" da revisão de código: um payload
  // incompleto (assinado por nós, mas sem organizacaoId/perfilId) nunca
  // deve passar — senão um where-clause a jusante recebe `undefined` e
  // deixa de filtrar por tenant.
  it("rejeita um token tipo ORGANIZACAO sem organizacaoId", () => {
    const incompleto = jwt.sign(
      { tipo: "ORGANIZACAO", sub: 1, perfilId: 3 },
      process.env.JWT_SECRET!
    );

    expect(() => verifyToken(incompleto)).toThrow();
  });

  it("rejeita um token tipo ESCRITORIO sem escritorioId", () => {
    const incompleto = jwt.sign(
      { tipo: "ESCRITORIO", sub: 1 },
      process.env.JWT_SECRET!
    );

    expect(() => verifyToken(incompleto)).toThrow();
  });

  it("rejeita um token sem o campo tipo", () => {
    const semTipo = jwt.sign(
      { sub: 1, organizacaoId: 2, perfilId: 3 },
      process.env.JWT_SECRET!
    );

    expect(() => verifyToken(semTipo)).toThrow();
  });

  it("rejeita um token assinado com outro segredo", () => {
    const estranho = jwt.sign(payloadOrganizacao, "outro-segredo-qualquer");

    expect(() => verifyToken(estranho)).toThrow();
  });

  it("rejeita uma string que não é um JWT", () => {
    expect(() => verifyToken("isto-nao-e-um-token")).toThrow();
  });
});
