import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<React.PropsWithChildren<{}>, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Erro de renderização:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-100 text-slate-900 flex items-center justify-center px-4 py-12">
          <div className="max-w-xl rounded-3xl border border-red-200 bg-white p-8 shadow-xl">
            <h1 className="text-2xl font-bold text-red-700 mb-4">Ocorreu um erro</h1>
            <p className="text-slate-700 mb-6">A aplicação encontrou um problema ao carregar. Atualize a página ou verifique o console do navegador.</p>
            <pre className="rounded-lg bg-slate-100 p-4 text-sm text-slate-800 overflow-x-auto">{this.state.error?.message}</pre>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
