import React from 'react';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/Button';
import { LogOut, BarChart3 } from 'lucide-react';

export const Header: React.FC = () => {
  const { user, logout } = useAuthStore();

  return (
    <header className="bg-white shadow-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600">
              <span className="text-xl">💰</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">DuetoFinanceiro</h1>
              <p className="text-xs text-slate-500">Controle financeiro a dois</p>
            </div>
          </div>

          {/* Center - Stats */}
          <div className="hidden md:flex items-center gap-8">
            <div className="flex flex-col items-center">
              <BarChart3 size={20} className="text-primary-600 mb-1" />
              <span className="text-xs font-semibold text-slate-700">Dashboard</span>
            </div>
          </div>

          {/* Right - User & Logout */}
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-sm font-semibold text-slate-900">{user?.username}</div>
              <div className="text-xs text-slate-500">Conectado</div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<LogOut size={16} />}
              onClick={logout}
            >
              Sair
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};
