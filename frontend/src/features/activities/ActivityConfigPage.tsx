import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import {
  Sparkles,
  Info,
  Loader2,
  ArrowRight,
  Award,
} from 'lucide-react';
import { useAcademicStore } from '@/store/useAcademicStore';
import { useGamificationStore } from '@/store/useGamificationStore';
import { academicApi } from '@/services/api/academicApi';
import {
  ActivityDifficulty,
  QuestionFormat,
} from '@/types/domain';
import { Button } from '@/components/ui/Button';
import {
  ACTIVITY_COMPLETION_BONUS_XP,
  DIFFICULTY_UNLOCK_LEVEL,
  getHighestUnlockedDifficulty,
  getLevelProgress,
  getQuestionXpReward,
  isDifficultyUnlocked,
} from '@/utils/gamification';
import { cn } from '@/utils/cn';

const DIFFICULTY_OPTIONS: {
  value: ActivityDifficulty;
  label: string;
  desc: string;
  unlockLevel: number;
}[] = [
  {
    value: 'easy',
    label: 'Fácil',
    desc: 'Conceitos fundamentais e revisão direta',
    unlockLevel: DIFFICULTY_UNLOCK_LEVEL.easy,
  },
  {
    value: 'medium',
    label: 'Médio',
    desc: 'Aplicação analítica e comparação de propriedades',
    unlockLevel: DIFFICULTY_UNLOCK_LEVEL.medium,
  },
  {
    value: 'hard',
    label: 'Difícil',
    desc: 'Domínio aprofundado e casos de borda',
    unlockLevel: DIFFICULTY_UNLOCK_LEVEL.hard,
  },
];

const FORMAT_OPTIONS: {
  value: QuestionFormat;
  label: string;
  desc: string;
}[] = [
  {
    value: 'multiple_choice',
    label: 'Múltipla Escolha',
    desc: '4 alternativas objetivas com feedback imediato',
  },
  {
    value: 'true_false',
    label: 'Verdadeiro ou Falso',
    desc: 'Julgamento rápido de proposições técnicas',
  },
  {
    value: 'discursive',
    label: 'Discursiva',
    desc: 'Síntese conceitual avaliada por palavras-chave e clareza',
  },
  {
    value: 'mixed',
    label: 'Misto',
    desc: 'Combina questões objetivas, V/F e discursivas na mesma lista',
  },
];

export const ActivityConfigPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { subjects, contents } = useAcademicStore();
  const totalXp = useGamificationStore((state) => state.totalXp);
  const currentLevel = getLevelProgress(totalXp).level;

  const initialSubjectId =
    searchParams.get('subjectId') || subjects[0]?.id || '';
  const [subjectId, setSubjectId] = useState(initialSubjectId);

  const filteredContents = contents.filter((c) => c.subjectId === subjectId);
  const initialContentId =
    searchParams.get('contentId') || filteredContents[0]?.id || '';
  const [contentId, setContentId] = useState(initialContentId);

  const [questionCount, setQuestionCount] = useState<number>(3);
  const [difficulty, setDifficulty] = useState<ActivityDifficulty>(() =>
    getHighestUnlockedDifficulty(currentLevel)
  );
  const [format, setFormat] = useState<QuestionFormat>('multiple_choice');

  useEffect(() => {
    const subContents = contents.filter((c) => c.subjectId === subjectId);
    if (!subContents.some((c) => c.id === contentId)) {
      setContentId(subContents[0]?.id || '');
    }
  }, [subjectId, contents, contentId]);

  useEffect(() => {
    if (!isDifficultyUnlocked(difficulty, currentLevel)) {
      setDifficulty(getHighestUnlockedDifficulty(currentLevel));
    }
  }, [currentLevel, difficulty]);

  const generateMutation = useMutation({
    mutationFn: academicApi.createActivity,
    onSuccess: (activity) => {
      navigate(`/app/activities/${activity.id}/play`);
    },
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectId || !contentId) return;
    generateMutation.mutate({
      subjectId,
      contentId,
      questionCount,
      difficulty,
      format,
    });
  };

  const maxPotentialXp =
    questionCount * getQuestionXpReward(difficulty, true, currentLevel) +
    ACTIVITY_COMPLETION_BONUS_XP;

  if (subjects.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
        <p className="text-lg font-bold text-slate-900">
          Cadastre uma disciplina primeiro
        </p>
        <p className="text-xs text-slate-600 max-w-md mx-auto">
          Para gerar uma atividade, você precisa ter pelo menos uma disciplina e um material de estudo cadastrado.
        </p>
        <Link to="/app/subjects">
          <Button variant="primary">Ir para Disciplinas</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-enter">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Configurar Nova Atividade
        </h1>
        <p className="text-sm text-slate-600 mt-0.5">
          Selecione o material de referência, dificuldade e formato das questões para praticar.
        </p>
      </div>

      <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
        <Info className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
        <div className="text-xs text-emerald-950 space-y-1">
          <p className="font-bold">
            Geração com IA em nuvem (Gemini)
          </p>
          <p className="leading-relaxed">
            O material selecionado é enviado ao backend e ao Google Gemini para criar as questões. A cota gratuita está sujeita a limites e os dados enviados podem ser usados pelo Google para melhorar seus produtos; evite materiais pessoais ou confidenciais. A IA pode errar: revise as respostas antes de estudar por elas.
          </p>
        </div>
      </div>

      {generateMutation.isError && (
        <div role="alert" className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm text-red-900">
          <p className="font-bold">Não foi possível gerar a atividade</p>
          <p className="mt-1">{generateMutation.error.message}</p>
          <p className="mt-2 text-xs">Se o problema continuar, confira a chave e a disponibilidade da API Gemini no backend.</p>
        </div>
      )}

      {generateMutation.isPending ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4 shadow-subtle">
          <div className="w-16 h-16 rounded-2xl bg-brand-50 border border-brand-200 text-brand-600 flex items-center justify-center mx-auto">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">
            Sintetizando questões a partir do seu material...
          </h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Estruturando enunciados, alternativas e explicações comentadas no nível{' '}
            <strong>
              {DIFFICULTY_OPTIONS.find((d) => d.value === difficulty)?.label}
            </strong>
            .
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleGenerate}
          className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-6"
        >
          {/* Subject & Content Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="activity-subject" className="block text-sm font-semibold text-slate-800">
                1. Disciplina
              </label>
              <div className="relative">
                <select
                  id="activity-subject"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus-visible:outline-none focus-visible:border-brand-700 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2"
                >
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="activity-content" className="block text-sm font-semibold text-slate-800">
                2. Conteúdo de Referência
              </label>
              {filteredContents.length === 0 ? (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-center justify-between">
                  <span>Disciplina sem materiais.</span>
                  <Link
                    to={`/app/subjects/${subjectId}`}
                    className="font-bold underline ml-2"
                  >
                    Adicionar
                  </Link>
                </div>
              ) : (
                <select
                  id="activity-content"
                  value={contentId}
                  onChange={(e) => setContentId(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus-visible:outline-none focus-visible:border-brand-700 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2"
                >
                  {filteredContents.map((cnt) => (
                    <option key={cnt.id} value={cnt.id}>
                      {cnt.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Question Count */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800">
              3. Quantidade de Questões
            </label>
            <div role="group" aria-label="Quantidade de questões" className="grid grid-cols-4 gap-3">
              {[3, 4, 5, 6].map((num) => (
                <button
                  key={num}
                  type="button"
                  aria-pressed={questionCount === num}
                  onClick={() => setQuestionCount(num)}
                  className={cn(
                    'py-2.5 px-4 rounded-xl border text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2',
                    questionCount === num
                      ? 'border-brand-600 bg-brand-50 text-brand-700 ring-2 ring-brand-600/15'
                      : 'border-slate-200 text-slate-700 hover:border-slate-300'
                  )}
                >
                  {num} questões
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Selection */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800">
              4. Nível de Dificuldade e Recompensa de XP
            </label>
            <p className="text-xs text-slate-600">
              Nível atual: {currentLevel}. A dificuldade desbloqueia com a progressão e o XP por acerto cresce a cada nível.
            </p>
            <div role="group" aria-label="Nível de dificuldade" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {DIFFICULTY_OPTIONS.map((opt) => {
                const isSelected = difficulty === opt.value;
                const isLocked = !isDifficultyUnlocked(opt.value, currentLevel);
                const rewardLevel = Math.max(currentLevel, opt.unlockLevel);
                const questionXp = getQuestionXpReward(opt.value, true, rewardLevel);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={isLocked}
                    onClick={() => setDifficulty(opt.value)}
                    className={cn(
                      'text-left p-4 rounded-xl border transition-all flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2',
                      isLocked && 'opacity-50 cursor-not-allowed',
                      isSelected
                        ? 'border-brand-600 bg-brand-50/70 ring-2 ring-brand-600/15'
                        : 'border-slate-200 hover:border-slate-300'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">
                        {opt.label}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-mono font-bold">
                        +{questionXp} XP/acerto
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                      {opt.desc}
                    </p>
                    {isLocked && (
                      <p className="mt-2 text-xs font-semibold text-slate-500">
                        Desbloqueia no nível {opt.unlockLevel}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Format Selection */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-800">
              5. Tipo de Questão
            </label>
            <div role="group" aria-label="Formato das questões" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FORMAT_OPTIONS.map((opt) => {
                const isSelected = format === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setFormat(opt.value)}
                    className={cn(
                      'text-left p-4 rounded-xl border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2',
                      isSelected
                        ? 'border-brand-600 bg-brand-50/70 ring-2 ring-brand-600/15'
                        : 'border-slate-200 hover:border-slate-300'
                    )}
                  >
                    <p className="text-sm font-bold text-slate-900">
                      {opt.label}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">{opt.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* XP Summary Footer */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-slate-700 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200">
              <Award className="w-4 h-4 text-amber-500 shrink-0" />
              <span>
                Recompensa máxima desta atividade:{' '}
                <strong className="font-mono text-slate-900">
                  +{maxPotentialXp} XP
                </strong>{' '}
                (inclui +{ACTIVITY_COMPLETION_BONUS_XP} XP de conclusão)
              </span>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={!subjectId || !contentId}
              leftIcon={<Sparkles className="w-4 h-4" />}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Gerar Questões com IA
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};
