import {
  ActivityDifficulty,
  LevelProgressInfo,
  PokemonEvolutionStage,
  PokemonSpecies,
} from '@/types/domain';

export const XP_REWARDS: Record<ActivityDifficulty, number> = {
  easy: 10,
  medium: 20,
  hard: 30,
};

export const ACTIVITY_COMPLETION_BONUS_XP = 20;

export const MAX_LEVEL = 100;

export const DIFFICULTY_UNLOCK_LEVEL: Record<ActivityDifficulty, number> = {
  easy: 1,
  medium: 21,
  hard: 61,
};

// Preserves the original early-game curve and adds 50 XP to each successive
// level requirement (Lv. 2: 100, Lv. 3: 250, Lv. 4: 450, Lv. 5: 700).
export const LEVEL_THRESHOLDS: ReadonlyArray<{ level: number; minXp: number }> =
  Array.from({ length: MAX_LEVEL }, (_, index) => {
    const level = index + 1;
    const previousLevel = level - 1;
    return {
      level,
      minXp: 25 * previousLevel * (previousLevel + 3),
    };
  });

export function getQuestionXpReward(
  difficulty: ActivityDifficulty,
  isCorrect: boolean,
  level = 1
): number {
  if (!isCorrect) return 0;
  const safeLevel = Math.min(MAX_LEVEL, Math.max(1, Math.floor(level)));
  return (XP_REWARDS[difficulty] ?? 0) + safeLevel - 1;
}

export function isDifficultyUnlocked(
  difficulty: ActivityDifficulty,
  level: number
): boolean {
  return level >= DIFFICULTY_UNLOCK_LEVEL[difficulty];
}

export function getHighestUnlockedDifficulty(level: number): ActivityDifficulty {
  if (isDifficultyUnlocked('hard', level)) return 'hard';
  if (isDifficultyUnlocked('medium', level)) return 'medium';
  return 'easy';
}

export function calculateLevelFromXp(totalXp: number): number {
  const safeXp = Math.max(0, totalXp);
  let currentLevel = 1;

  for (const threshold of LEVEL_THRESHOLDS) {
    if (safeXp >= threshold.minXp) {
      currentLevel = threshold.level;
    } else {
      break;
    }
  }

  return Math.min(MAX_LEVEL, currentLevel);
}

export function getLevelProgress(totalXp: number): LevelProgressInfo {
  const safeXp = Math.max(0, totalXp);
  const level = calculateLevelFromXp(safeXp);
  const currentThreshold =
    LEVEL_THRESHOLDS.find((item) => item.level === level) ?? LEVEL_THRESHOLDS[0];
  const nextThreshold = LEVEL_THRESHOLDS.find((item) => item.level === level + 1) ?? null;

  if (!nextThreshold) {
    return {
      level,
      currentXp: safeXp,
      currentLevelFloorXp: currentThreshold.minXp,
      nextLevelXp: null,
      xpIntoLevel: safeXp - currentThreshold.minXp,
      xpRequiredForNextLevel: 0,
      progressPercent: 100,
      isMaxLevel: true,
    };
  }

  const levelSpan = nextThreshold.minXp - currentThreshold.minXp;
  const xpIntoLevel = safeXp - currentThreshold.minXp;
  const xpRequiredForNextLevel = Math.max(0, nextThreshold.minXp - safeXp);
  const progressPercent = Math.min(100, Math.max(0, Math.round((xpIntoLevel / levelSpan) * 100)));

  return {
    level,
    currentXp: safeXp,
    currentLevelFloorXp: currentThreshold.minXp,
    nextLevelXp: nextThreshold.minXp,
    xpIntoLevel,
    xpRequiredForNextLevel,
    progressPercent,
    isMaxLevel: false,
  };
}

export function getActiveEvolutionStage(
  species: PokemonSpecies,
  level: number
): PokemonEvolutionStage {
  let activeStage = species.evolutions[0];
  for (const evo of species.evolutions) {
    if (level >= evo.minLevel) {
      activeStage = evo;
    }
  }
  return activeStage;
}

export function getDifficultyLabel(difficulty: ActivityDifficulty): string {
  switch (difficulty) {
    case 'easy':
      return 'Fácil';
    case 'medium':
      return 'Médio';
    case 'hard':
      return 'Difícil';
  }
}
