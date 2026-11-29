import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Activity,
  ActivityDifficulty,
  QuestionFormat,
  StudyContent,
  StudyContentType,
  Subject,
  SubjectColorKey,
  SubjectIconKey,
} from '@/types/domain';
import {
  evaluateAnswer,
  generateSimulatedQuestions,
} from '@/services/mocks/activityGenerator';
import {
  ACTIVITY_COMPLETION_BONUS_XP,
  calculateLevelFromXp,
  getDifficultyLabel,
  getQuestionXpReward,
} from '@/utils/gamification';
import { generateId } from '@/utils/cn';
import { useGamificationStore } from './useGamificationStore';

interface AcademicState {
  subjects: Subject[];
  contents: StudyContent[];
  activities: Activity[];

  // Subjects CRUD
  createSubject: (data: {
    name: string;
    description: string;
    color: SubjectColorKey;
    icon: SubjectIconKey;
  }) => Subject;
  updateSubject: (
    id: string,
    data: Partial<Pick<Subject, 'name' | 'description' | 'color' | 'icon'>>
  ) => void;
  deleteSubject: (id: string) => void;

  // Contents CRUD
  createContent: (data: {
    subjectId: string;
    title: string;
    type: StudyContentType;
    body: string;
    fileName?: string;
    fileSizeKb?: number;
    keyTopics?: string[];
  }) => StudyContent;
  updateContent: (
    id: string,
    data: Partial<Pick<StudyContent, 'title' | 'body' | 'keyTopics' | 'type'>>
  ) => void;
  deleteContent: (id: string) => void;

  // Activities Lifecycle
  generateActivity: (params: {
    subjectId: string;
    contentId: string;
    questionCount: number;
    difficulty: ActivityDifficulty;
    format: QuestionFormat;
  }) => Promise<Activity>;
  createActivityFromQuestions: (params: {
    subjectId: string;
    contentId: string;
    questionCount: number;
    difficulty: ActivityDifficulty;
    format: QuestionFormat;
    questions: Activity['questions'];
  }) => Activity;
  submitQuestionAnswer: (params: {
    activityId: string;
    questionId: string;
    userAnswer: string;
  }) => { isCorrect: boolean; xpEarned: number };
  advanceActivityQuestion: (activityId: string) => void;
  completeActivity: (activityId: string) => {
    activity: Activity | null;
    xpAdded: number;
    leveledUp: boolean;
    newLevel: number;
  };
}

export const useAcademicStore = create<AcademicState>()(
  persist(
    (set, get) => ({
      subjects: [],
      contents: [],
      activities: [],

      createSubject: ({ name, description, color, icon }) => {
        const newSubject: Subject = {
          id: generateId('sub'),
          name: name.trim(),
          description: description.trim(),
          color,
          icon,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          subjects: [newSubject, ...state.subjects],
        }));
        return newSubject;
      },

      updateSubject: (id, data) => {
        set((state) => ({
          subjects: state.subjects.map((sub) =>
            sub.id === id ? { ...sub, ...data } : sub
          ),
        }));
      },

      deleteSubject: (id) => {
        set((state) => ({
          subjects: state.subjects.filter((sub) => sub.id !== id),
          contents: state.contents.filter((cnt) => cnt.subjectId !== id),
          activities: state.activities.filter((act) => act.subjectId !== id),
        }));
      },

      createContent: ({
        subjectId,
        title,
        type,
        body,
        fileName,
        fileSizeKb,
        keyTopics,
      }) => {
        const now = new Date().toISOString();
        const extractedTopics =
          keyTopics && keyTopics.length > 0
            ? keyTopics
            : title
                .split(/[\s,:-]+/)
                .filter((word) => word.length > 3)
                .slice(0, 4);

        const newContent: StudyContent = {
          id: generateId('cnt'),
          subjectId,
          title: title.trim(),
          type,
          body: body.trim(),
          fileName,
          fileSizeKb,
          keyTopics: extractedTopics.length > 0 ? extractedTopics : [title.trim()],
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          contents: [newContent, ...state.contents],
        }));
        return newContent;
      },

      updateContent: (id, data) => {
        set((state) => ({
          contents: state.contents.map((cnt) =>
            cnt.id === id
              ? { ...cnt, ...data, updatedAt: new Date().toISOString() }
              : cnt
          ),
        }));
      },

      deleteContent: (id) => {
        set((state) => ({
          contents: state.contents.filter((cnt) => cnt.id !== id),
        }));
      },

      generateActivity: async ({
        subjectId,
        contentId,
        questionCount,
        difficulty,
        format,
      }) => {
        // Simulate AI synthesis delay for realistic UX
        await new Promise((resolve) => setTimeout(resolve, 900));

        const state = get();
        const subject = state.subjects.find((s) => s.id === subjectId);
        const content = state.contents.find((c) => c.id === contentId);

        if (!subject || !content) {
          throw new Error('Disciplina ou material de referência não encontrado.');
        }

        const questions = generateSimulatedQuestions({
          subject,
          content,
          count: questionCount,
          difficulty,
          format,
        });

        const newActivity: Activity = {
          id: generateId('act'),
          subjectId,
          contentId,
          title: `Atividade: ${content.title}`,
          difficulty,
          format,
          questions,
          currentIndex: 0,
          status: 'in_progress',
          correctCount: 0,
          totalQuestions: questions.length,
          xpEarned: 0,
          xpClaimed: false,
          createdAt: new Date().toISOString(),
        };

        set((curr) => ({
          activities: [newActivity, ...curr.activities],
        }));

        return newActivity;
      },

      createActivityFromQuestions: ({
        subjectId,
        contentId,
        difficulty,
        format,
        questions,
      }) => {
        const content = get().contents.find((item) => item.id === contentId);
        if (!content || !get().subjects.some((item) => item.id === subjectId)) {
          throw new Error('Disciplina ou material de referência não encontrado.');
        }
        const activity: Activity = {
          id: generateId('act'),
          subjectId,
          contentId,
          title: `Atividade: ${content.title}`,
          difficulty,
          format,
          questions,
          currentIndex: 0,
          status: 'in_progress',
          correctCount: 0,
          totalQuestions: questions.length,
          xpEarned: 0,
          xpClaimed: false,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ activities: [activity, ...state.activities] }));
        return activity;
      },

      submitQuestionAnswer: ({ activityId, questionId, userAnswer }) => {
        const state = get();
        const activity = state.activities.find((a) => a.id === activityId);
        if (!activity) return { isCorrect: false, xpEarned: 0 };

        const targetQuestion = activity.questions.find((q) => q.id === questionId);
        if (!targetQuestion) return { isCorrect: false, xpEarned: 0 };

        // Prevent re-answering an already answered question
        if (targetQuestion.userAnswer !== undefined) {
          return {
            isCorrect: Boolean(targetQuestion.isCorrect),
            xpEarned: targetQuestion.xpEarned ?? 0,
          };
        }

        const isCorrect = evaluateAnswer(targetQuestion, userAnswer);
        const currentLevel = calculateLevelFromXp(
          useGamificationStore.getState().totalXp
        );
        const xpEarned = getQuestionXpReward(
          targetQuestion.difficulty,
          isCorrect,
          currentLevel
        );

        const updatedQuestions = activity.questions.map((q) =>
          q.id === questionId
            ? { ...q, userAnswer, isCorrect, xpEarned }
            : q
        );

        const correctCount = updatedQuestions.filter((q) => q.isCorrect).length;
        const questionsXpSum = updatedQuestions.reduce(
          (acc, q) => acc + (q.xpEarned ?? 0),
          0
        );

        set((curr) => ({
          activities: curr.activities.map((a) =>
            a.id === activityId
              ? {
                  ...a,
                  questions: updatedQuestions,
                  correctCount,
                  xpEarned: questionsXpSum,
                }
              : a
          ),
        }));

        return { isCorrect, xpEarned };
      },

      advanceActivityQuestion: (activityId) => {
        set((curr) => ({
          activities: curr.activities.map((a) => {
            if (a.id !== activityId) return a;
            const nextIndex = Math.min(a.questions.length - 1, a.currentIndex + 1);
            return { ...a, currentIndex: nextIndex };
          }),
        }));
      },

      completeActivity: (activityId) => {
        const state = get();
        const activity = state.activities.find((a) => a.id === activityId);
        if (!activity) {
          return { activity: null, xpAdded: 0, leveledUp: false, newLevel: 1 };
        }

        const subject = state.subjects.find((s) => s.id === activity.subjectId);
        const questionsXp = activity.questions.reduce(
          (acc, q) => acc + (q.xpEarned ?? 0),
          0
        );
        const totalActivityXp = questionsXp + ACTIVITY_COMPLETION_BONUS_XP;

        const awardResult = useGamificationStore.getState().awardActivityXp({
          activityId: activity.id,
          activityTitle: activity.title,
          subjectName: subject?.name || 'Disciplina Acadêmica',
          xpAmount: totalActivityXp,
          reason: `${activity.correctCount}/${activity.totalQuestions} acertos (${getDifficultyLabel(
            activity.difficulty
          )}: +${questionsXp} XP) + Bônus de Conclusão (+${ACTIVITY_COMPLETION_BONUS_XP} XP)`,
        });

        const completedActivity: Activity = {
          ...activity,
          status: 'completed',
          xpEarned: totalActivityXp,
          xpClaimed: true,
          completedAt: activity.completedAt || new Date().toISOString(),
        };

        set((curr) => ({
          activities: curr.activities.map((a) =>
            a.id === activityId ? completedActivity : a
          ),
        }));

        return {
          activity: completedActivity,
          xpAdded: awardResult.xpAdded,
          leveledUp: awardResult.leveledUp,
          newLevel: awardResult.newLevel,
        };
      },
    }),
    {
      name: 'pokestudy-academic-storage',
    }
  )
);
