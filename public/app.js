// Estado da aplicação
let currentUser = null;
let allGastos = [];

// ===== AUTENTICAÇÃO =====
document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const errorMsg = document.getElementById('errorMsg');

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    const data = await response.json();

    if (data.success) {
      currentUser = username;
      errorMsg.textContent = '';
      document.getElementById('loginContainer').style.display = 'none';
      document.getElementById('appContainer').style.display = 'block';
      document.getElementById('currentUser').textContent = `👤 ${username}`;
      
      // Definir data de hoje
      const today = new Date().toISOString().split('T')[0];
      document.getElementById('data').value = today;
      document.getElementById('editData').value = today;

      // Carregara dados
      await carregarGastos();
      await atualizarDashboard();
    } else {
      errorMsg.textContent = '❌ Usuário ou senha inválido';
    }
  } catch (error) {
    errorMsg.textContent = '❌ Erro ao conectar';
    console.error(error);
  }
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
  currentUser = null;
  allGastos = [];
  document.getElementById('loginContainer').style.display = 'flex';
  document.getElementById('appContainer').style.display = 'none';
  document.getElementById('loginForm').reset();
  document.getElementById('errorMsg').textContent = '';
});

// ===== ADICIONAR GASTO =====
document.getElementById('gastoForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const gasto = {
    descricao: document.getElementById('descricao').value,
    valor: parseFloat(document.getElementById('valor').value),
    categoria: document.getElementById('categoria').value,
    data: document.getElementById('data').value
  };

  try {
    const response = await fetch('/api/gastos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: currentUser, ...gasto })
    });

    if (response.ok) {
      document.getElementById('gastoForm').reset();
      const today = new Date().toISOString().split('T')[0];
      document.getElementById('data').value = today;
      
      await carregarGastos();
      await atualizarDashboard();
    }
  } catch (error) {
    console.error('Erro ao adicionar gasto:', error);
  }
});

// ===== CARREGAR GASTOS =====
async function carregarGastos() {
  try {
    const response = await fetch(`/api/gastos/${currentUser}`);
    allGastos = await response.json();
    exibirGastos(allGastos);
  } catch (error) {
    console.error('Erro ao carregar gastos:', error);
  }
}

// ===== EXIBIR GASTOS =====
function exibirGastos(gastos) {
  const gastosList = document.getElementById('gastosList');

  if (gastos.length === 0) {
    gastosList.innerHTML = '<p class="empty-msg">Nenhum gasto registrado</p>';
    return;
  }

  gastosList.innerHTML = gastos.map(gasto => `
    <div class="gasto-item" onclick="abrirEdicao(${gasto.id})">
      <div class="gasto-info">
        <div class="gasto-descricao">${gasto.descricao}</div>
        <div>
          <span class="gasto-categoria">${gasto.categoria}</span>
          <span class="gasto-data">${formatarData(gasto.data)}</span>
        </div>
      </div>
      <div class="gasto-valor">R$ ${gasto.valor.toFixed(2)}</div>
    </div>
  `).join('');
}

// ===== ATUALIZAR DASHBOARD =====
async function atualizarDashboard() {
  try {
    const response = await fetch(`/api/stats/${currentUser}`);
    const stats = await response.json();

    document.getElementById('total30').textContent = `R$ ${stats.totalUltimos30dias}`;
    document.getElementById('mediaGasto').textContent = `R$ ${stats.mediaGastoPorDia}`;
    document.getElementById('previsao').textContent = `R$ ${stats.previsaoProximoMes}`;

    exibirCategorias(stats.gastoPorCategoria);
    desenharGrafico(stats.gastoPorCategoria);
  } catch (error) {
    console.error('Erro ao atualizar dashboard:', error);
  }
}

// ===== EXIBIR CATEGORIAS =====
function exibirCategorias(categorias) {
  const categoryList = document.getElementById('categoryList');
  
  if (Object.keys(categorias).length === 0) {
    categoryList.innerHTML = '<p class="empty-msg">Sem gastos para exibir</p>';
    return;
  }

  categoryList.innerHTML = Object.entries(categorias)
    .sort((a, b) => b[1] - a[1])
    .map(([categoria, valor]) => `
      <div class="category-item">
        <strong>${categoria}</strong>
        <span>R$ ${valor.toFixed(2)}</span>
      </div>
    `).join('');
}

// ===== DESENHAR GRÁFICO =====
function desenharGrafico(categorias) {
  const canvas = document.getElementById('categoryChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const labels = Object.keys(categorias);
  const valores = Object.values(categorias);

  // Limpar canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (valores.length === 0) return;

  // Cores
  const cores = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#00f2fe', '#43e97b', '#fa709a'];
  
  // Desenhar gráfico de barras
  const maxValor = Math.max(...valores);
  const larguraBarra = canvas.width / (labels.length * 2);
  
  labels.forEach((label, idx) => {
    const valor = valores[idx];
    const altura = (valor / maxValor) * (canvas.height * 0.8);
    const x = (idx + 0.5) * (canvas.width / labels.length);
    const y = canvas.height - altura - 30;

    // Barra
    ctx.fillStyle = cores[idx % cores.length];
    ctx.fillRect(x - larguraBarra / 2, y, larguraBarra, altura);

    // Texto do valor
    ctx.fillStyle = '#333';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`R$ ${valor.toFixed(0)}`, x, y - 5);

    // Label
    ctx.font = 'bold 12px Arial';
    ctx.save();
    ctx.translate(x, canvas.height - 10);
    ctx.rotate(-Math.PI / 4);
    ctx.textAlign = 'right';
    ctx.fillText(label, 0, 0);
    ctx.restore();
  });
}

// ===== FILTRO POR MÊS =====
document.getElementById('filterMonth').addEventListener('change', (e) => {
  const mes = e.target.value;

  if (!mes) {
    exibirGastos(allGastos);
    return;
  }

  const gastosFiltrados = allGastos.filter(gasto => {
    return gasto.data.startsWith(mes);
  });

  exibirGastos(gastosFiltrados);
});

document.getElementById('clearFilterBtn').addEventListener('click', () => {
  document.getElementById('filterMonth').value = '';
  exibirGastos(allGastos);
});

// ===== EDIÇÃO DE GASTOS =====
function abrirEdicao(id) {
  const gasto = allGastos.find(g => g.id === id);
  if (!gasto) return;

  document.getElementById('editId').value = gasto.id;
  document.getElementById('editDescricao').value = gasto.descricao;
  document.getElementById('editValor').value = gasto.valor;
  document.getElementById('editCategoria').value = gasto.categoria;
  document.getElementById('editData').value = gasto.data;

  document.getElementById('editModal').style.display = 'block';
}

document.querySelector('.close').addEventListener('click', () => {
  document.getElementById('editModal').style.display = 'none';
});

window.addEventListener('click', (e) => {
  const modal = document.getElementById('editModal');
  if (e.target === modal) {
    modal.style.display = 'none';
  }
});

document.getElementById('editForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const id = document.getElementById('editId').value;
  const dados = {
    descricao: document.getElementById('editDescricao').value,
    valor: parseFloat(document.getElementById('editValor').value),
    categoria: document.getElementById('editCategoria').value,
    data: document.getElementById('editData').value
  };

  try {
    const response = await fetch(`/api/gastos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados)
    });

    if (response.ok) {
      document.getElementById('editModal').style.display = 'none';
      await carregarGastos();
      await atualizarDashboard();
    }
  } catch (error) {
    console.error('Erro ao atualizar gasto:', error);
  }
});

document.getElementById('deleteBtn').addEventListener('click', async () => {
  const id = document.getElementById('editId').value;
  
  if (!confirm('Tem certeza que deseja deletar este gasto?')) return;

  try {
    const response = await fetch(`/api/gastos/${id}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      document.getElementById('editModal').style.display = 'none';
      await carregarGastos();
      await atualizarDashboard();
    }
  } catch (error) {
    console.error('Erro ao deletar gasto:', error);
  }
});

// ===== UTILITÁRIOS =====
function formatarData(data) {
  const date = new Date(data + 'T00:00:00');
  return date.toLocaleDateString('pt-BR');
}

// Ajustar canvas responsivo
function ajustarCanvas() {
  const canvas = document.getElementById('categoryChart');
  if (canvas) {
    canvas.width = canvas.parentElement.offsetWidth - 40;
    canvas.height = 250;
  }
}

window.addEventListener('resize', () => {
  ajustarCanvas();
  if (currentUser) atualizarDashboard();
});

// Inicializar ao carregar
ajustarCanvas();
