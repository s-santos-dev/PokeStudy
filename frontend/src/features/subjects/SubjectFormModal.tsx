import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import {
  SUBJECT_COLOR_THEMES,
  SUBJECT_ICON_MAP,
} from '@/components/ui/SubjectBadge';
import {
  Subject,
  SubjectColorKey,
  SubjectIconKey,
} from '@/types/domain';
import { cn } from '@/utils/cn';

const subjectSchema = z.object({
  name: z
    .string()
    .min(3, 'O nome da disciplina deve ter pelo menos 3 caracteres.')
    .max(80, 'Máximo de 80 caracteres.'),
  description: z
    .string()
    .min(10, 'Descreva brevemente a ementa ou foco da disciplina (mín. 10 caracteres).')
    .max(240, 'Máximo de 240 caracteres.'),
  color: z.enum(['blue', 'emerald', 'amber', 'rose', 'indigo', 'teal']),
  icon: z.enum(['book', 'code', 'cpu', 'calculator', 'flask', 'globe']),
});

type SubjectFormValues = z.infer<typeof subjectSchema>;

interface SubjectFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (values: SubjectFormValues) => void;
  initialSubject?: Subject | null;
}

const COLOR_KEYS: SubjectColorKey[] = [
  'blue',
  'emerald',
  'amber',
  'rose',
  'indigo',
  'teal',
];

const ICON_KEYS: { key: SubjectIconKey; label: string }[] = [
  { key: 'book', label: 'Teoria' },
  { key: 'code', label: 'Código' },
  { key: 'cpu', label: 'Hardware' },
  { key: 'calculator', label: 'Exatas' },
  { key: 'flask', label: 'Ciência' },
  { key: 'globe', label: 'Humanas' },
];

export const SubjectFormModal: React.FC<SubjectFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialSubject,
}) => {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<SubjectFormValues>({
    resolver: zodResolver(subjectSchema),
    values: initialSubject
      ? {
          name: initialSubject.name,
          description: initialSubject.description,
          color: initialSubject.color,
          icon: initialSubject.icon,
        }
      : {
          name: '',
          description: '',
          color: 'blue',
          icon: 'book',
        },
  });

  const selectedColor = watch('color');
  const selectedIcon = watch('icon');

  const handleFormSubmit = (values: SubjectFormValues) => {
    onSave(values);
    reset();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialSubject ? 'Editar Disciplina' : 'Nova Disciplina'}
      description="Defina os dados e a identidade visual da disciplina acadêmica."
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
        <Input
          label="Nome da disciplina"
          placeholder="Ex: Banco de Dados Relacionais"
          error={errors.name?.message}
          {...register('name')}
        />

        <Textarea
          label="Descrição / Ementa resumida"
          rows={3}
          placeholder="Ex: Modelagem relacional, normalização, álgebra relacional, indexação B-Tree e SQL avançado."
          error={errors.description?.message}
          {...register('description')}
        />

        {/* Color Selector */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-800">
            Cor de identificação
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {COLOR_KEYS.map((colorKey) => {
              const theme = SUBJECT_COLOR_THEMES[colorKey];
              const isSelected = selectedColor === colorKey;
              return (
                <button
                  key={colorKey}
                  type="button"
                  onClick={() => setValue('color', colorKey)}
                  className={cn(
                    'flex flex-col items-center gap-1.5 p-2 rounded-xl border text-xs font-medium transition-all',
                    isSelected
                      ? 'border-slate-900 ring-2 ring-slate-900/10 bg-slate-50'
                      : 'border-slate-200 hover:border-slate-300'
                  )}
                >
                  <span className={cn('w-5 h-5 rounded-full', theme.bar)} />
                  <span className="text-[11px] text-slate-700">
                    {theme.label.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Icon Selector */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-800">
            Ícone da disciplina
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {ICON_KEYS.map(({ key, label }) => {
              const IconComp = SUBJECT_ICON_MAP[key];
              const isSelected = selectedIcon === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setValue('icon', key)}
                  className={cn(
                    'flex flex-col items-center gap-1 p-2.5 rounded-xl border text-xs font-medium transition-all',
                    isSelected
                      ? 'border-brand-600 bg-brand-50 text-brand-700 ring-2 ring-brand-600/15'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  )}
                >
                  <IconComp className="w-4 h-4" />
                  <span className="text-[11px]">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="primary">
            {initialSubject ? 'Salvar Alterações' : 'Criar Disciplina'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
