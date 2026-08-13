import { Router } from "express";

import escritorioController from "../controllers/escritorio.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { escritorioContextMiddleware } from "../middlewares/escritorioContext.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  criarClienteGeridoSchema,
  idParamSchema,
  signupEscritorioSchema,
} from "../validations/escritorio.validation";

const router = Router();

router.post(
  "/signup",
  validate(signupEscritorioSchema),
  escritorioController.signup
);

router.use(authMiddleware, escritorioContextMiddleware);

router.get("/clientes", escritorioController.listarClientes);

router.post(
  "/clientes",
  validate(criarClienteGeridoSchema),
  escritorioController.criarCliente
);

router.post(
  "/clientes/:id/entrar",
  validate(idParamSchema),
  escritorioController.entrar
);

export default router;
