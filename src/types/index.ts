// Tipos para Gastos
export type TipoLancamento = 'Despesa' | 'Receita';

export interface Gasto {
  id: number;
  usuario: string;
  descricao: string;
  valor: number;
  categoria: Categoria;
  tipo: TipoLancamento;
  fixa: boolean;
  data: string;
  criado_em: string;
}

export type Categoria = 
  | 'Alimentação'
  | 'Transporte'
  | 'Saúde'
  | 'Moradia'
  | 'Entretenimento'
  | 'Educação'
  | 'Salário'
  | 'Investimento'
  | 'Outros';

export interface CreateGastoDTO {
  username: string;
  descricao: string;
  valor: number;
  categoria: Categoria;
  tipo: TipoLancamento;
  fixa: boolean;
  data: string;
}

export interface UpdateGastoDTO {
  descricao: string;
  valor: number;
  categoria: Categoria;
  tipo: TipoLancamento;
  fixa: boolean;
  data: string;
}

// Tipos para Autenticação
export interface LoginPayload {
  username: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  username?: string;
  message?: string;
}

export interface User {
  username: string;
}

// Tipos para Estatísticas
export interface Statistics {
  totalReceitas: string;
  totalDespesas: string;
  saldo: string;
  totalFixas: string;
  totalInvestido: string;
  mediaGastoPorDia: string;
  previsaoProximoMes: string;
  previsaoFimDoMes: string;
  metaDiariaSegura: string;
  evolucaoReceita: string;
  evolucaoDespesa: string;
  highestExpenseDate: string;
  highestRevenueDate: string;
  gastoPorParceiro: Record<string, string>;
  receitaPorParceiro: Record<string, string>;
  monthlyEvolution: Array<{
    monthKey: string;
    month: string;
    totalReceitas: string;
    totalDespesas: string;
    saldo: string;
  }>;
  insight: string;
  gastoPorCategoria: Record<Categoria, number>;
  totalGastos: number;
  totalLancamentos: number;
}

// Tipos para Estado
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface GastosState {
  gastos: Gasto[];
  isLoading: boolean;
  error: string | null;
  filtroMes: string | null;
}

export interface StatisticsState {
  stats: Statistics | null;
  isLoading: boolean;
  error: string | null;
}
