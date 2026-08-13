import { Router } from "express";

import organizacaoController from "../controllers/organizacao.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { permissionMiddleware } from "../middlewares/permission.middleware";
import { tenantMiddleware } from "../middlewares/tenant.middleware";
import { validate } from "../middlewares/validate.middleware";
import { editarOrganizacaoSchema } from "../validations/organizacao.validation";

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.get("/", organizacaoController.obter);

router.put(
  "/",
  permissionMiddleware("GERIR_ORGANIZACAO"),
  validate(editarOrganizacaoSchema),
  organizacaoController.editar
);

export default router;
