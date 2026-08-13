import { Router } from "express";

import lancamentoController from "../controllers/lancamentoContabil.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { permissionMiddleware } from "../middlewares/permission.middleware";
import { tenantMiddleware } from "../middlewares/tenant.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  criarLancamentoSchema,
  editarLancamentoSchema,
  idParamSchema,
  listarLancamentosSchema,
} from "../validations/lancamentoContabil.validation";

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.get(
  "/",
  permissionMiddleware("VER_LANCAMENTO"),
  validate(listarLancamentosSchema),
  lancamentoController.listar
);

router.get(
  "/:id",
  permissionMiddleware("VER_LANCAMENTO"),
  validate(idParamSchema),
  lancamentoController.obter
);

router.post(
  "/",
  permissionMiddleware("CRIAR_LANCAMENTO"),
  validate(criarLancamentoSchema),
  lancamentoController.criar
);

router.put(
  "/:id",
  permissionMiddleware("EDITAR_LANCAMENTO"),
  validate(editarLancamentoSchema),
  lancamentoController.editar
);

router.patch(
  "/:id/publicar",
  permissionMiddleware("PUBLICAR_LANCAMENTO"),
  validate(idParamSchema),
  lancamentoController.publicar
);

router.patch(
  "/:id/anular",
  permissionMiddleware("ANULAR_LANCAMENTO"),
  validate(idParamSchema),
  lancamentoController.anular
);

export default router;
