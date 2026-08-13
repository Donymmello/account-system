import { Router } from "express";

import periodoContabilController from "../controllers/periodoContabil.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { permissionMiddleware } from "../middlewares/permission.middleware";
import { tenantMiddleware } from "../middlewares/tenant.middleware";
import { validate } from "../middlewares/validate.middleware";
import { idParamSchema } from "../validations/periodoContabil.validation";

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.patch(
  "/:id/fechar",
  permissionMiddleware("FECHAR_PERIODO"),
  validate(idParamSchema),
  periodoContabilController.fechar
);

router.patch(
  "/:id/reabrir",
  permissionMiddleware("REABRIR_PERIODO"),
  validate(idParamSchema),
  periodoContabilController.reabrir
);

export default router;
