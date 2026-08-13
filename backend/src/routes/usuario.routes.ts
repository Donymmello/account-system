import { Router } from "express";

import usuarioController from "../controllers/usuario.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { permissionMiddleware } from "../middlewares/permission.middleware";
import { tenantMiddleware } from "../middlewares/tenant.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  convidarUsuarioSchema,
  editarUsuarioSchema,
  idParamSchema,
} from "../validations/usuario.validation";

const router = Router();

router.use(authMiddleware, tenantMiddleware, permissionMiddleware("GERIR_USUARIOS"));

router.get("/", usuarioController.listar);

router.get("/:id", validate(idParamSchema), usuarioController.obter);

router.post("/", validate(convidarUsuarioSchema), usuarioController.convidar);

router.put("/:id", validate(editarUsuarioSchema), usuarioController.editar);

router.patch(
  "/:id/desativar",
  validate(idParamSchema),
  usuarioController.desativar
);

router.patch(
  "/:id/reativar",
  validate(idParamSchema),
  usuarioController.reativar
);

export default router;
