import { NextFunction, Request, Response } from "express";

export default function errorMiddleware(
  error: any,
  req: Request,
  res: Response,
  next: NextFunction
) {
  console.error(error);

  return res.status(error.statusCode || 500).json({
    success: false,
    message:
      error.message || "Erro interno do servidor.",
  });
}