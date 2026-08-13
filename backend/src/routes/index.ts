import { Router } from "express";

import auditoriaRoutes from "./auditoria.routes";
import authRoutes from "./auth.routes";
import contaBancariaRoutes from "./contaBancaria.routes";
import contaContabilRoutes from "./contaContabil.routes";
import escritorioRoutes from "./escritorio.routes";
import exercicioFiscalRoutes from "./exercicioFiscal.routes";
import lancamentoContabilRoutes from "./lancamentoContabil.routes";
import organizacaoRoutes from "./organizacao.routes";
import perfilRoutes from "./perfil.routes";
import periodoContabilRoutes from "./periodoContabil.routes";
import relatorioRoutes from "./relatorio.routes";
import terceiroRoutes from "./terceiro.routes";
import usuarioRoutes from "./usuario.routes";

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
router.use("/relatorios", relatorioRoutes);
router.use("/contas-bancarias", contaBancariaRoutes);
router.use("/usuarios", usuarioRoutes);
router.use("/perfis", perfilRoutes);
router.use("/organizacao", organizacaoRoutes);
router.use("/auditoria", auditoriaRoutes);

export default router;