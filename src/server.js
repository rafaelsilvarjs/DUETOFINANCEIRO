const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../public')));

// Inicializar banco de dados
db.initialize();

// ===== AUTENTICAÇÃO =====
const USERS = {
  'RAFAEL': 'Yasmin14.',
  'AMANDA': 'Yasmin14.'
};

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (USERS[username] && USERS[username] === password) {
    res.json({ success: true, username });
  } else {
    res.status(401).json({ success: false, message: 'Usuário ou senha inválido' });
  }
});

// ===== DESPESAS =====

// Adicionar despesa
app.post('/api/gastos', (req, res) => {
  const { username, descricao, valor, categoria, data } = req.body;

  if (!username || !descricao || !valor || !categoria || !data) {
    return res.status(400).json({ error: 'Dados incompletos' });
  }

  db.addGasto(username, descricao, valor, categoria, data, (err, id) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true, id });
  });
});

// Obter gastos do usuário
app.get('/api/gastos/:username', (req, res) => {
  const { username } = req.params;

  db.getGastos(username, (err, gastos) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(gastos);
  });
});

// Editar gasto
app.put('/api/gastos/:id', (req, res) => {
  const { id } = req.params;
  const { descricao, valor, categoria, data } = req.body;

  db.updateGasto(id, descricao, valor, categoria, data, (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true });
  });
});

// Deletar gasto
app.delete('/api/gastos/:id', (req, res) => {
  const { id } = req.params;

  db.deleteGasto(id, (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true });
  });
});

// Obter estatísticas e previsão
app.get('/api/stats/:username', (req, res) => {
  const { username } = req.params;

  db.getGastos(username, (err, gastos) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const stats = calcularEstatisticas(gastos);
    res.json(stats);
  });
});

// Função para calcular estatísticas e previsão
function calcularEstatisticas(gastos) {
  const agora = new Date();
  const trintaDiasAtras = new Date(agora.getTime() - 30 * 24 * 60 * 60 * 1000);

  const gastosUltimos30 = gastos.filter(g => new Date(g.data) >= trintaDiasAtras);
  const gastosPorCategoria = {};

  let totalMes = 0;
  gastosUltimos30.forEach(gasto => {
    totalMes += gasto.valor;
    gastosPorCategoria[gasto.categoria] = (gastosPorCategoria[gasto.categoria] || 0) + gasto.valor;
  });

  // Previsão: média de gastos por dia nos últimos 30 dias
  const diasComGastos = new Set(gastosUltimos30.map(g => g.data.substring(0, 10))).size || 1;
  const mediaGastoPorDia = totalMes / diasComGastos;
  const previsaoMesProximo = mediaGastoPorDia * 30;

  return {
    totalUltimos30dias: totalMes.toFixed(2),
    mediaGastoPorDia: mediaGastoPorDia.toFixed(2),
    previsaoProximoMes: previsaoMesProximo.toFixed(2),
    gastoPorCategoria: gastosPorCategoria,
    totalGastos: gastos.length
  };
}

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
