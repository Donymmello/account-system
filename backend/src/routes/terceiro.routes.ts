import { Router } from "express";

import terceiroController from "../controllers/terceiro.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { permissionMiddleware } from "../middlewares/permission.middleware";
import { tenantMiddleware } from "../middlewares/tenant.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  criarTerceiroSchema,
  editarTerceiroSchema,
  idParamSchema,
} from "../validations/terceiro.validation";

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.get("/", terceiroController.listar);

router.get("/:id", validate(idParamSchema), terceiroController.obter);

router.post(
  "/",
  permissionMiddleware("CRIAR_TERCEIRO"),
  validate(criarTerceiroSchema),
  terceiroController.criar
);

router.put(
  "/:id",
  permissionMiddleware("EDITAR_TERCEIRO"),
  validate(editarTerceiroSchema),
  terceiroController.editar
);

export default router;
