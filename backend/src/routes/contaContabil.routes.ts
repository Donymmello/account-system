import { Router } from "express";

import contaContabilController from "../controllers/contaContabil.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { permissionMiddleware } from "../middlewares/permission.middleware";
import { tenantMiddleware } from "../middlewares/tenant.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  criarContaContabilSchema,
  editarContaContabilSchema,
  idParamSchema,
} from "../validations/contaContabil.validation";

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.get("/", contaContabilController.listar);

router.get("/:id", validate(idParamSchema), contaContabilController.obter);

router.post(
  "/",
  permissionMiddleware("CRIAR_CONTA_CONTABIL"),
  validate(criarContaContabilSchema),
  contaContabilController.criar
);

router.put(
  "/:id",
  permissionMiddleware("EDITAR_CONTA_CONTABIL"),
  validate(editarContaContabilSchema),
  contaContabilController.editar
);

export default router;
