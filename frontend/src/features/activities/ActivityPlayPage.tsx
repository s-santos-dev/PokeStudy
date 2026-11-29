import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  Flag,
  HelpCircle,
} from 'lucide-react';
import { useAcademicStore } from '@/store/useAcademicStore';
import { useGamificationStore } from '@/store/useGamificationStore';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import {
  calculateLevelFromXp,
  getDifficultyLabel,
  getQuestionXpReward,
} from '@/utils/gamification';
import { cn } from '@/utils/cn';

export const ActivityPlayPage: React.FC = () => {
  const { activityId } = useParams<{ activityId: string }>();
  const navigate = useNavigate();

  const {
    activities,
    subjects,
    submitQuestionAnswer,
    advanceActivityQuestion,
    completeActivity,
  } = useAcademicStore();
  const totalXp = useGamificationStore((state) => state.totalXp);
  const currentLevel = calculateLevelFromXp(totalXp);

  const activity = activities.find((a) => a.id === activityId);
  const subject = subjects.find((s) => s.id === activity?.subjectId);

  const [selectedInput, setSelectedInput] = useState<string>('');

  const currentQuestion = activity?.questions[activity.currentIndex];
  const isAlreadyAnswered = currentQuestion?.userAnswer !== undefined;

  useEffect(() => {
    if (currentQuestion?.userAnswer !== undefined) {
      setSelectedInput(currentQuestion.userAnswer);
    } else {
      setSelectedInput('');
    }
  }, [currentQuestion?.id, currentQuestion?.userAnswer]);

  if (!activity || !currentQuestion) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-4">
        <p className="text-lg font-bold text-slate-900">
          Atividade não encontrada
        </p>
        <Link to="/app/dashboard">
          <Button variant="primary">Voltar ao Dashboard</Button>
        </Link>
      </div>
    );
  }

  const totalQuestions = activity.questions.length;
  const currentNumber = activity.currentIndex + 1;
  const progressPercent = Math.round((currentNumber / totalQuestions) * 100);
  const isLastQuestion = activity.currentIndex === totalQuestions - 1;

  const handleConfirmAnswer = () => {
    if (!selectedInput.trim() || isAlreadyAnswered) return;
    submitQuestionAnswer({
      activityId: activity.id,
      questionId: currentQuestion.id,
      userAnswer: selectedInput,
    });
  };

  const handleNextOrFinish = () => {
    if (!isAlreadyAnswered) return;
    if (isLastQuestion) {
      completeActivity(activity.id);
      navigate(`/app/activities/${activity.id}/result`);
    } else {
      advanceActivityQuestion(activity.id);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-enter">
      {/* Top Activity Progress Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-subtle space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-bold text-brand-700">
              {subject?.name || 'Disciplina'}
            </span>
            <h1 className="text-lg font-bold text-slate-900">
              {activity.title}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
              Dificuldade: {getDifficultyLabel(activity.difficulty)}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-mono font-bold">
              XP Parcial: +{activity.xpEarned} XP
            </span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1.5">
            <span>
              Questão {currentNumber} de {totalQuestions}
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/70">
            <div
              className="h-full bg-brand-600 transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-subtle space-y-6">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 text-xs font-bold">
            <HelpCircle className="w-3.5 h-3.5" />
            {currentQuestion.type === 'multiple_choice'
              ? 'Múltipla Escolha'
              : currentQuestion.type === 'true_false'
              ? 'Verdadeiro ou Falso'
              : 'Questão Discursiva'}
          </span>

          <span className="text-xs font-mono font-semibold text-slate-500">
            Valor: +{getQuestionXpReward(currentQuestion.difficulty, true, currentLevel)} XP
          </span>
        </div>

        <h2 className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
          {currentQuestion.prompt}
        </h2>

        {/* Answer Input Area */}
        {currentQuestion.type === 'multiple_choice' ||
        currentQuestion.type === 'true_false' ? (
          <div className="space-y-3">
            {currentQuestion.options?.map((option, idx) => {
              const isSelected = selectedInput === option;
              const isCorrectOption =
                option.trim().toLowerCase() ===
                currentQuestion.correctAnswer.trim().toLowerCase();

              let optionStyle =
                'border-slate-200 hover:border-slate-300 bg-white text-slate-800';

              if (!isAlreadyAnswered && isSelected) {
                optionStyle =
                  'border-brand-600 bg-brand-50/70 text-brand-950 ring-2 ring-brand-600/15';
              } else if (isAlreadyAnswered) {
                if (isCorrectOption) {
                  optionStyle =
                    'border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold';
                } else if (isSelected && !isCorrectOption) {
                  optionStyle =
                    'border-red-400 bg-red-50 text-red-900';
                } else {
                  optionStyle = 'border-slate-200 bg-slate-50/60 text-slate-500';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  aria-pressed={selectedInput === option}
                  disabled={isAlreadyAnswered}
                  onClick={() => setSelectedInput(option)}
                  className={cn(
                    'w-full text-left p-4 rounded-xl border text-sm transition-all flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2',
                    optionStyle
                  )}
                >
                  <span>{option}</span>
                  {isAlreadyAnswered && isCorrectOption && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                  {isAlreadyAnswered && isSelected && !isCorrectOption && (
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2">
            <Textarea
              label="Sua resposta discursiva"
              rows={4}
              disabled={isAlreadyAnswered}
              placeholder="Escreva sua explicação técnica com clareza (mínimo de 12 caracteres)..."
              value={selectedInput}
              onChange={(e) => setSelectedInput(e.target.value)}
            />
          </div>
        )}

        {/* Correction & Explanation Box */}
        {isAlreadyAnswered && (
          <div
            className={cn(
              'p-5 rounded-2xl border space-y-2 animate-enter',
              currentQuestion.isCorrect
                ? 'bg-emerald-50/90 border-emerald-200 text-emerald-950'
                : 'bg-red-50/90 border-red-200 text-red-950'
            )}
            role="status"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-sm">
                {currentQuestion.isCorrect ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Resposta Correta!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                    <span>Resposta Incorreta</span>
                  </>
                )}
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-white/80 border border-current/20">
                +{currentQuestion.xpEarned ?? 0} XP
              </span>
            </div>

            {!currentQuestion.isCorrect && (
              <p className="text-xs font-semibold">
                Gabarito esperado:{' '}
                <span className="underline">{currentQuestion.correctAnswer}</span>
              </p>
            )}

            <p className="text-xs leading-relaxed opacity-90 pt-1">
              <strong>Explicação Pedagógica:</strong> {currentQuestion.explanation}
            </p>
          </div>
        )}

        {/* Action Buttons Footer */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
          <span className="text-xs text-slate-500">
            {!isAlreadyAnswered
              ? 'Selecione ou digite uma resposta para confirmar.'
              : isLastQuestion
              ? 'Última questão concluída! Finalize para resgatar seu XP.'
              : 'Confira a explicação acima antes de avançar.'}
          </span>

          {!isAlreadyAnswered ? (
            <Button
              type="button"
              variant="primary"
              size="lg"
              disabled={!selectedInput.trim()}
              onClick={handleConfirmAnswer}
            >
              Confirmar Resposta
            </Button>
          ) : (
            <Button
              type="button"
              variant={isLastQuestion ? 'accent' : 'primary'}
              size="lg"
              onClick={handleNextOrFinish}
              rightIcon={
                isLastQuestion ? (
                  <Flag className="w-4 h-4" />
                ) : (
                  <ArrowRight className="w-4 h-4" />
                )
              }
            >
              {isLastQuestion ? 'Finalizar Atividade' : 'Próxima Questão'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
