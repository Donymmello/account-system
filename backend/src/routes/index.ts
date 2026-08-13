import { Router } from "express";

import authRoutes from "./auth.routes";
import contaContabilRoutes from "./contaContabil.routes";
import escritorioRoutes from "./escritorio.routes";
import exercicioFiscalRoutes from "./exercicioFiscal.routes";
import lancamentoContabilRoutes from "./lancamentoContabil.routes";
import periodoContabilRoutes from "./periodoContabil.routes";
import terceiroRoutes from "./terceiro.routes";

const router = Router();

router.get("/", (req, res) => {
  return res.json({
    success: true,
    message: "API Sistema de Contabilidade funcionando.",
  });
});

router.use("/auth", authRoutes);
router.use("/escritorios", escritorioRoutes);
router.use("/contas-contabeis", contaContabilRoutes);
router.use("/exercicios-fiscais", exercicioFiscalRoutes);
router.use("/periodos-contabeis", periodoContabilRoutes);
router.use("/lancamentos", lancamentoContabilRoutes);
router.use("/terceiros", terceiroRoutes);

export default router;