const db = require("../database/db")

const listarPecas = (req, res) => {
    try {
        const rows = db.prepare("SELECT * FROM pecas ORDER BY nome").all()
        res.json(rows)
    } catch (e) {
        res.status(500).json({ erro: e.message })
    }
}

const buscarPeca = (req, res) => {
    try {
        const row = db.prepare("SELECT * FROM pecas WHERE id = ?").get(req.params.id)
        if (!row) return res.status(404).json({ erro: "Peça não encontrada" })
        res.json(row)
    } catch (e) {
        res.status(500).json({ erro: e.message })
    }
}

const criarPeca = (req, res) => {
    const { codigo, nome, descricao, unidade, estoque_minimo } = req.body
    if (!codigo || !nome) return res.status(400).json({ erro: "Código e nome são obrigatórios" })
    try {
        const info = db.prepare(
            "INSERT INTO pecas (codigo, nome, descricao, unidade, estoque_minimo) VALUES (?, ?, ?, ?, ?)"
        ).run(codigo, nome, descricao || null, unidade || "un", estoque_minimo || 0)
        res.status(201).json({ id: info.lastInsertRowid, codigo, nome, descricao, unidade, estoque_minimo })
    } catch (e) {
        res.status(500).json({ erro: e.message })
    }
}

const atualizarPeca = (req, res) => {
    const { codigo, nome, descricao, unidade, estoque_minimo } = req.body
    try {
        const info = db.prepare(
            "UPDATE pecas SET codigo = ?, nome = ?, descricao = ?, unidade = ?, estoque_minimo = ? WHERE id = ?"
        ).run(codigo, nome, descricao, unidade, estoque_minimo, req.params.id)
        if (info.changes === 0) return res.status(404).json({ erro: "Peça não encontrada" })
        res.json({ mensagem: "Peça atualizada com sucesso" })
    } catch (e) {
        res.status(500).json({ erro: e.message })
    }
}

const deletarPeca = (req, res) => {
    try {
        const info = db.prepare("DELETE FROM pecas WHERE id = ?").run(req.params.id)
        if (info.changes === 0) return res.status(404).json({ erro: "Peça não encontrada" })
        res.json({ mensagem: "Peça removida com sucesso" })
    } catch (e) {
        res.status(500).json({ erro: e.message })
    }
}

module.exports = { listarPecas, buscarPeca, criarPeca, atualizarPeca, deletarPeca }
