import React from 'react';
import { cn } from '@/utils/cn';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    { label, error, helperText, icon, className, id, ...props },
    ref
  ) => {
    const inputId = id || `input-${Math.random()}`;

    return (
      <div className="input-group">
        {label && (
          <label htmlFor={inputId} className="input-label">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'input-field',
              icon && 'pl-10',
              error && 'border-red-500 focus:ring-red-500'
            )}
            {...props}
          />
        </div>
        {error && <span className="form-error">{error}</span>}
        {!error && helperText && (
          <span className="text-xs text-slate-500 mt-1">{helperText}</span>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

// Select Component
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: Array<{ value: string; label: string }>;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    { label, error, helperText, options = [], className, id, ...props },
    ref
  ) => {
    const selectId = id || `select-${Math.random()}`;

    return (
      <div className="input-group">
        {label && (
          <label htmlFor={selectId} className="input-label">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={cn(
            'input-field',
            error && 'border-red-500 focus:ring-red-500'
          )}
          {...props}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {error && <span className="form-error">{error}</span>}
        {!error && helperText && (
          <span className="text-xs text-slate-500 mt-1">{helperText}</span>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';

// Textarea Component
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { label, error, helperText, className, id, ...props },
    ref
  ) => {
    const textareaId = id || `textarea-${Math.random()}`;

    return (
      <div className="input-group">
        {label && (
          <label htmlFor={textareaId} className="input-label">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={cn(
            'input-field resize-none',
            error && 'border-red-500 focus:ring-red-500'
          )}
          rows={4}
          {...props}
        />
        {error && <span className="form-error">{error}</span>}
        {!error && helperText && (
          <span className="text-xs text-slate-500 mt-1">{helperText}</span>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
