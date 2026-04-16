const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, '../data');
const dbPath = path.join(dataDir, 'gastos.db');

// Criar diretório data se não existir
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('❌ Erro ao conectar ao banco de dados:', err);
  } else {
    console.log('✅ Conectado ao banco de dados SQLite');
  }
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
      tipo TEXT NOT NULL DEFAULT 'Despesa',
      fixa INTEGER NOT NULL DEFAULT 0,
      data TEXT NOT NULL,
      criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
      atualizado_em DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('❌ Erro ao criar tabela:', err);
    } else {
      console.log('✅ Tabela de gastos inicializada com sucesso');
    }

    db.all(`PRAGMA table_info(gastos)`, (schemaErr, rows) => {
      if (schemaErr) {
        console.error('❌ Erro ao verificar esquema da tabela gastos:', schemaErr);
        return;
      }

      const columns = rows.map((row) => row.name);
      if (!columns.includes('tipo')) {
        db.run(`ALTER TABLE gastos ADD COLUMN tipo TEXT NOT NULL DEFAULT 'Despesa'`, (alterErr) => {
          if (alterErr) {
            console.error('❌ Erro ao adicionar coluna tipo:', alterErr);
          } else {
            console.log('✅ Coluna tipo adicionada à tabela gastos');
          }
        });
      }
      if (!columns.includes('fixa')) {
        db.run(`ALTER TABLE gastos ADD COLUMN fixa INTEGER NOT NULL DEFAULT 0`, (alterErr) => {
          if (alterErr) {
            console.error('❌ Erro ao adicionar coluna fixa:', alterErr);
          } else {
            console.log('✅ Coluna fixa adicionada à tabela gastos');
          }
        });
      }
    });
  });

  // Criar índices para melhor performance
  db.run(`CREATE INDEX IF NOT EXISTS idx_usuario ON gastos(usuario)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_data ON gastos(data)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_tipo ON gastos(tipo)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_fixa ON gastos(fixa)`);
};

// Adicionar gasto
exports.addGasto = (usuario, descricao, valor, categoria, tipo, fixa, data, callback) => {
  db.run(
    `INSERT INTO gastos (usuario, descricao, valor, categoria, tipo, fixa, data) 
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [usuario, descricao, valor, categoria, tipo, fixa ? 1 : 0, data],
    function(err) {
      callback(err, this.lastID);
    }
  );
};

// Obter gastos globais
exports.getGastos = (callback) => {
  db.all(
    `SELECT * FROM gastos 
     ORDER BY data DESC, criado_em DESC`,
    [],
    (err, rows) => {
      callback(err, rows || []);
    }
  );
};

// Atualizar gasto
exports.updateGasto = (id, descricao, valor, categoria, tipo, fixa, data, callback) => {
  db.run(
    `UPDATE gastos 
     SET descricao = ?, valor = ?, categoria = ?, tipo = ?, fixa = ?, data = ?, atualizado_em = CURRENT_TIMESTAMP
     WHERE id = ?`,
    [descricao, valor, categoria, tipo, fixa ? 1 : 0, data, id],
    callback
  );
};

// Deletar gasto
exports.deleteGasto = (id, callback) => {
  db.run(`DELETE FROM gastos WHERE id = ?`, [id], callback);
};

// Obter gasto por ID
exports.getGastoById = (id, callback) => {
  db.get(
    `SELECT * FROM gastos WHERE id = ?`,
    [id],
    (err, row) => {
      callback(err, row);
    }
  );
};

// Obter estatísticas por período
exports.getStatsByPeriod = (startDate, endDate, callback) => {
  db.all(
    `SELECT * FROM gastos 
     WHERE data BETWEEN ? AND ? 
     ORDER BY data DESC`,
    [startDate, endDate],
    (err, rows) => {
      callback(err, rows || []);
    }
  );
};

module.exports = exports;
