import { Router } from "express";

import contaBancariaController from "../controllers/contaBancaria.controller";
import movimentoController from "../controllers/movimentoBancario.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { permissionMiddleware } from "../middlewares/permission.middleware";
import { tenantMiddleware } from "../middlewares/tenant.middleware";
import { uploadExtrato } from "../middlewares/upload.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  criarContaBancariaSchema,
  editarContaBancariaSchema,
  idParamSchema,
} from "../validations/contaBancaria.validation";
import {
  classificarMovimentoSchema,
  conciliarMovimentoSchema,
  listarMovimentosSchema,
  movimentoParamSchema,
} from "../validations/movimentoBancario.validation";

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.get("/", contaBancariaController.listar);

router.get("/:id", validate(idParamSchema), contaBancariaController.obter);

router.post(
  "/",
  permissionMiddleware("CRIAR_CONTA_BANCARIA"),
  validate(criarContaBancariaSchema),
  contaBancariaController.criar
);

router.put(
  "/:id",
  permissionMiddleware("EDITAR_CONTA_BANCARIA"),
  validate(editarContaBancariaSchema),
  contaBancariaController.editar
);

router.post(
  "/:id/importar-extrato",
  permissionMiddleware("IMPORTAR_EXTRATO"),
  validate(idParamSchema),
  uploadExtrato.single("arquivo"),
  contaBancariaController.importarExtrato
);

router.get(
  "/:id/movimentos",
  validate(listarMovimentosSchema),
  movimentoController.listar
);

router.get(
  "/:id/movimentos/:movimentoId/sugestoes",
  permissionMiddleware("CONCILIAR_MOVIMENTO"),
  validate(movimentoParamSchema),
  movimentoController.sugestoes
);

router.patch(
  "/:id/movimentos/:movimentoId/conciliar",
  permissionMiddleware("CONCILIAR_MOVIMENTO"),
  validate(conciliarMovimentoSchema),
  movimentoController.conciliar
);

router.patch(
  "/:id/movimentos/:movimentoId/desconciliar",
  permissionMiddleware("CONCILIAR_MOVIMENTO"),
  validate(movimentoParamSchema),
  movimentoController.desconciliar
);

router.patch(
  "/:id/movimentos/:movimentoId/classificar",
  permissionMiddleware("CONCILIAR_MOVIMENTO"),
  validate(classificarMovimentoSchema),
  movimentoController.classificar
);

export default router;
