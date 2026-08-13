import { Router } from "express";

import perfilController from "../controllers/perfil.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { permissionMiddleware } from "../middlewares/permission.middleware";
import { tenantMiddleware } from "../middlewares/tenant.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  criarPerfilSchema,
  definirPermissoesSchema,
  editarPerfilSchema,
  idParamSchema,
} from "../validations/perfil.validation";

const router = Router();

router.use(authMiddleware, tenantMiddleware, permissionMiddleware("GERIR_PERMISSOES"));

// Precisa de vir antes de "/:id" — senão "permissoes" seria capturado
// como se fosse um :id.
router.get("/permissoes", perfilController.permissoesDisponiveis);

router.get("/", perfilController.listar);

router.get("/:id", validate(idParamSchema), perfilController.obter);

router.post("/", validate(criarPerfilSchema), perfilController.criar);

router.put("/:id", validate(editarPerfilSchema), perfilController.editar);

router.put(
  "/:id/permissoes",
  validate(definirPermissoesSchema),
  perfilController.definirPermissoes
);

export default router;
