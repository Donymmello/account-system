import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";

import { AppError } from "../utils/AppError";

/**
 * Valida req.body (e opcionalmente params/query) contra um schema Zod.
 * O schema deve descrever a shape completa, ex.: z.object({ body: z.object({...}) }).
 */
export function validate(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      const mensagem = result.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join("; ");

      next(new AppError(`Dados inválidos: ${mensagem}`, 422));
      return;
    }

    const parsed = result.data as { body?: unknown };

    if (parsed.body !== undefined) {
      req.body = parsed.body;
    }

    next();
  };
}
