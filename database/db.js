const Database = require("better-sqlite3")

const db = new Database("./database.db")

db.exec(`
    CREATE TABLE IF NOT EXISTS pecas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        codigo TEXT NOT NULL UNIQUE,
        nome TEXT NOT NULL,
        descricao TEXT,
        unidade TEXT DEFAULT 'un',
        estoque_minimo INTEGER DEFAULT 0,
        criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`)

db.exec(`
    CREATE TABLE IF NOT EXISTS inventario (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        peca_id INTEGER NOT NULL,
        quantidade_esperada REAL NOT NULL,
        quantidade_real REAL NOT NULL,
        divergencia REAL,
        estacao TEXT NOT NULL,
        responsavel TEXT,
        status TEXT DEFAULT 'ok',
        observacao TEXT,
        data_contagem DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (peca_id) REFERENCES pecas(id)
    )
`)

const seedPecas = [
    ["MOT-001", "Motor V6 3.0", "Motor principal linha premium", "un", 5],
    ["CAM-012", "Câmbio Automático 8v", "Câmbio ZF 8HP", "un", 3],
    ["SUS-034", "Amortecedor Dianteiro", "Amortecedor KYB dianteiro", "par", 10],
    ["FRE-007", "Disco de Freio", "Disco ventilado 330mm", "un", 20],
    ["ELE-022", "Chicote Elétrico Principal", "Feixe de cabos central", "un", 8],
    ["BAT-003", "Bateria 70Ah", "Bateria Moura 70Ah", "un", 6],
    ["INJ-015", "Bico Injetor", "Injetor Bosch GDI", "un", 24],
    ["TUR-008", "Turbina Compressor", "Turbo Garrett 300HP", "un", 4],
]

const insertPeca = db.prepare(`
    INSERT OR IGNORE INTO pecas (codigo, nome, descricao, unidade, estoque_minimo)
    VALUES (?, ?, ?, ?, ?)
`)

for (const p of seedPecas) {
    insertPeca.run(...p)
}

db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        senha TEXT NOT NULL,
        criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`)

module.exports = db
