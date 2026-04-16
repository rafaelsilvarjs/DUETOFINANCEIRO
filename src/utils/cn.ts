import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(date + 'T00:00:00'));
}

export function getMonthYear(date: string): string {
  const [year, month] = date.split('-');
  return `${month}/${year}`;
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    'Alimentação': 'bg-orange-100 text-orange-800 border-orange-300',
    'Transporte': 'bg-blue-100 text-blue-800 border-blue-300',
    'Saúde': 'bg-red-100 text-red-800 border-red-300',
    'Moradia': 'bg-purple-100 text-purple-800 border-purple-300',
    'Entretenimento': 'bg-pink-100 text-pink-800 border-pink-300',
    'Educação': 'bg-green-100 text-green-800 border-green-300',
    'Salário': 'bg-emerald-100 text-emerald-800 border-emerald-300',
    'Investimento': 'bg-cyan-100 text-cyan-800 border-cyan-300',
    'Outros': 'bg-gray-100 text-gray-800 border-gray-300',
  };
  return colors[category] || colors['Outros'];
}

export function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    'Alimentação': '🍔',
    'Transporte': '🚗',
    'Saúde': '🏥',
    'Moradia': '🏠',
    'Entretenimento': '🎬',
    'Educação': '📚',
    'Salário': '💼',
    'Investimento': '📈',
    'Outros': '📦',
  };
  return icons[category] || '📦';
}
