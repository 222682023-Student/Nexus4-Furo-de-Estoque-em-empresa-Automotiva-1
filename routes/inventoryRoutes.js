const express = require("express")
const router = express.Router()
const { listarInventario, buscarInventarioItem, registrarContagem, atualizarContagem, deletarContagem, getDashboard } = require("../controllers/inventoryController")

router.get("/dashboard", getDashboard)
router.get("/", listarInventario)
router.get("/:id", buscarInventarioItem)
router.post("/", registrarContagem)
router.put("/:id", atualizarContagem)
router.delete("/:id", deletarContagem)

module.exports = router
