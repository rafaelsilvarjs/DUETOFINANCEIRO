import React, { useState, useEffect } from 'react';
import { useGastosStore } from '@/store/gastosStore';
import { useStatsStore } from '@/store/statsStore';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import { Card, EmptyState, AlertCard } from '@/components/Card';
import { formatCurrency, formatDate, getCategoryColor, getCategoryIcon } from '@/utils/cn';
import { CATEGORIAS } from '@/constants';
import type { Gasto, Categoria } from '@/types';
import { Trash2, Edit3, Plus, Search } from 'lucide-react';

export const GastosPage: React.FC = () => {
  const { user } = useAuthStore();
  const { gastos, isLoading, error, loadGastos, addGasto, updateGasto, deleteGasto, filtroMes, setFiltroMes } = useGastosStore();
  const { loadStats } = useStatsStore();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    descricao: '',
    valor: '',
    categoria: 'Alimentação' as Categoria,
    tipo: 'Despesa' as 'Despesa' | 'Receita',
    fixa: false,
    data: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    loadGastos();
  }, [loadGastos]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.username || !formData.descricao || !formData.valor) return;

    const payload = {
      username: user.username,
      descricao: formData.descricao,
      valor: Number(formData.valor),
      categoria: formData.categoria,
      tipo: formData.tipo,
      fixa: formData.fixa,
      data: formData.data,
    };

    if (editingId) {
      await updateGasto(editingId, {
        descricao: payload.descricao,
        valor: payload.valor,
        categoria: payload.categoria,
        tipo: payload.tipo,
        fixa: payload.fixa,
        data: payload.data,
      });
      setEditingId(null);
    } else {
      await addGasto(payload);
    }

    setFormData({
      descricao: '',
      valor: '',
      categoria: 'Alimentação',
      tipo: 'Despesa',
      fixa: false,
      data: new Date().toISOString().split('T')[0],
    });
    setShowForm(false);
    await loadStats();
  };

  const handleEdit = (gasto: Gasto) => {
    setFormData({
      descricao: gasto.descricao,
      valor: gasto.valor.toString(),
      categoria: gasto.categoria,
      tipo: gasto.tipo,
      fixa: gasto.fixa,
      data: gasto.data,
    });
    setEditingId(gasto.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Tem certeza que deseja deletar este gasto?')) return;
    await deleteGasto(id);
    await loadStats();
  };

  const filteredGastos = gastos
    .filter((g) => {
      const matchesMes = !filtroMes || g.data.startsWith(filtroMes);
      const matchesSearch = g.descricao.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesMes && matchesSearch;
    })
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());

  return (
    <div className="space-y-6">
      {error && (
        <AlertCard type="error" message={error} />
      )}

      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Meus Gastos</h2>
          <p className="text-slate-600 mt-1">Total de {gastos.length} gastos registrados</p>
        </div>
        <Button
          variant="primary"
          size="lg"
          leftIcon={<Plus size={20} />}
          onClick={() => {
            setShowForm(!showForm);
            setEditingId(null);
            setFormData({
              descricao: '',
              valor: '',
              categoria: 'Alimentação',
              tipo: 'Despesa',
              fixa: false,
              data: new Date().toISOString().split('T')[0],
            });
          }}
        >
          {showForm ? 'Cancelar' : 'Novo Gasto'}
        </Button>
      </div>

      {/* Form */}
      {showForm && (
        <Card className="p-6 border-2 border-primary-200 bg-primary-50">
          <h3 className="text-lg font-bold text-slate-900 mb-6">
            {editingId ? 'Editar Gasto' : 'Adicionar Novo Gasto'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Select
                label="Tipo"
                value={formData.tipo}
                onChange={(e) => setFormData({ ...formData, tipo: e.target.value as 'Despesa' | 'Receita' })}
                options={[
                  { value: 'Despesa', label: 'Despesa' },
                  { value: 'Receita', label: 'Receita' },
                ]}
              />
              <Input
                label="Descrição"
                value={formData.descricao}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                placeholder="Ex: Supermercado ou Salário"
                required
              />
              <Input
                label="Valor (R$)"
                type="number"
                step="0.01"
                value={formData.valor}
                onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                placeholder="0.00"
                required
              />
              <Select
                label="Categoria"
                value={formData.categoria}
                onChange={(e) => setFormData({ ...formData, categoria: e.target.value as Categoria })}
                options={CATEGORIAS.map(cat => ({ value: cat, label: cat }))}
              />
              <Input
                label="Data"
                type="date"
                value={formData.data}
                onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                required
              />
              {formData.tipo === 'Despesa' && (
                <label className="flex items-center gap-3 mt-4 sm:mt-0 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={formData.fixa}
                    onChange={(e) => setFormData({ ...formData, fixa: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                  />
                  Despesa fixa
                </label>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button type="submit" variant="primary" isLoading={isLoading}>
                {editingId ? 'Atualizar' : 'Adicionar'}
              </Button>
              {editingId && (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setEditingId(null);
                    setShowForm(false);
                  }}
                >
                  Cancelar Edição
                </Button>
              )}
            </div>
          </form>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3.5 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Buscar por descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        <input
          type="month"
          value={filtroMes || ''}
          onChange={(e) => setFiltroMes(e.target.value || null)}
          className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
        {(filtroMes || searchTerm) && (
          <Button
            variant="secondary"
            onClick={() => {
              setFiltroMes(null);
              setSearchTerm('');
            }}
          >
            Limpar Filtros
          </Button>
        )}
      </div>

      {/* Lista de Gastos */}
      {filteredGastos.length === 0 ? (
        <EmptyState
          icon="💸"
          title="Nenhum gasto encontrado"
          message={searchTerm || filtroMes ? "Tente ajustar seus filtros" : "Comece adicionando seu primeiro gasto"}
          action={!searchTerm && !filtroMes ? { label: 'Novo Gasto', onClick: () => setShowForm(true) } : undefined}
        />
      ) : (
        <div className="space-y-3">
          {filteredGastos.map((gasto) => (
            <Card key={gasto.id} className="p-4 hover:shadow-lg transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{getCategoryIcon(gasto.categoria)}</span>
                    <div>
                      <h4 className="font-semibold text-slate-900">{gasto.descricao}</h4>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600 mt-1">
                        <span className={`badge ${gasto.tipo === 'Receita' ? 'bg-green-100 text-green-800 border-green-300' : 'bg-orange-100 text-orange-800 border-orange-300'} px-2.5 py-1 rounded-full text-xs font-semibold border`}>
                          {gasto.tipo}
                        </span>
                        <span className={`badge ${getCategoryColor(gasto.categoria)} px-2.5 py-1 rounded-full text-xs font-semibold border`}>
                          {gasto.categoria}
                        </span>
                        {gasto.fixa && gasto.tipo === 'Despesa' && (
                          <span className="badge bg-slate-100 text-slate-700 border-slate-200 px-2.5 py-1 rounded-full text-xs font-semibold border">
                            Fixa
                          </span>
                        )}
                        <span>{formatDate(gasto.data)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary-600">{formatCurrency(gasto.valor)}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Edit3 size={16} />}
                      onClick={() => handleEdit(gasto)}
                    >
                      Editar
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      leftIcon={<Trash2 size={16} />}
                      onClick={() => handleDelete(gasto.id)}
                    >
                      Deletar
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
