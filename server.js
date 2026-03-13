const express = require("express")
const cors = require("cors")
const path = require("path")

const partsRoutes = require("./routes/partsRoutes")
const inventoryRoutes = require("./routes/inventoryRoutes")
const authRoutes = require("./routes/authRoutes")

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, "public")))

app.use("/api/pecas", partsRoutes)
app.use("/api/inventario", inventoryRoutes)
app.use("/api/auth", authRoutes)

app.get("/api", (req, res) => {
    res.json({ status: "ok", mensagem: "WIP System API rodando" })
})

app.get("/{*splat}", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"))
})

const PORT = process.env.PORT || 3000
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor WIP rodando na porta ${PORT}`)
})
