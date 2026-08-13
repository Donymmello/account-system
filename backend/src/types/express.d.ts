import "express";
import type { Escritorio } from "../models/escritorio.model";
import type { Organizacao } from "../models/organizacao.model";

/**
 * Contexto de autenticação extraído do JWT verificado. Nunca deve ser
 * derivado de body/query/params — apenas do token assinado. Mesmo
 * discriminante "tipo" do payload em utils/jwt.ts.
 */
export type AuthContext =
  | { tipo: "ORGANIZACAO"; usuarioId: number; organizacaoId: number; perfilId: number }
  | { tipo: "ESCRITORIO"; usuarioId: number; escritorioId: number };

declare module "express-serve-static-core" {
  interface Request {
    auth?: AuthContext;
    organizacao?: Organizacao;
    escritorio?: Escritorio;
  }
}
