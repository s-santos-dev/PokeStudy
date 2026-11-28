import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  FileText,
  Sparkles,
  Award,
  CheckCircle2,
  Plus,
  ArrowRight,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useAcademicStore } from '@/store/useAcademicStore';
import { useGamificationStore } from '@/store/useGamificationStore';
import { usePokemonStore } from '@/store/usePokemonStore';
import { PokemonCompanionCard } from '@/components/pokemon/PokemonCompanionCard';
import { SubjectIconBadge } from '@/components/ui/SubjectBadge';
import { Button } from '@/components/ui/Button';
import { SubjectFormModal } from '@/features/subjects/SubjectFormModal';
import { getDifficultyLabel } from '@/utils/gamification';
import { formatDate } from '@/utils/cn';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { subjects, contents, activities, createSubject } = useAcademicStore();
  const { totalXp } = useGamificationStore();
  const { companion, getSpecies } = usePokemonStore();

  const [isNewSubjectOpen, setIsNewSubjectOpen] = useState(false);

  const species = getSpecies();

  const completedActivities = activities.filter((a) => a.status === 'completed');
  const totalQuestionsAnswered = completedActivities.reduce(
    (sum, a) => sum + a.totalQuestions,
    0
  );
  const totalCorrectAnswers = completedActivities.reduce(
    (sum, a) => sum + a.correctCount,
    0
  );
  const accuracyRate =
    totalQuestionsAnswered > 0
      ? Math.round((totalCorrectAnswers / totalQuestionsAnswered) * 100)
      : 0;

  return (
    <div className="space-y-8 animate-enter">
      {/* Top Page Title & Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Painel Acadêmico
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Gerencie suas disciplinas, pratique com questões geradas por IA em nuvem e evolua seu Pokémon.
          </p>
        </div>

        {/* Quick Actions Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => setIsNewSubjectOpen(true)}
          >
            Nova Disciplina
          </Button>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<FileText className="w-4 h-4" />}
            onClick={() =>
              navigate(
                subjects[0]
                  ? `/app/subjects/${subjects[0].id}`
                  : '/app/subjects'
              )
            }
          >
            Adicionar Conteúdo
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Sparkles className="w-4 h-4" />}
            onClick={() => navigate('/app/activities/new')}
          >
            Gerar Atividade
          </Button>
        </div>
      </div>

      {/* Pokémon Companion Section */}
      {species && (
        <section aria-label="Companheiro Pokémon">
          <PokemonCompanionCard
            species={species}
            nickname={companion?.nickname}
            totalXp={totalXp}
          />
        </section>
      )}

      {/* Academic Metrics Grid */}
      <section
        aria-label="Indicadores Acadêmicos"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Total de Disciplinas</span>
            <BookOpen className="w-4 h-4 text-brand-600" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
            {subjects.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {contents.length} materiais cadastrados
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Atividades Realizadas</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
            {completedActivities.length}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {totalQuestionsAnswered} questões respondidas
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Taxa de Acertos</span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
            {accuracyRate}%
          </p>
          <p className="mt-1 text-xs text-slate-600">
            {totalCorrectAnswers} respostas corretas
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">XP Acumulado</span>
            <Award className="w-4 h-4 text-brand-600" />
          </div>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono">
            {totalXp} XP
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Sincronizado no banco de dados
          </p>
        </div>
      </section>

      {/* Main Split: Subjects + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Subjects Area */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Suas Disciplinas
              </h2>
              <p className="text-xs text-slate-600">
                Acesse uma disciplina para gerenciar materiais ou gerar listas de exercícios
              </p>
            </div>
            <Link
              to="/app/subjects"
              className="text-xs font-bold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
            >
              <span>Ver todas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {subjects.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-800">
                Nenhuma disciplina cadastrada ainda
              </p>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                Comece adicionando sua primeira matéria do semestre para organizar conteúdos e gerar atividades.
              </p>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => setIsNewSubjectOpen(true)}
              >
                Cadastrar Primeira Disciplina
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {subjects.map((subject) => {
                const subContentsCount = contents.filter(
                  (c) => c.subjectId === subject.id
                ).length;
                const subActivitiesCount = activities.filter(
                  (a) => a.subjectId === subject.id
                ).length;

                return (
                  <div
                    key={subject.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle flex flex-col justify-between hover:border-slate-300 transition-all"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <SubjectIconBadge
                          icon={subject.icon}
                          color={subject.color}
                        />
                        <span className="text-[11px] font-medium text-slate-500">
                          {formatDate(subject.createdAt)}
                        </span>
                      </div>

                      <h3 className="mt-3.5 text-base font-bold text-slate-900 line-clamp-1">
                        {subject.name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {subject.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
                        <span>{subContentsCount} materiais</span>
                        <span>•</span>
                        <span>{subActivitiesCount} atividades</span>
                      </div>

                      <Link
                        to={`/app/subjects/${subject.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
                      >
                        <span>Acessar</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Activities Area */}
        <section className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Atividades Recentes
              </h2>
              <p className="text-xs text-slate-600">
                Continue listas em andamento ou revise seus resultados
              </p>
            </div>
            <Link
              to="/app/activities/new"
              className="text-xs font-bold text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nova</span>
            </Link>
          </div>

          {activities.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-800">
                Nenhuma atividade gerada
              </p>
              <p className="text-xs text-slate-600">
                Gere sua primeira atividade com IA a partir de um conteúdo de estudo.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/app/activities/new')}
              >
                Gerar Atividade
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.slice(0, 5).map((activity) => {
                const subject = subjects.find(
                  (s) => s.id === activity.subjectId
                );
                const isCompleted = activity.status === 'completed';
                const scorePercent =
                  activity.totalQuestions > 0
                    ? Math.round(
                        (activity.correctCount / activity.totalQuestions) * 100
                      )
                    : 0;

                return (
                  <div
                    key={activity.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 shadow-subtle flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={
                            isCompleted
                              ? 'px-2 py-0.5 text-[11px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'px-2 py-0.5 text-[11px] font-bold rounded-full bg-amber-50 text-amber-800 border border-amber-200'
                          }
                        >
                          {isCompleted ? 'Concluída' : 'Em andamento'}
                        </span>
                        <span className="text-xs font-medium text-slate-500">
                          {getDifficultyLabel(activity.difficulty)}
                        </span>
                        {isCompleted && (
                          <span className="text-xs font-mono font-bold text-emerald-700">
                            +{activity.xpEarned} XP
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {activity.title}
                      </h3>

                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <span className="truncate">
                          {subject?.name || 'Disciplina'}
                        </span>
                        <span>•</span>
                        <span className="font-medium text-slate-800">
                          {activity.correctCount}/{activity.totalQuestions} acertos ({scorePercent}%)
                        </span>
                      </div>
                    </div>

                    <Link
                      to={
                        isCompleted
                          ? `/app/activities/${activity.id}/result`
                          : `/app/activities/${activity.id}/play`
                      }
                    >
                      <Button
                        variant={isCompleted ? 'outline' : 'primary'}
                        size="sm"
                        leftIcon={
                          isCompleted ? (
                            <RotateCcw className="w-3.5 h-3.5" />
                          ) : (
                            <Play className="w-3.5 h-3.5" />
                          )
                        }
                      >
                        {isCompleted ? 'Revisar' : 'Continuar'}
                      </Button>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Modal for quick subject creation */}
      <SubjectFormModal
        isOpen={isNewSubjectOpen}
        onClose={() => setIsNewSubjectOpen(false)}
        onSave={(values) => {
          createSubject(values);
        }}
      />
    </div>
  );
};
