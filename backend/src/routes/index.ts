import { Router } from "express";

const router = Router();

router.get("/", (req, res) => {
  return res.json({
    success: true,
    message: "API Sistema de Contabilidade funcionando.",
  });
});

export default router;