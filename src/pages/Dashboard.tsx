import React, { useEffect, useState } from 'react';
import { useStatsStore } from '@/store/statsStore';
import { StatCard, Card, EmptyState } from '@/components/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { formatCurrency, getCategoryIcon } from '@/utils/cn';
import { TrendingUp, Calendar, Target } from 'lucide-react';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

export const Dashboard: React.FC = () => {
  const { stats, isLoading, loadStats } = useStatsStore();
  const [dataInicial, setDataInicial] = useState('');
  const [dataFinal, setDataFinal] = useState('');

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-lg bg-slate-200 animate-shimmer" />
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <EmptyState
        icon="📊"
        title="Nenhum dado disponível"
        message="Comece adicionando suas despesas para ver as estatísticas"
      />
    );
  }

  const gastoPorCategoria = stats.gastoPorCategoria || {};
  const gastoPorParceiro = stats.gastoPorParceiro || {};
  const monthlyEvolution = Array.isArray(stats.monthlyEvolution) ? stats.monthlyEvolution : [];

  const firstMonth = monthlyEvolution[0]?.monthKey || '';
  const lastMonth = monthlyEvolution[monthlyEvolution.length - 1]?.monthKey || '';
  const startMonth = dataInicial || firstMonth;
  const endMonth = dataFinal || lastMonth;

  const filteredMonthlyEvolution = monthlyEvolution.filter((month) => {
    const isAfterStart = !startMonth || month.monthKey >= startMonth;
    const isBeforeEnd = !endMonth || month.monthKey <= endMonth;
    return isAfterStart && isBeforeEnd;
  });

  const pieData = Object.entries(gastoPorCategoria).map(([name, value]) => ({
    name,
    value,
  }));

  const barData = Object.entries(gastoPorCategoria).map(([name, value]) => ({
    name,
    valor: value,
  }));

  const lineData = filteredMonthlyEvolution.map((month) => ({
    month: month.month,
    gastos: Number(month.totalDespesas),
    valorLiquido: Number(month.saldo),
  }));

  const maxReferenceValue = Math.max(
    1,
    ...filteredMonthlyEvolution.flatMap((month) => [
      Number(month.totalReceitas),
      Number(month.totalDespesas),
      Math.abs(Number(month.saldo)),
    ])
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Receitas"
          value={formatCurrency(Number(stats.totalReceitas))}
          icon={<Calendar />}
          color="success"
        />
        <StatCard
          label="Despesas"
          value={formatCurrency(Number(stats.totalDespesas))}
          icon={<TrendingUp />}
          color="danger"
        />
        <StatCard
          label="Fixas / Mês"
          value={formatCurrency(Number(stats.totalFixas))}
          icon={<Target />}
          color="primary"
        />
        <StatCard
          label="Saldo"
          value={formatCurrency(Number(stats.saldo))}
          icon={<TrendingUp />}
          color={Number(stats.saldo) >= 0 ? 'success' : 'danger'}
        />
      </div>

      <Card className="border border-slate-200 bg-slate-50 p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-slate-900">Resumo mensal</h3>
              <p className="mt-2 text-slate-600">Visão rápida de evolução, parceiro e maiores dias de movimento.</p>
            </div>
            <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200">
              {Number(stats.previsaoFimDoMes) >= 0 ? 'Meta no azul' : 'Atenção no orçamento'}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="min-w-0 rounded-3xl bg-slate-100 p-4 ring-1 ring-slate-200">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Investido</p>
              <p className="mt-2 break-words text-lg font-semibold text-slate-900">{formatCurrency(Number(stats.totalInvestido))}</p>
            </div>
            <div className="min-w-0 rounded-3xl bg-slate-100 p-4 ring-1 ring-slate-200">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Receita evolução</p>
              <p className="mt-2 break-words text-lg font-semibold text-slate-900">{stats.evolucaoReceita}</p>
            </div>
            <div className="min-w-0 rounded-3xl bg-slate-100 p-4 ring-1 ring-slate-200">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Despesa evolução</p>
              <p className="mt-2 break-words text-lg font-semibold text-slate-900">{stats.evolucaoDespesa}</p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="min-w-0 rounded-3xl bg-white p-4 ring-1 ring-slate-200">
              <p className="mb-3 text-sm font-semibold text-slate-700">Gasto por parceiro</p>
              {Object.entries(gastoPorParceiro).map(([partner, value]) => (
                <div key={partner} className="flex min-w-0 items-center justify-between gap-3 border-b border-slate-200 py-2 last:border-b-0">
                  <span className="truncate text-sm text-slate-600">{partner}</span>
                  <span className="shrink-0 text-sm font-semibold text-slate-900">{formatCurrency(Number(value))}</span>
                </div>
              ))}
            </div>

            <div className="min-w-0 rounded-3xl bg-white p-4 ring-1 ring-slate-200">
              <p className="mb-3 text-sm font-semibold text-slate-700">Principais datas</p>
              <div className="flex min-w-0 items-center justify-between gap-3 border-b border-slate-200 py-2">
                <span className="text-sm text-slate-600">Maior gasto</span>
                <span className="shrink-0 text-sm font-semibold text-slate-900">{stats.highestExpenseDate}</span>
              </div>
              <div className="flex min-w-0 items-center justify-between gap-3 py-2">
                <span className="text-sm text-slate-600">Maior receita</span>
                <span className="shrink-0 text-sm font-semibold text-slate-900">{stats.highestRevenueDate}</span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-slate-100 p-4 ring-1 ring-slate-200">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-700">Filtro de data da evolução</p>
                <p className="mt-1 text-sm text-slate-500">Escolha o período para visualizar gastos e valor líquido por mês.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="text-sm text-slate-600">
                  <span className="mb-2 block font-medium">De</span>
                  <input
                    type="month"
                    min={firstMonth || undefined}
                    max={endMonth || lastMonth || undefined}
                    value={dataInicial}
                    onChange={(e) => setDataInicial(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                  />
                </label>
                <label className="text-sm text-slate-600">
                  <span className="mb-2 block font-medium">Até</span>
                  <input
                    type="month"
                    min={startMonth || firstMonth || undefined}
                    max={lastMonth || undefined}
                    value={dataFinal}
                    onChange={(e) => setDataFinal(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setDataInicial('');
                    setDataFinal('');
                  }}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-primary-300 hover:text-primary-600"
                >
                  Limpar filtro
                </button>
              </div>
            </div>

            <div className="mt-6 overflow-hidden">
              {lineData.length > 0 ? (
                <ResponsiveContainer width="100%" height={320}>
                  <LineChart data={lineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
                    <XAxis dataKey="month" stroke="#64748b" />
                    <YAxis stroke="#64748b" />
                    <Tooltip
                      formatter={(value) => formatCurrency(value as number)}
                      contentStyle={{
                        backgroundColor: '#f8fafc',
                        border: '1px solid #e2e8f0',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend wrapperStyle={{ paddingTop: 12 }} />
                    <Line
                      type="monotone"
                      dataKey="gastos"
                      name="Gastos"
                      stroke="#ef4444"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="valorLiquido"
                      name="Valor líquido"
                      stroke="#2563eb"
                      strokeWidth={3}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <p className="py-8 text-center text-slate-500">Nenhum mês encontrado no período selecionado.</p>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.18),_transparent_38%),linear-gradient(135deg,#f8fafc,#eef4ff)] px-5 py-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-[0.35em] text-primary-600">Timeline mensal</p>
                  <h4 className="mt-2 text-xl font-bold text-slate-900">Evolução nos últimos meses</h4>
                  <p className="mt-2 max-w-2xl text-sm text-slate-600">
                    Uma leitura mais visual para comparar receitas, gastos e resultado líquido de cada mês.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 text-slate-700 ring-1 ring-slate-200">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    Receitas
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 text-slate-700 ring-1 ring-slate-200">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                    Gastos
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 text-slate-700 ring-1 ring-slate-200">
                    <span className="h-2.5 w-2.5 rounded-full bg-primary-500" />
                    Valor líquido
                  </span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 p-5 lg:grid-cols-3">
              {filteredMonthlyEvolution.map((month) => {
                const receitas = Number(month.totalReceitas);
                const despesas = Number(month.totalDespesas);
                const saldo = Number(month.saldo);
                const receitasWidth = `${Math.max((receitas / maxReferenceValue) * 100, receitas > 0 ? 8 : 0)}%`;
                const despesasWidth = `${Math.max((despesas / maxReferenceValue) * 100, despesas > 0 ? 8 : 0)}%`;
                const saldoWidth = `${Math.max((Math.abs(saldo) / maxReferenceValue) * 100, Math.abs(saldo) > 0 ? 8 : 0)}%`;
                const saldoStyles = saldo >= 0
                  ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                  : 'bg-rose-50 text-rose-700 ring-rose-200';
                const saldoBarStyles = saldo >= 0
                  ? 'from-emerald-400 via-emerald-500 to-teal-500'
                  : 'from-rose-400 via-rose-500 to-orange-500';

                return (
                  <div
                    key={month.monthKey}
                    className="group min-w-0 rounded-[1.75rem] border border-slate-200 bg-slate-50/80 p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary-200 hover:bg-white hover:shadow-lg"
                  >
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">Mês</p>
                        <h5 className="mt-2 truncate text-xl font-bold text-slate-900">{month.month}</h5>
                      </div>
                      <span className={`shrink-0 rounded-full px-3 py-2 text-xs font-bold ring-1 ${saldoStyles}`}>
                        Líquido {formatCurrency(saldo)}
                      </span>
                    </div>

                    <div className="mt-5 space-y-4">
                      <div>
                        <div className="mb-2 flex min-w-0 items-center justify-between gap-3 text-sm">
                          <span className="font-medium text-slate-600">Receitas</span>
                          <span className="shrink-0 font-bold text-slate-900">{formatCurrency(receitas)}</span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-500 transition-all duration-500"
                            style={{ width: receitasWidth }}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="mb-2 flex min-w-0 items-center justify-between gap-3 text-sm">
                          <span className="font-medium text-slate-600">Gastos</span>
                          <span className="shrink-0 font-bold text-slate-900">{formatCurrency(despesas)}</span>
                        </div>
                        <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-rose-400 via-rose-500 to-orange-500 transition-all duration-500"
                            style={{ width: despesasWidth }}
                          />
                        </div>
                      </div>

                      <div className="rounded-2xl bg-white/90 p-3 ring-1 ring-slate-200">
                        <div className="mb-2 flex min-w-0 items-center justify-between gap-3 text-sm">
                          <span className="font-medium text-slate-600">Força do resultado</span>
                          <span className={`shrink-0 font-bold ${saldo >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {saldo >= 0 ? 'Positivo' : 'Negativo'}
                          </span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${saldoBarStyles} transition-all duration-500`}
                            style={{ width: saldoWidth }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="break-words leading-relaxed text-slate-700">{stats.insight}</p>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden p-6">
          <h3 className="mb-6 text-lg font-bold text-slate-900">Gastos por Categoria</h3>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip
                  formatter={(value) => formatCurrency(value as number)}
                  contentStyle={{
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="valor" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-8 text-center text-slate-500">Sem dados disponíveis</p>
          )}
        </Card>

        <Card className="overflow-hidden p-6">
          <h3 className="mb-6 text-lg font-bold text-slate-900">Distribuição de Gastos</h3>
          {pieData.length > 0 ? (
            <div className="space-y-5 overflow-hidden">
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={78}
                    innerRadius={34}
                    paddingAngle={2}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatCurrency(value as number)}
                    contentStyle={{
                      backgroundColor: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {pieData.map((item, index) => (
                  <div
                    key={item.name}
                    className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3"
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">{item.name}</p>
                      <p className="truncate text-sm text-slate-500">{formatCurrency(Number(item.value))}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="py-8 text-center text-slate-500">Sem dados disponíveis</p>
          )}
        </Card>
      </div>

      <Card className="overflow-hidden p-6">
        <h3 className="mb-6 text-lg font-bold text-slate-900">Resumo por Categoria</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(gastoPorCategoria).map(([category, value]) => (
            <div
              key={category}
              className="min-w-0 rounded-lg border border-slate-200 bg-slate-50 p-4 transition-colors hover:border-primary-300"
            >
              <div className="mb-2 flex min-w-0 items-center justify-between gap-3">
                <span className="shrink-0 text-2xl">{getCategoryIcon(category)}</span>
                <span className="truncate text-right text-xs font-semibold uppercase text-slate-600">{category}</span>
              </div>
              <p className="break-words text-lg font-bold text-primary-600">{formatCurrency(value)}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
