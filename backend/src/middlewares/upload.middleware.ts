import multer from "multer";

import { AppError } from "../utils/AppError";

const MIMETYPES_PERMITIDOS = [
  "text/csv",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

/**
 * Upload em memória (sem gravar em disco) — o ficheiro é só um extrato a
 * parsear e descartar, não um artefacto a manter. Limite de 5MB e apenas
 * CSV/XLSX; o parser (extrato.service.ts) ainda valida coluna a coluna.
 */
export const uploadExtrato = multer({
  storage: multer.memoryStorage(),

  limits: { fileSize: 5 * 1024 * 1024 },

  fileFilter: (_req, file, callback) => {
    if (!MIMETYPES_PERMITIDOS.includes(file.mimetype)) {
      callback(new AppError("Ficheiro deve ser .csv ou .xlsx.", 422));
      return;
    }

    callback(null, true);
  },
});
