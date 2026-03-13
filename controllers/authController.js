const db = require("../database/db")
const bcrypt = require("bcryptjs")

function cadastrar(req, res) {
    const { nome, email, senha } = req.body

    if (!nome || !email || !senha) {
        return res.status(400).json({ erro: "Nome, e-mail e senha são obrigatórios." })
    }

    if (senha.length < 6) {
        return res.status(400).json({ erro: "A senha deve ter pelo menos 6 caracteres." })
    }

    const existe = db.prepare("SELECT id FROM usuarios WHERE email = ?").get(email)
    if (existe) {
        return res.status(409).json({ erro: "Este e-mail já está cadastrado." })
    }

    const hash = bcrypt.hashSync(senha, 10)
    const stmt = db.prepare("INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)")
    const result = stmt.run(nome, email, hash)

    res.status(201).json({ mensagem: "Cadastro realizado com sucesso!", id: result.lastInsertRowid })
}

function login(req, res) {
    const { email, senha } = req.body

    if (!email || !senha) {
        return res.status(400).json({ erro: "E-mail e senha são obrigatórios." })
    }

    const usuario = db.prepare("SELECT * FROM usuarios WHERE email = ?").get(email)
    if (!usuario) {
        return res.status(401).json({ erro: "E-mail ou senha incorretos." })
    }

    const senhaCorreta = bcrypt.compareSync(senha, usuario.senha)
    if (!senhaCorreta) {
        return res.status(401).json({ erro: "E-mail ou senha incorretos." })
    }

    res.json({
        mensagem: "Login realizado com sucesso!",
        usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email }
    })
}

module.exports = { cadastrar, login }
