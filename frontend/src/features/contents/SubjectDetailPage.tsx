import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  FileText,
  StickyNote,
  FileUp,
  Pencil,
  Trash2,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import { useAcademicStore } from '@/store/useAcademicStore';
import { StudyContent, StudyContentType } from '@/types/domain';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { SubjectIconBadge } from '@/components/ui/SubjectBadge';
import { formatDate, cn } from '@/utils/cn';

export const SubjectDetailPage: React.FC = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();

  const {
    subjects,
    contents,
    activities,
    createContent,
    updateContent,
    deleteContent,
  } = useAcademicStore();

  const subject = subjects.find((s) => s.id === subjectId);
  const subjectContents = contents.filter((c) => c.subjectId === subjectId);
  const subjectActivities = activities.filter((a) => a.subjectId === subjectId);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<StudyContentType>('text');
  const [editingContent, setEditingContent] = useState<StudyContent | null>(null);
  const [viewingContent, setViewingContent] = useState<StudyContent | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [topicsInput, setTopicsInput] = useState('');
  const [selectedPdfFile, setSelectedPdfFile] = useState<{
    name: string;
    sizeKb: number;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  if (!subject) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
        <p className="text-lg font-bold text-slate-900">
          Disciplina não encontrada
        </p>
        <Link to="/app/subjects">
          <Button variant="primary">Voltar para Disciplinas</Button>
        </Link>
      </div>
    );
  }

  const openCreateModal = (type: StudyContentType) => {
    setEditingContent(null);
    setActiveTab(type);
    setTitle('');
    setBody('');
    setTopicsInput('');
    setSelectedPdfFile(null);
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (content: StudyContent) => {
    setEditingContent(content);
    setActiveTab(content.type);
    setTitle(content.title);
    setBody(content.body);
    setTopicsInput(content.keyTopics.join(', '));
    setSelectedPdfFile(
      content.fileName
        ? { name: content.fileName, sizeKb: content.fileSizeKb || 100 }
        : null
    );
    setFormError(null);
    setIsModalOpen(true);
  };

  const handlePdfFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf');

    if (!isPdf) {
      setFormError('Selecione apenas arquivos válidos no formato .PDF.');
      e.target.value = '';
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setFormError('O arquivo PDF não pode ultrapassar 20 MB.');
      e.target.value = '';
      return;
    }

    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    setSelectedPdfFile({ name: file.name, sizeKb });
    if (!title.trim()) {
      setTitle(file.name.replace(/\.pdf$/i, ''));
    }
    if (!body.trim()) {
      setBody(
        `Arquivo PDF (${file.name}) anexado localmente no navegador para referência de estudo. Adicione abaixo os tópicos-chave ou resumo da apostila para orientar as questões simuladas.`
      );
    }
  };

  const handleSaveContent = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (title.trim().length < 3) {
      setFormError('Informe um título com pelo menos 3 caracteres.');
      return;
    }

    if (activeTab === 'pdf' && !selectedPdfFile && !editingContent?.fileName) {
      setFormError('Selecione um arquivo .PDF válido do seu dispositivo.');
      return;
    }

    if (body.trim().length < 10) {
      setFormError(
        'Insira pelo menos 10 caracteres de conteúdo ou resumo para servir de referência às atividades.'
      );
      return;
    }

    const parsedTopics = topicsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingContent) {
      updateContent(editingContent.id, {
        title: title.trim(),
        body: body.trim(),
        keyTopics:
          parsedTopics.length > 0 ? parsedTopics : editingContent.keyTopics,
      });
    } else {
      createContent({
        subjectId: subject.id,
        title: title.trim(),
        type: activeTab,
        body: body.trim(),
        fileName: selectedPdfFile?.name,
        fileSizeKb: selectedPdfFile?.sizeKb,
        keyTopics: parsedTopics,
      });
    }

    setIsModalOpen(false);
  };

  const getTypeBadge = (type: StudyContentType) => {
    switch (type) {
      case 'text':
        return {
          label: 'Conteúdo Textual',
          icon: FileText,
          cls: 'bg-blue-50 text-blue-700 border-blue-200',
        };
      case 'note':
        return {
          label: 'Anotação de Aula',
          icon: StickyNote,
          cls: 'bg-amber-50 text-amber-800 border-amber-200',
        };
      case 'pdf':
        return {
          label: 'Arquivo PDF Local',
          icon: FileUp,
          cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        };
    }
  };

  return (
    <div className="space-y-6 animate-enter">
      {/* Breadcrumb */}
      <div>
        <Link
          to="/app/subjects"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para Disciplinas</span>
        </Link>
      </div>

      {/* Subject Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-subtle flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <SubjectIconBadge icon={subject.icon} color={subject.color} size="lg" />
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {subject.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl">
              {subject.description}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span>{subjectContents.length} materiais cadastrados</span>
              <span>•</span>
              <span>{subjectActivities.length} atividades geradas</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<FileText className="w-4 h-4" />}
            onClick={() => openCreateModal('text')}
          >
            + Texto / Resumo
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<StickyNote className="w-4 h-4" />}
            onClick={() => openCreateModal('note')}
          >
            + Anotação
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<FileUp className="w-4 h-4" />}
            onClick={() => openCreateModal('pdf')}
          >
            + Anexar PDF
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Sparkles className="w-4 h-4" />}
            onClick={() =>
              navigate(`/app/activities/new?subjectId=${subject.id}`)
            }
          >
            Gerar Atividade
          </Button>
        </div>
      </div>

      {/* Materials Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Materiais e Conteúdos de Estudo
        </h2>

        {subjectContents.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
            <p className="text-base font-bold text-slate-900">
              Nenhum material cadastrado nesta disciplina
            </p>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              Adicione um resumo textual, anotação de aula ou arquivo PDF para servir de base na geração de questões.
            </p>
            <div className="flex justify-center gap-2 pt-2">
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => openCreateModal('text')}
              >
                Adicionar Conteúdo Textual
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {subjectContents.map((content) => {
              const badge = getTypeBadge(content.type);
              const BadgeIcon = badge.icon;

              return (
                <div
                  key={content.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border',
                          badge.cls
                        )}
                      >
                        <BadgeIcon className="w-3.5 h-3.5" />
                        {badge.label}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingContent(content)}
                          title="Visualizar material completo"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(content)}
                          title="Editar material"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteContent(content.id)}
                          title="Excluir material"
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-slate-900">
                      {content.title}
                    </h3>

                    {content.fileName && (
                      <p className="mt-1 text-xs font-mono text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg inline-block">
                        Arquivo: {content.fileName} ({content.fileSizeKb} KB)
                      </p>
                    )}

                    <p className="mt-2 text-xs text-slate-600 line-clamp-3 leading-relaxed whitespace-pre-line">
                      {content.body}
                    </p>

                    {content.keyTopics.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {content.keyTopics.map((topic, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-500">
                      Atualizado em {formatDate(content.updatedAt)}
                    </span>

                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Sparkles className="w-3.5 h-3.5" />}
                      className="text-brand-700 hover:bg-brand-50"
                      onClick={() =>
                        navigate(
                          `/app/activities/new?subjectId=${subject.id}&contentId=${content.id}`
                        )
                      }
                    >
                      Praticar este conteúdo
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal to Add / Edit Study Content */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          editingContent
            ? 'Editar Material de Estudo'
            : 'Adicionar Material de Estudo'
        }
        description={`Vincular material à disciplina ${subject.name}`}
      >
        <form onSubmit={handleSaveContent} className="space-y-4">
          {!editingContent && (
            <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-xl">
              {(
                [
                  { key: 'text', label: 'Texto Teórico' },
                  { key: 'note', label: 'Anotação' },
                  { key: 'pdf', label: 'Arquivo PDF' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'py-2 text-xs font-bold rounded-lg transition-all',
                    activeTab === tab.key
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}

          {formError && (
            <div
              className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium flex items-start gap-2"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {activeTab === 'pdf' && (
            <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 space-y-2.5">
              <label className="block text-xs font-bold text-slate-800">
                Selecionar arquivo PDF (.pdf até 20 MB)
              </label>
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={handlePdfFileChange}
                className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-brand-600 file:text-white hover:file:bg-brand-700 cursor-pointer"
              />
              {selectedPdfFile && (
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="truncate">
                    {selectedPdfFile.name} ({selectedPdfFile.sizeKb} KB validado)
                  </span>
                </div>
              )}
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Sobre o PDF: o arquivo é validado e seus metadados ficam associados ao material. O texto do documento não é extraído automaticamente; informe um resumo ou ementa para servir de base às questões.
              </p>
            </div>
          )}

          <Input
            label="Título do material"
            placeholder="Ex: Aula 04 - Árvores Balanceadas AVL"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <Textarea
            label={
              activeTab === 'pdf'
                ? 'Resumo ou ementa do PDF (usado como base nas questões simuladas)'
                : 'Conteúdo / Anotações de estudo'
            }
            rows={5}
            placeholder="Cole ou digite aqui os conceitos, fórmulas e definições importantes..."
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />

          <Input
            label="Conceitos-chave separados por vírgula (opcional)"
            placeholder="Ex: Árvore AVL, Fator de Balanceamento, Rotação Dupla"
            value={topicsInput}
            onChange={(e) => setTopicsInput(e.target.value)}
          />

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              {editingContent ? 'Salvar Alterações' : 'Salvar Material'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal to View Material Full Text */}
      <Modal
        isOpen={Boolean(viewingContent)}
        onClose={() => setViewingContent(null)}
        title={viewingContent?.title || 'Material de Estudo'}
        description={`Registrado em ${
          viewingContent ? formatDate(viewingContent.createdAt) : ''
        }`}
      >
        {viewingContent && (
          <div className="space-y-4">
            {viewingContent.fileName && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-mono text-emerald-900">
                Arquivo PDF vinculado: {viewingContent.fileName} (
                {viewingContent.fileSizeKb} KB)
              </div>
            )}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 whitespace-pre-line leading-relaxed">
              {viewingContent.body}
            </div>
            {viewingContent.keyTopics.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {viewingContent.keyTopics.map((t, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setViewingContent(null)}
              >
                Fechar
              </Button>
              <Button
                variant="primary"
                leftIcon={<Sparkles className="w-4 h-4" />}
                onClick={() => {
                  const id = viewingContent.id;
                  setViewingContent(null);
                  navigate(
                    `/app/activities/new?subjectId=${subject.id}&contentId=${id}`
                  );
                }}
              >
                Gerar Atividade deste Material
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
