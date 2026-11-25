import React from 'react';
import {
  BookOpen,
  Code2,
  Cpu,
  Calculator,
  FlaskConical,
  Globe,
  LucideIcon,
} from 'lucide-react';
import { SubjectColorKey, SubjectIconKey } from '@/types/domain';
import { cn } from '@/utils/cn';

export const SUBJECT_ICON_MAP: Record<SubjectIconKey, LucideIcon> = {
  book: BookOpen,
  code: Code2,
  cpu: Cpu,
  calculator: Calculator,
  flask: FlaskConical,
  globe: Globe,
};

export const SUBJECT_COLOR_THEMES: Record<
  SubjectColorKey,
  {
    bg: string;
    text: string;
    border: string;
    bar: string;
    label: string;
  }
> = {
  blue: {
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
    bar: 'bg-blue-600',
    label: 'Azul Acadêmico',
  },
  emerald: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    bar: 'bg-emerald-600',
    label: 'Verde Esmeralda',
  },
  amber: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    bar: 'bg-amber-500',
    label: 'Âmbar Solar',
  },
  rose: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    bar: 'bg-rose-600',
    label: 'Vermelho Rubi',
  },
  indigo: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    bar: 'bg-indigo-600',
    label: 'Índigo Profundo',
  },
  teal: {
    bg: 'bg-teal-50',
    text: 'text-teal-700',
    border: 'border-teal-200',
    bar: 'bg-teal-600',
    label: 'Turquesa Técnico',
  },
};

interface SubjectIconBadgeProps {
  icon: SubjectIconKey;
  color: SubjectColorKey;
  size?: 'sm' | 'md' | 'lg';
}

export const SubjectIconBadge: React.FC<SubjectIconBadgeProps> = ({
  icon,
  color,
  size = 'md',
}) => {
  const IconComponent = SUBJECT_ICON_MAP[icon] || BookOpen;
  const theme = SUBJECT_COLOR_THEMES[color] || SUBJECT_COLOR_THEMES.blue;

  const sizeClass =
    size === 'sm'
      ? 'w-9 h-9 rounded-lg'
      : size === 'lg'
      ? 'w-12 h-12 rounded-2xl'
      : 'w-10 h-10 rounded-xl';

  const iconSize = size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';

  return (
    <div
      className={cn(
        'inline-flex items-center justify-center border shrink-0',
        theme.bg,
        theme.text,
        theme.border,
        sizeClass
      )}
    >
      <IconComponent className={iconSize} />
    </div>
  );
};
