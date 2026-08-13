import { NextFunction, Request, Response } from "express";
import { UniqueConstraintError, ValidationError } from "sequelize";

export default function errorMiddleware(
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error(error);

  if (error instanceof ValidationError) {
    return res.status(error instanceof UniqueConstraintError ? 409 : 422).json({
      success: false,
      message: error.errors.map((e) => e.message).join("; "),
    });
  }

  return res.status(error.statusCode || 500).json({
    success: false,
    message:
      error.message || "Erro interno do servidor.",
  });
}