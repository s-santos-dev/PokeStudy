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

export const LEVEL_THRESHOLDS: ReadonlyArray<{ level: number; minXp: number }> = [
  { level: 1, minXp: 0 },
  { level: 2, minXp: 100 },
  { level: 3, minXp: 250 },
  { level: 4, minXp: 450 },
  { level: 5, minXp: 700 },
];

export function getQuestionXpReward(difficulty: ActivityDifficulty, isCorrect: boolean): number {
  if (!isCorrect) return 0;
  return XP_REWARDS[difficulty] ?? 0;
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

  return currentLevel;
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
