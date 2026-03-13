const db = require("../database/db")

const listarInventario = (req, res) => {
    try {
        const rows = db.prepare(`
            SELECT i.*, p.codigo, p.nome, p.unidade
            FROM inventario i
            JOIN pecas p ON i.peca_id = p.id
            ORDER BY i.data_contagem DESC
        `).all()
        res.json(rows)
    } catch (e) {
        res.status(500).json({ erro: e.message })
    }
}

const buscarInventarioItem = (req, res) => {
    try {
        const row = db.prepare(`
            SELECT i.*, p.codigo, p.nome, p.unidade
            FROM inventario i
            JOIN pecas p ON i.peca_id = p.id
            WHERE i.id = ?
        `).get(req.params.id)
        if (!row) return res.status(404).json({ erro: "Registro não encontrado" })
        res.json(row)
    } catch (e) {
        res.status(500).json({ erro: e.message })
    }
}

const calcularStatus = (divergencia) => {
    if (Math.abs(divergencia) === 0) return "ok"
    if (Math.abs(divergencia) <= 2) return "divergencia_baixa"
    return "divergencia_critica"
}

const registrarContagem = (req, res) => {
    const { peca_id, quantidade_esperada, quantidade_real, estacao, responsavel, observacao } = req.body
    if (!peca_id || quantidade_esperada == null || quantidade_real == null || !estacao) {
        return res.status(400).json({ erro: "peca_id, quantidade_esperada, quantidade_real e estacao são obrigatórios" })
    }
    const divergencia = quantidade_real - quantidade_esperada
    const status = calcularStatus(divergencia)
    try {
        const info = db.prepare(`
            INSERT INTO inventario (peca_id, quantidade_esperada, quantidade_real, divergencia, estacao, responsavel, status, observacao)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(peca_id, quantidade_esperada, quantidade_real, divergencia, estacao, responsavel || null, status, observacao || null)
        res.status(201).json({ id: info.lastInsertRowid, status, divergencia })
    } catch (e) {
        res.status(500).json({ erro: e.message })
    }
}

const atualizarContagem = (req, res) => {
    const { quantidade_esperada, quantidade_real, estacao, responsavel, observacao } = req.body
    const divergencia = quantidade_real - quantidade_esperada
    const status = calcularStatus(divergencia)
    try {
        const info = db.prepare(`
            UPDATE inventario SET quantidade_esperada = ?, quantidade_real = ?, divergencia = ?, estacao = ?, responsavel = ?, status = ?, observacao = ?
            WHERE id = ?
        `).run(quantidade_esperada, quantidade_real, divergencia, estacao, responsavel, status, observacao, req.params.id)
        if (info.changes === 0) return res.status(404).json({ erro: "Registro não encontrado" })
        res.json({ mensagem: "Contagem atualizada", status, divergencia })
    } catch (e) {
        res.status(500).json({ erro: e.message })
    }
}

const deletarContagem = (req, res) => {
    try {
        const info = db.prepare("DELETE FROM inventario WHERE id = ?").run(req.params.id)
        if (info.changes === 0) return res.status(404).json({ erro: "Registro não encontrado" })
        res.json({ mensagem: "Registro removido com sucesso" })
    } catch (e) {
        res.status(500).json({ erro: e.message })
    }
}

const getDashboard = (req, res) => {
    try {
        const totalPecas = db.prepare("SELECT COUNT(*) as total FROM pecas").get().total
        const totalContagens = db.prepare("SELECT COUNT(*) as total FROM inventario").get().total
        const divergenciasCriticas = db.prepare("SELECT COUNT(*) as total FROM inventario WHERE status = 'divergencia_critica'").get().total
        const divergenciasBaixas = db.prepare("SELECT COUNT(*) as total FROM inventario WHERE status = 'divergencia_baixa'").get().total

        const ultimasContagens = db.prepare(`
            SELECT i.*, p.codigo, p.nome, p.unidade
            FROM inventario i
            JOIN pecas p ON i.peca_id = p.id
            ORDER BY i.data_contagem DESC
            LIMIT 10
        `).all()

        const pecasComDivergencia = db.prepare(`
            SELECT p.nome, p.codigo, i.estacao, i.quantidade_esperada, i.quantidade_real, i.divergencia, i.status, i.data_contagem
            FROM inventario i
            JOIN pecas p ON i.peca_id = p.id
            WHERE i.status != 'ok'
            ORDER BY ABS(i.divergencia) DESC
            LIMIT 10
        `).all()

        res.json({ totalPecas, totalContagens, divergenciasCriticas, divergenciasBaixas, ultimasContagens, pecasComDivergencia })
    } catch (e) {
        res.status(500).json({ erro: e.message })
    }
}

module.exports = { listarInventario, buscarInventarioItem, registrarContagem, atualizarContagem, deletarContagem, getDashboard }
