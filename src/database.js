const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../data/gastos.db');

// Criar diretório data se não existir
const fs = require('fs');
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) console.error('Erro ao conectar ao DB:', err);
});

// Inicializar banco de dados
exports.initialize = () => {
  db.run(`
    CREATE TABLE IF NOT EXISTS gastos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario TEXT NOT NULL,
      descricao TEXT NOT NULL,
      valor REAL NOT NULL,
      categoria TEXT NOT NULL,
      data TEXT NOT NULL,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) console.error('Erro ao criar tabela:', err);
    else console.log('✅ Tabela de gastos inicializada');
  });
};

// Adicionar gasto
exports.addGasto = (usuario, descricao, valor, categoria, data, callback) => {
  db.run(
    `INSERT INTO gastos (usuario, descricao, valor, categoria, data) 
     VALUES (?, ?, ?, ?, ?)`,
    [usuario, descricao, valor, categoria, data],
    function(err) {
      callback(err, this.lastID);
    }
  );
};

// Obter gastos do usuário
exports.getGastos = (usuario, callback) => {
  db.all(
    `SELECT * FROM gastos WHERE usuario = ? ORDER BY data DESC`,
    [usuario],
    (err, rows) => {
      callback(err, rows || []);
    }
  );
};

// Atualizar gasto
exports.updateGasto = (id, descricao, valor, categoria, data, callback) => {
  db.run(
    `UPDATE gastos SET descricao = ?, valor = ?, categoria = ?, data = ? 
     WHERE id = ?`,
    [descricao, valor, categoria, data, id],
    callback
  );
};

// Deletar gasto
exports.deleteGasto = (id, callback) => {
  db.run(`DELETE FROM gastos WHERE id = ?`, [id], callback);
};

module.exports = exports;
