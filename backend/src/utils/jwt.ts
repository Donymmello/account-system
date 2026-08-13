import jwt, { SignOptions } from "jsonwebtoken";

import { AppError } from "./AppError";

/**
 * Dois formatos de token, nunca misturados — "tipo" é o discriminante:
 * - ORGANIZACAO: utilizador comum, organizacaoId + perfilId sempre presentes.
 * - ESCRITORIO: pessoal de escritório, só escritorioId — ganha
 *   organizacaoId/perfilId temporários ao "entrar" numa empresa-cliente
 *   (ver escritorio.service.ts).
 */
export type AuthTokenPayload =
  | { tipo: "ORGANIZACAO"; sub: number; organizacaoId: number; perfilId: number }
  | { tipo: "ESCRITORIO"; sub: number; escritorioId: number };

function getSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new AppError("JWT_SECRET não configurado.", 500);
  }

  return secret;
}

export function signToken(payload: AuthTokenPayload): string {
  const options: SignOptions = {
    expiresIn: (process.env.JWT_EXPIRES_IN || "1d") as SignOptions["expiresIn"],
  };

  return jwt.sign(payload, getSecret(), options);
}

export function verifyToken(token: string): AuthTokenPayload {
  try {
    const decoded = jwt.verify(token, getSecret());

    if (typeof decoded === "string" || typeof decoded.sub !== "number") {
      throw new Error("Payload de token inválido.");
    }

    if (
      decoded.tipo === "ORGANIZACAO" &&
      typeof decoded.organizacaoId === "number" &&
      typeof decoded.perfilId === "number"
    ) {
      return {
        tipo: "ORGANIZACAO",
        sub: decoded.sub,
        organizacaoId: decoded.organizacaoId,
        perfilId: decoded.perfilId,
      };
    }

    if (decoded.tipo === "ESCRITORIO" && typeof decoded.escritorioId === "number") {
      return { tipo: "ESCRITORIO", sub: decoded.sub, escritorioId: decoded.escritorioId };
    }

    throw new Error("Payload de token inválido.");
  } catch {
    throw new AppError("Token inválido ou expirado.", 401);
  }
}
