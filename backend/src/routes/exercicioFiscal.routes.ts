import { Router } from "express";

import exercicioFiscalController from "../controllers/exercicioFiscal.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { permissionMiddleware } from "../middlewares/permission.middleware";
import { tenantMiddleware } from "../middlewares/tenant.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  criarExercicioFiscalSchema,
  idParamSchema,
} from "../validations/exercicioFiscal.validation";

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.get("/", exercicioFiscalController.listar);

router.get("/:id", validate(idParamSchema), exercicioFiscalController.obter);

router.post(
  "/",
  permissionMiddleware("GERIR_ORGANIZACAO"),
  validate(criarExercicioFiscalSchema),
  exercicioFiscalController.criar
);

router.patch(
  "/:id/fechar",
  permissionMiddleware("FECHAR_EXERCICIO"),
  validate(idParamSchema),
  exercicioFiscalController.fechar
);

router.patch(
  "/:id/reabrir",
  permissionMiddleware("REABRIR_EXERCICIO"),
  validate(idParamSchema),
  exercicioFiscalController.reabrir
);

export default router;
