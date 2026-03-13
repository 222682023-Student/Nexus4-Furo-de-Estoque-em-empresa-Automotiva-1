const express = require("express")
const router = express.Router()
const { listarPecas, buscarPeca, criarPeca, atualizarPeca, deletarPeca } = require("../controllers/partsController")

router.get("/", listarPecas)
router.get("/:id", buscarPeca)
router.post("/", criarPeca)
router.put("/:id", atualizarPeca)
router.delete("/:id", deletarPeca)

module.exports = router
