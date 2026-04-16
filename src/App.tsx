import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { LoginPage } from '@/pages/LoginPage';
import { Header } from '@/components/Header';
import { Dashboard } from '@/pages/Dashboard';
import { GastosPage } from '@/pages/GastosPage';

type Tab = 'dashboard' | 'gastos';

function App() {
  const { isAuthenticated } = useAuthStore();
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Header />

      {/* Navigation Tabs */}
      <nav className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8 h-14">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`h-full px-4 border-b-2 transition-colors font-semibold text-sm ${
                activeTab === 'dashboard'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              📊 Dashboard
            </button>
            <button
              onClick={() => setActiveTab('gastos')}
              className={`h-full px-4 border-b-2 transition-colors font-semibold text-sm ${
                activeTab === 'gastos'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              💳 Gastos
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'gastos' && <GastosPage />}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-sm text-slate-600">
          <p>© 2024 DuetoFinanceiro. Controle de gastos para casais.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
