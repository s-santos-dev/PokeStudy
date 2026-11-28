import { useAcademicStore } from '@/store/useAcademicStore';
import { useGamificationStore } from '@/store/useGamificationStore';
import { usePokemonStore } from '@/store/usePokemonStore';
import { useAuthStore } from '@/store/useAuthStore';
import {
  Activity,
  ActivityDifficulty,
  QuestionFormat,
  StudyContent,
  Subject,
} from '@/types/domain';

/**
 * Dados acadêmicos são sincronizados com o backend; a geração de questões usa
 * o provedor de IA em nuvem configurado no servidor.
 */
export const academicApi = {
  getDashboardSummary: async () => {
    await new Promise((r) => setTimeout(r, 120));
    const { subjects, contents, activities } = useAcademicStore.getState();
    const { totalXp, xpHistory } = useGamificationStore.getState();
    const { companion, getSpecies } = usePokemonStore.getState();

    const completedActivities = activities.filter((a) => a.status === 'completed');
    const totalAnsweredQuestions = completedActivities.reduce(
      (sum, a) => sum + a.totalQuestions,
      0
    );
    const totalCorrectQuestions = completedActivities.reduce(
      (sum, a) => sum + a.correctCount,
      0
    );
    const accuracyRate =
      totalAnsweredQuestions > 0
        ? Math.round((totalCorrectQuestions / totalAnsweredQuestions) * 100)
        : 0;

    return {
      subjectsCount: subjects.length,
      contentsCount: contents.length,
      completedActivitiesCount: completedActivities.length,
      totalActivitiesCount: activities.length,
      accuracyRate,
      totalXp,
      recentActivities: activities.slice(0, 5),
      xpHistory: xpHistory.slice(0, 8),
      companion,
      species: getSpecies(),
    };
  },

  listSubjects: async (): Promise<Subject[]> => {
    await new Promise((r) => setTimeout(r, 100));
    return useAcademicStore.getState().subjects;
  },

  listContentsBySubject: async (subjectId?: string): Promise<StudyContent[]> => {
    await new Promise((r) => setTimeout(r, 100));
    const all = useAcademicStore.getState().contents;
    return subjectId ? all.filter((c) => c.subjectId === subjectId) : all;
  },

  createActivity: async (params: {
    subjectId: string;
    contentId: string;
    questionCount: number;
    difficulty: ActivityDifficulty;
    format: QuestionFormat;
  }): Promise<Activity> => {
    const accessToken = useAuthStore.getState().accessToken;
    if (!accessToken) throw new Error('Sua sessão expirou. Entre novamente.');
    const { subjects, contents, createActivityFromQuestions } =
      useAcademicStore.getState();
    const subject = subjects.find((item) => item.id === params.subjectId);
    const content = contents.find((item) => item.id === params.contentId);
    if (!subject || !content) {
      throw new Error('Disciplina ou material de referência não encontrado.');
    }

    const response = await fetch(
      `${import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? window.location.origin : 'http://localhost:8000')}/api/v1/activities/generate`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          subject_name: subject.name,
          content_title: content.title,
          content_body: content.body,
          key_topics: content.keyTopics,
          question_count: params.questionCount,
          difficulty: params.difficulty,
          question_format: params.format,
        }),
      }
    );

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(
        payload?.detail ||
          payload?.error?.message ||
          'Não foi possível gerar as questões. Verifique a disponibilidade da IA em nuvem.'
      );
    }

    const questions = payload.questions.map((question: {
      type: Activity['questions'][number]['type'];
      difficulty: ActivityDifficulty;
      prompt: string;
      options?: string[] | null;
      correct_answer: string;
      expected_keywords?: string[];
      explanation: string;
    }) => ({
      id: `q_${crypto.randomUUID()}`,
      type: question.type,
      difficulty: question.difficulty,
      prompt: question.prompt,
      options: question.options ?? undefined,
      correctAnswer: question.correct_answer,
      expectedKeywords: question.expected_keywords,
      explanation: question.explanation,
    }));

    return createActivityFromQuestions({ ...params, questions });
  },
};
