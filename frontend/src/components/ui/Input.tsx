import React, { useId } from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || props.name || `input-${generatedId}`;
    const messageId = `${inputId}-message`;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-slate-800"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(
            'w-full h-10 px-3.5 rounded-xl border bg-white text-sm text-slate-900 placeholder:text-slate-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
            error
              ? 'border-red-400 focus:border-red-700 focus-visible:ring-red-700'
              : 'border-slate-300 hover:border-slate-400 focus:border-brand-700 focus-visible:ring-brand-700',
            'disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed',
            className
          )}
          {...props}
        />
        {error ? (
          <p id={messageId} className="text-xs font-medium text-red-700" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p id={messageId} className="text-xs text-slate-700">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    const generatedId = useId();
    const textareaId = id || props.name || `textarea-${generatedId}`;
    const messageId = `${textareaId}-message`;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={textareaId}
            className="block text-sm font-medium text-slate-800"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || hint ? messageId : undefined}
          className={cn(
            'w-full p-3.5 rounded-xl border bg-white text-sm text-slate-900 placeholder:text-slate-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
            error
              ? 'border-red-400 focus:border-red-700 focus-visible:ring-red-700'
              : 'border-slate-300 hover:border-slate-400 focus:border-brand-700 focus-visible:ring-brand-700',
            'disabled:bg-slate-100 disabled:text-slate-500',
            className
          )}
          {...props}
        />
        {error ? (
          <p id={messageId} className="text-xs font-medium text-red-700" role="alert">
            {error}
          </p>
        ) : hint ? (
          <p id={messageId} className="text-xs text-slate-700">{hint}</p>
        ) : null}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
