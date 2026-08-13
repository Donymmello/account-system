import { Router } from "express";

import relatorioController from "../controllers/relatorio.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { permissionMiddleware } from "../middlewares/permission.middleware";
import { tenantMiddleware } from "../middlewares/tenant.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  relatorioBalancoSchema,
  relatorioBalanceteSchema,
  relatorioDiarioSchema,
  relatorioDreSchema,
  relatorioRazaoSchema,
} from "../validations/relatorio.validation";

const router = Router();

router.use(authMiddleware, tenantMiddleware, permissionMiddleware("VER_RELATORIOS"));

router.get("/diario", validate(relatorioDiarioSchema), relatorioController.diario);

router.get("/razao", validate(relatorioRazaoSchema), relatorioController.razao);

router.get(
  "/balancete",
  validate(relatorioBalanceteSchema),
  relatorioController.balancete
);

router.get("/balanco", validate(relatorioBalancoSchema), relatorioController.balanco);

router.get("/dre", validate(relatorioDreSchema), relatorioController.dre);

export default router;
