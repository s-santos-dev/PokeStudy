import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { XPHistoryEntry } from '@/types/domain';
import { calculateLevelFromXp } from '@/utils/gamification';
import { generateId } from '@/utils/cn';

interface GamificationAwardResult {
  awarded: boolean;
  xpAdded: number;
  previousLevel: number;
  newLevel: number;
  leveledUp: boolean;
}

interface GamificationState {
  totalXp: number;
  claimedActivityIds: string[];
  xpHistory: XPHistoryEntry[];
  lastXpToast: {
    xpAmount: number;
    leveledUp: boolean;
    newLevel: number;
    timestamp: number;
  } | null;
  awardActivityXp: (params: {
    activityId: string;
    activityTitle: string;
    subjectName: string;
    xpAmount: number;
    reason: string;
  }) => GamificationAwardResult;
  dismissXpToast: () => void;
}

export const useGamificationStore = create<GamificationState>()(
  persist(
    (set, get) => ({
      totalXp: 0,
      claimedActivityIds: [],
      xpHistory: [],
      lastXpToast: null,

      awardActivityXp: ({ activityId, activityTitle, subjectName, xpAmount, reason }) => {
        const state = get();

        // Prevent duplicate XP grants for the same activity
        if (state.claimedActivityIds.includes(activityId)) {
          const currentLevel = calculateLevelFromXp(state.totalXp);
          return {
            awarded: false,
            xpAdded: 0,
            previousLevel: currentLevel,
            newLevel: currentLevel,
            leveledUp: false,
          };
        }

        const previousLevel = calculateLevelFromXp(state.totalXp);
        const updatedXp = state.totalXp + Math.max(0, xpAmount);
        const newLevel = calculateLevelFromXp(updatedXp);
        const leveledUp = newLevel > previousLevel;

        const newEntry: XPHistoryEntry = {
          id: generateId('xph'),
          activityId,
          activityTitle,
          subjectName,
          xpAmount,
          reason,
          createdAt: new Date().toISOString(),
        };

        set({
          totalXp: updatedXp,
          claimedActivityIds: [...state.claimedActivityIds, activityId],
          xpHistory: [newEntry, ...state.xpHistory],
          lastXpToast: {
            xpAmount,
            leveledUp,
            newLevel,
            timestamp: Date.now(),
          },
        });

        return {
          awarded: true,
          xpAdded: xpAmount,
          previousLevel,
          newLevel,
          leveledUp,
        };
      },

      dismissXpToast: () => {
        set({ lastXpToast: null });
      },
    }),
    {
      name: 'pokestudy-gamification-storage',
    }
  )
);
