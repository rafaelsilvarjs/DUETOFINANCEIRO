import React, { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/Button';
import { Input, Select } from '@/components/Input';
import { AlertCard } from '@/components/Card';
import { LogIn } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, isLoading, error, clearError } = useAuthStore();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(username, password);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-12">
      <div className="relative w-full max-w-xl">
        <div className="absolute -left-10 top-10 h-40 w-40 rounded-full bg-slate-800/70 blur-3xl" />
        <div className="absolute -right-10 bottom-10 h-40 w-40 rounded-full bg-slate-700/60 blur-3xl" />

        <div className="relative rounded-[2rem] border border-slate-800 bg-slate-900/95 p-8 shadow-2xl shadow-slate-950/50">
          <div className="flex items-center gap-4 rounded-3xl bg-slate-800/90 px-5 py-4 text-white shadow-sm shadow-slate-950/20 mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-600 text-2xl shadow-md shadow-primary-500/20">
              💸
            </div>
            <div>
              <h1 className="text-3xl font-bold">DuetoFinanceiro</h1>
              <p className="text-sm text-slate-300">Controle de gastos perfeito para casais</p>
            </div>
          </div>

          {error && (
            <AlertCard type="error" message={error} onClose={clearError} />
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <Select
              label="Usuário"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              options={[
                { value: '', label: 'Selecione um usuário' },
                { value: 'RAFAEL', label: 'RAFAEL' },
                { value: 'AMANDA', label: 'AMANDA' },
              ]}
              required
            />

            <Input
              label="Senha"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite sua senha"
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              leftIcon={<LogIn size={18} />}
              className="w-full"
            >
              {isLoading ? 'Conectando...' : 'Entrar'}
            </Button>
          </form>

        </div>
      </div>
    </div>
  );
};
