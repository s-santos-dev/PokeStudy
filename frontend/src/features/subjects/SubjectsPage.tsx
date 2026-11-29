import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  ArrowRight,
  BookOpen,
  FileText,
  Sparkles,
  Search,
} from 'lucide-react';
import { useAcademicStore } from '@/store/useAcademicStore';
import { Subject } from '@/types/domain';
import { Button } from '@/components/ui/Button';
import { SubjectIconBadge, SUBJECT_COLOR_THEMES } from '@/components/ui/SubjectBadge';
import { SubjectFormModal } from './SubjectFormModal';
import { formatDate, cn } from '@/utils/cn';

export const SubjectsPage: React.FC = () => {
  const {
    subjects,
    contents,
    activities,
    createSubject,
    updateSubject,
    deleteSubject,
  } = useAcademicStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredSubjects = subjects.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenCreate = () => {
    setEditingSubject(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (subject: Subject) => {
    setEditingSubject(subject);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 animate-enter">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Gerenciamento de Disciplinas
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Cadastre, edite e acesse os materiais de estudo de cada disciplina do seu curso.
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={handleOpenCreate}
        >
          Nova Disciplina
        </Button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-subtle flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="search"
            aria-label="Filtrar disciplinas por nome ou ementa"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrar disciplinas por nome ou ementa..."
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-300 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2 focus:border-brand-700"
          />
        </div>
        <div className="text-xs font-medium text-slate-600">
          Exibindo <strong className="text-slate-900">{filteredSubjects.length}</strong> de{' '}
          {subjects.length} disciplinas
        </div>
      </div>

      {/* Subjects Grid */}
      {filteredSubjects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">
            Nenhuma disciplina encontrada
          </h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            {searchQuery
              ? 'Nenhuma disciplina corresponde ao filtro digitado.'
              : 'Cadastre sua primeira disciplina para adicionar textos, anotações e PDFs de estudo.'}
          </p>
          {!searchQuery && (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={handleOpenCreate}
            >
              Criar Disciplina
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSubjects.map((subject) => {
            const subContents = contents.filter((c) => c.subjectId === subject.id);
            const subActivities = activities.filter(
              (a) => a.subjectId === subject.id
            );
            const theme = SUBJECT_COLOR_THEMES[subject.color];

            return (
              <div
                key={subject.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-subtle overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-all"
              >
                <div>
                  <div className={cn('h-1.5 w-full', theme.bar)} />
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-3">
                      <SubjectIconBadge
                        icon={subject.icon}
                        color={subject.color}
                        size="lg"
                      />

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(subject)}
                          title="Editar disciplina"
                          className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(subject.id)}
                          title="Excluir disciplina"
                          className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <h2 className="mt-4 text-lg font-bold text-slate-900">
                      {subject.name}
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {subject.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                        <FileText className="w-3.5 h-3.5 text-slate-500" />
                        {subContents.length} materiais
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-slate-700 bg-slate-100 px-2.5 py-1 rounded-lg">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        {subActivities.length} atividades
                      </span>
                    </div>
                  </div>
                </div>

                {/* Confirm Delete Inline Prompt or Footer */}
                {confirmDeleteId === subject.id ? (
                  <div className="px-6 py-4 bg-red-50 border-t border-red-200 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-red-900">
                      Excluir disciplina e materiais?
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Não
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          deleteSubject(subject.id);
                          setConfirmDeleteId(null);
                        }}
                      >
                        Excluir
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="px-6 py-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Criada em {formatDate(subject.createdAt)}
                    </span>
                    <Link to={`/app/subjects/${subject.id}`}>
                      <Button
                        variant="ghost"
                        size="sm"
                        rightIcon={<ArrowRight className="w-4 h-4" />}
                        className="text-brand-700 hover:bg-brand-50"
                      >
                        Materiais e Estudo
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <SubjectFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialSubject={editingSubject}
        onSave={(values) => {
          if (editingSubject) {
            updateSubject(editingSubject.id, values);
          } else {
            createSubject(values);
          }
        }}
      />
    </div>
  );
};
