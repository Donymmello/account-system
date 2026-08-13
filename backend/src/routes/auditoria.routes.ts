import { Router } from "express";

import auditoriaController from "../controllers/auditoria.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { permissionMiddleware } from "../middlewares/permission.middleware";
import { tenantMiddleware } from "../middlewares/tenant.middleware";
import { validate } from "../middlewares/validate.middleware";
import { listarAuditoriaSchema } from "../validations/auditoria.validation";

const router = Router();

router.use(authMiddleware, tenantMiddleware, permissionMiddleware("VER_AUDITORIA"));

router.get("/", validate(listarAuditoriaSchema), auditoriaController.listar);

export default router;
