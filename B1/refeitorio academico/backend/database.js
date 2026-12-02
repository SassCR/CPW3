
const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const caminhoBanco = path.join(__dirname, 'refeitorio.db')

const db = new sqlite3.Database(caminhoBanco, (erro) => {
    if (erro) {
        console.log('Erro ao conectar ao banco:', erro.message)
    } else {
        console.log('Banco de dados conectado!')
    }
})

db.run('PRAGMA foreign_keys = ON')

db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        tipo_usuario TEXT NOT NULL
        CHECK(tipo_usuario IN ('ALUNO', 'NUTRICIONISTA', 'ADMIN')),
        google_id TEXT
    )
`)

db.run(`
    CREATE TABLE IF NOT EXISTS cardapio (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome_refeicao TEXT NOT NULL,
        descricao TEXT,
        data_refeicao TEXT NOT NULL,
        horario TEXT NOT NULL,
        categoria TEXT,
        alergenos TEXT,
        tags_dieta TEXT
    )
`)

db.run(`
    ALTER TABLE cardapio ADD COLUMN tags_dieta TEXT
`, (erro) => {
    if (erro && !erro.message.includes('duplicate column name')) {
        console.log('Erro ao adicionar tags de dieta:', erro.message)
    }
})

db.run(`
    CREATE TABLE IF NOT EXISTS reservas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        cardapio_id INTEGER NOT NULL,
        status TEXT DEFAULT 'CONFIRMADA',
        data_reserva TEXT DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
        FOREIGN KEY (cardapio_id) REFERENCES cardapio(id)
    )
`)

db.run(`
    CREATE TABLE IF NOT EXISTS avaliacoes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL,
        cardapio_id INTEGER NOT NULL,
        nota INTEGER NOT NULL CHECK(nota BETWEEN 1 AND 5),
        comentario TEXT,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
        FOREIGN KEY (cardapio_id) REFERENCES cardapio(id)
    )
`)

db.run(`
    ALTER TABLE usuarios ADD COLUMN saldo REAL DEFAULT 0
`, (erro) => {
    if (erro && !erro.message.includes('duplicate column name')) {
        console.log('Erro ao adicionar saldo:', erro.message)
    }
})

module.exports = db
