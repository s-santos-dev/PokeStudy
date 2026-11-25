import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  XCircle,
  Sparkles,
  LayoutDashboard,
  RotateCcw,
} from 'lucide-react';
import { useAcademicStore } from '@/store/useAcademicStore';
import { useGamificationStore } from '@/store/useGamificationStore';
import { usePokemonStore } from '@/store/usePokemonStore';
import { PokemonCompanionCard } from '@/components/pokemon/PokemonCompanionCard';
import { Button } from '@/components/ui/Button';
import {
  ACTIVITY_COMPLETION_BONUS_XP,
  getDifficultyLabel,
} from '@/utils/gamification';
import { cn } from '@/utils/cn';

export const ActivityResultPage: React.FC = () => {
  const { activityId } = useParams<{ activityId: string }>();
  const navigate = useNavigate();

  const { activities, subjects, completeActivity } = useAcademicStore();
  const { totalXp } = useGamificationStore();
  const { companion, getSpecies } = usePokemonStore();

  const activity = activities.find((a) => a.id === activityId);
  const subject = subjects.find((s) => s.id === activity?.subjectId);
  const species = getSpecies();

  useEffect(() => {
    if (activity && activity.status !== 'completed') {
      completeActivity(activity.id);
    }
  }, [activity, completeActivity]);

  if (!activity) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
        <p className="text-lg font-bold text-slate-900">
          Resultado não encontrado
        </p>
        <Link to="/app/dashboard">
          <Button variant="primary">Voltar ao Dashboard</Button>
        </Link>
      </div>
    );
  }

  const totalQuestions = activity.totalQuestions;
  const correctCount = activity.correctCount;
  const errorCount = Math.max(0, totalQuestions - correctCount);
  const accuracyPercent =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-enter">
      {/* Summary Hero Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
              <Award className="w-3.5 h-3.5" />
              Atividade Concluída
            </span>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
              {activity.title}
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              {subject?.name} • Dificuldade {getDifficultyLabel(activity.difficulty)}
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-3.5 text-center shrink-0">
            <p className="text-xs font-bold text-amber-900 uppercase tracking-wider">
              XP Conquistado
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold text-amber-700 font-mono mt-0.5">
              +{activity.xpEarned} XP
            </p>
            <p className="text-[11px] text-amber-800">
              Inclui +{ACTIVITY_COMPLETION_BONUS_XP} XP bônus de conclusão
            </p>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <p className="text-xs font-semibold text-slate-500">
              Total de Questões
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {totalQuestions}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
            <p className="text-xs font-semibold text-emerald-800">Acertos</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-700">
              {correctCount}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-red-50/70 border border-red-200">
            <p className="text-xs font-semibold text-red-800">Erros</p>
            <p className="mt-1 text-2xl font-extrabold text-red-700">
              {errorCount}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-brand-50/70 border border-brand-200">
            <p className="text-xs font-semibold text-brand-800">
              Aproveitamento
            </p>
            <p className="mt-1 text-2xl font-extrabold text-brand-700">
              {accuracyPercent}%
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <Link to="/app/dashboard">
            <Button
              variant="outline"
              leftIcon={<LayoutDashboard className="w-4 h-4" />}
            >
              Voltar ao Dashboard
            </Button>
          </Link>
          <Button
            variant="primary"
            leftIcon={<RotateCcw className="w-4 h-4" />}
            onClick={() =>
              navigate(`/app/activities/new?subjectId=${activity.subjectId}`)
            }
          >
            Realizar Outra Atividade
          </Button>
        </div>
      </div>

      {/* Pokémon Progression Status */}
      {species && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>Progresso e Evolução do seu Companheiro</span>
          </h2>
          <PokemonCompanionCard
            species={species}
            nickname={companion?.nickname}
            totalXp={totalXp}
          />
        </section>
      )}

      {/* Question by Question Review */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Revisão Comentada das Questões
        </h2>
        <div className="space-y-3">
          {activity.questions.map((q, idx) => (
            <div
              key={q.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-500">
                  Questão {idx + 1}
                </span>
                <span
                  className={cn(
                    'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border',
                    q.isCorrect
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-red-50 text-red-800 border-red-200'
                  )}
                >
                  {q.isCorrect ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Correta (+{q.xpEarned} XP)
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5" />
                      Incorreta (0 XP)
                    </>
                  )}
                </span>
              </div>

              <p className="text-sm font-bold text-slate-900">{q.prompt}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-semibold text-slate-600">
                    Sua resposta:{' '}
                  </span>
                  <span className="text-slate-900 font-medium">
                    {q.userAnswer || 'Não respondida'}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
                  <span className="font-semibold text-emerald-800">
                    Gabarito:{' '}
                  </span>
                  <span className="text-emerald-950 font-medium">
                    {q.correctAnswer}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-600 pt-1">
                <strong>Explicação:</strong> {q.explanation}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
