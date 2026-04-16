import React from 'react';
import { cn } from '@/utils/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  noPadding?: boolean;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, noPadding = false, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'card',
        !noPadding && 'p-6',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);

Card.displayName = 'Card';

// StatCard Component
interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: {
    direction: 'up' | 'down';
    value: number;
  };
  color?: 'primary' | 'success' | 'warning' | 'danger';
}

const colorClasses = {
  primary: 'border-l-primary-500 bg-gradient-to-br from-primary-50 to-primary-100',
  success: 'border-l-success bg-gradient-to-br from-green-50 to-green-100',
  warning: 'border-l-warning bg-gradient-to-br from-yellow-50 to-yellow-100',
  danger: 'border-l-accent bg-gradient-to-br from-red-50 to-red-100',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  trend,
  color = 'primary',
}) => (
  <Card className={cn('border-l-4 overflow-hidden p-4', colorClasses[color])}>
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className="stat-label text-slate-700">{label}</p>
        <p className="stat-value text-2xl text-slate-900">{value}</p>
        {trend && (
          <div className={cn('text-sm font-semibold mt-2', trend.direction === 'up' ? 'text-success' : 'text-accent')}>
            {trend.direction === 'up' ? '↑' : '↓'} {trend.value}%
          </div>
        )}
      </div>
      {icon && (
        <div className="text-2xl opacity-25">
          {icon}
        </div>
      )}
    </div>
  </Card>
);

// AlertCard Component
interface AlertCardProps {
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  onClose?: () => void;
}

const alertColors = {
  success: 'bg-green-50 border-green-200 text-green-800',
  error: 'bg-red-50 border-red-200 text-red-800',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
};

export const AlertCard: React.FC<AlertCardProps> = ({
  type,
  title,
  message,
  onClose,
}) => (
  <div className={cn('rounded-lg border-l-4 p-4', alertColors[type])}>
    <div className="flex items-start justify-between">
      <div>
        {title && <h3 className="font-semibold">{title}</h3>}
        <p className="text-sm">{message}</p>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="ml-4 font-semibold hover:opacity-70"
        >
          ✕
        </button>
      )}
    </div>
  </div>
);

// Empty State Component
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  message,
  action,
}) => (
  <Card className="text-center py-12">
    {icon && <div className="text-6xl mb-4 opacity-30">{icon}</div>}
    <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
    <p className="text-slate-600 mb-6">{message}</p>
    {action && (
      <button onClick={action.onClick} className="btn btn-primary">
        {action.label}
      </button>
    )}
  </Card>
);
