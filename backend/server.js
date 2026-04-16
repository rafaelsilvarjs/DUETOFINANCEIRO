const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const db = require('./database');
const { createBackup, startAutoBackup } = require('./backup');

const app = express();
const PORT = 4000;

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));

db.initialize();
const backupInterval = startAutoBackup();

const USERS = {
  RAFAEL: 'Yasmin14.',
  AMANDA: 'Yasmin14.',
};

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Usuario e senha sao obrigatorios' });
  }

  if (USERS[username] && USERS[username] === password) {
    return res.json({ success: true, username });
  }

  return res.status(401).json({ success: false, message: 'Usuario ou senha invalido' });
});

app.post('/api/gastos', (req, res) => {
  const { username, descricao, valor, categoria, tipo, fixa, data } = req.body;

  if (!username || !descricao || !valor || !categoria || !tipo || !data) {
    return res.status(400).json({ error: 'Dados incompletos' });
  }

  if (typeof valor !== 'number' || valor < 0) {
    return res.status(400).json({ error: 'Valor deve ser um numero positivo' });
  }

  db.addGasto(username, descricao, valor, categoria, tipo, Boolean(fixa), data, (err, id) => {
    if (err) {
      console.error('Erro ao adicionar lancamento:', err);
      return res.status(500).json({ error: 'Erro ao adicionar lancamento' });
    }
    res.json({ success: true, id });
  });
});

app.get('/api/gastos', (req, res) => {
  db.getGastos((err, gastos) => {
    if (err) {
      console.error('Erro ao buscar lancamentos:', err);
      return res.status(500).json({ error: 'Erro ao buscar lancamentos' });
    }
    res.json(gastos);
  });
});

app.put('/api/gastos/:id', (req, res) => {
  const { id } = req.params;
  const { descricao, valor, categoria, tipo, fixa, data } = req.body;

  if (!descricao || !valor || !categoria || !tipo || !data) {
    return res.status(400).json({ error: 'Dados incompletos' });
  }

  if (typeof valor !== 'number' || valor < 0) {
    return res.status(400).json({ error: 'Valor deve ser um numero positivo' });
  }

  db.updateGasto(id, descricao, valor, categoria, tipo, Boolean(fixa), data, (err) => {
    if (err) {
      console.error('Erro ao atualizar lancamento:', err);
      return res.status(500).json({ error: 'Erro ao atualizar lancamento' });
    }
    res.json({ success: true });
  });
});

app.delete('/api/gastos/:id', (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ error: 'ID e obrigatorio' });
  }

  db.deleteGasto(id, (err) => {
    if (err) {
      console.error('Erro ao deletar gasto:', err);
      return res.status(500).json({ error: 'Erro ao deletar gasto' });
    }
    res.json({ success: true });
  });
});

app.get('/api/stats', (req, res) => {
  db.getGastos((err, gastos) => {
    if (err) {
      console.error('Erro ao buscar estatisticas:', err);
      return res.status(500).json({ error: 'Erro ao buscar estatisticas' });
    }

    res.json(calcularEstatisticas(gastos));
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.post('/api/backup', async (req, res) => {
  try {
    const backupFile = await createBackup('manual');
    res.json({ success: true, backupFile });
  } catch (error) {
    console.error('Erro ao criar backup manual:', error);
    res.status(500).json({ success: false, error: 'Erro ao criar backup manual' });
  }
});

function getMonthKey(dateString) {
  const date = new Date(dateString);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${date.getFullYear()}-${month}`;
}

function formatMonthLabel(monthKey) {
  const [year, month] = monthKey.split('-');
  return `${month}/${year}`;
}

function formatChange(current, previous) {
  if (previous === 0) {
    return current === 0 ? '0%' : '-';
  }
  const change = ((current - previous) / previous) * 100;
  return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
}

function calcularEstatisticas(gastos) {
  const agora = new Date();
  const fimMes = new Date(agora.getFullYear(), agora.getMonth() + 1, 0);

  const currentMonthKey = getMonthKey(agora.toISOString());
  const previousMonth = new Date(agora.getFullYear(), agora.getMonth() - 1, 1);
  const previousMonthKey = getMonthKey(previousMonth.toISOString());

  const monthTotals = {};
  const despesasPorCategoria = {};
  const gastoPorParceiro = {};
  const receitaPorParceiro = {};

  let totalReceitas = 0;
  let totalDespesas = 0;
  let totalFixas = 0;
  let totalInvestido = 0;
  let highestExpense = null;
  let highestRevenue = null;

  gastos.forEach((lancamento) => {
    const monthKey = getMonthKey(lancamento.data);
    if (!monthTotals[monthKey]) {
      monthTotals[monthKey] = { receitas: 0, despesas: 0, saldo: 0 };
    }

    if (lancamento.tipo === 'Receita') {
      monthTotals[monthKey].receitas += lancamento.valor;
      monthTotals[monthKey].saldo += lancamento.valor;
      receitaPorParceiro[lancamento.usuario] = (receitaPorParceiro[lancamento.usuario] || 0) + lancamento.valor;

      if (!highestRevenue || lancamento.valor > highestRevenue.valor) {
        highestRevenue = lancamento;
      }
    } else {
      monthTotals[monthKey].despesas += lancamento.valor;
      monthTotals[monthKey].saldo -= lancamento.valor;
      gastoPorParceiro[lancamento.usuario] = (gastoPorParceiro[lancamento.usuario] || 0) + lancamento.valor;
      despesasPorCategoria[lancamento.categoria] = (despesasPorCategoria[lancamento.categoria] || 0) + lancamento.valor;

      if (lancamento.fixa) {
        totalFixas += lancamento.valor;
      }

      if (lancamento.categoria === 'Investimento') {
        totalInvestido += lancamento.valor;
      }

      if (!highestExpense || lancamento.valor > highestExpense.valor) {
        highestExpense = lancamento;
      }
    }

    if (monthKey === currentMonthKey) {
      if (lancamento.tipo === 'Receita') {
        totalReceitas += lancamento.valor;
      } else {
        totalDespesas += lancamento.valor;
      }
    }
  });

  const diasPassados = agora.getDate();
  const diasRestantes = fimMes.getDate() - diasPassados;
  const mediaDespesaPorDia = diasPassados > 0 ? totalDespesas / diasPassados : 0;
  const previsaoDespesaProximoMes = (mediaDespesaPorDia * 30).toFixed(2);
  const saldo = totalReceitas - totalDespesas;
  const previsaoFimDoMes = diasRestantes > 0 ? saldo - mediaDespesaPorDia * diasRestantes : saldo;
  const metaDiariaSegura = diasRestantes > 0 ? Math.max(saldo / diasRestantes, 0) : 0;

  const currentMonthData = monthTotals[currentMonthKey] || { receitas: 0, despesas: 0, saldo: 0 };
  const previousMonthData = monthTotals[previousMonthKey] || { receitas: 0, despesas: 0, saldo: 0 };

  const monthlyEvolution = Object.keys(monthTotals)
    .sort()
    .slice(-4)
    .map((monthKey) => ({
      monthKey,
      month: formatMonthLabel(monthKey),
      totalReceitas: monthTotals[monthKey].receitas.toFixed(2),
      totalDespesas: monthTotals[monthKey].despesas.toFixed(2),
      saldo: monthTotals[monthKey].saldo.toFixed(2),
    }));

  const insight = (() => {
    if (totalReceitas === 0) {
      return 'Ainda nao ha receita registrada este mes. Adicione sua renda para obter previsoes mais precisas.';
    }

    if (previsaoFimDoMes >= 0) {
      return `Otimo trabalho! Seguindo o ritmo atual, voce deve terminar o mes com cerca de R$ ${previsaoFimDoMes.toFixed(2)} no caixa.`;
    }

    return `Atencao: com o ritmo atual de gastos, voce ficara R$ ${Math.abs(previsaoFimDoMes).toFixed(2)} no vermelho ate o fim do mes.`;
  })();

  return {
    totalReceitas: totalReceitas.toFixed(2),
    totalDespesas: totalDespesas.toFixed(2),
    saldo: saldo.toFixed(2),
    totalFixas: totalFixas.toFixed(2),
    totalInvestido: totalInvestido.toFixed(2),
    mediaGastoPorDia: mediaDespesaPorDia.toFixed(2),
    previsaoProximoMes: previsaoDespesaProximoMes,
    previsaoFimDoMes: previsaoFimDoMes.toFixed(2),
    metaDiariaSegura: metaDiariaSegura.toFixed(2),
    evolucaoReceita: formatChange(currentMonthData.receitas, previousMonthData.receitas),
    evolucaoDespesa: formatChange(currentMonthData.despesas, previousMonthData.despesas),
    highestExpenseDate: highestExpense ? highestExpense.data : '-',
    highestRevenueDate: highestRevenue ? highestRevenue.data : '-',
    gastoPorParceiro: Object.fromEntries(
      Object.entries(gastoPorParceiro).map(([user, total]) => [user, total.toFixed(2)])
    ),
    receitaPorParceiro: Object.fromEntries(
      Object.entries(receitaPorParceiro).map(([user, total]) => [user, total.toFixed(2)])
    ),
    monthlyEvolution,
    insight,
    gastoPorCategoria: despesasPorCategoria,
    totalGastos: gastos.length,
    totalLancamentos: gastos.filter((g) => getMonthKey(g.data) === currentMonthKey).length,
  };
}

app.use((err, req, res, next) => {
  console.error('Erro nao tratado:', err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Rota nao encontrada' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log('Backups automaticos em data/backups');
});

process.on('SIGINT', () => {
  clearInterval(backupInterval);
  process.exit(0);
});

process.on('SIGTERM', () => {
  clearInterval(backupInterval);
  process.exit(0);
});

module.exports = app;
