import assert from 'node:assert/strict';
import {
  calculateLevelFromXp,
  getLevelProgress,
  getQuestionXpReward,
  ACTIVITY_COMPLETION_BONUS_XP,
  DIFFICULTY_UNLOCK_LEVEL,
  LEVEL_THRESHOLDS,
  MAX_LEVEL,
  getHighestUnlockedDifficulty,
  isDifficultyUnlocked,
} from '../utils/gamification';

export function runGamificationSelfCheck() {
  // 1. Question XP rewards
  assert.equal(getQuestionXpReward('easy', true), 10);
  assert.equal(getQuestionXpReward('medium', true), 20);
  assert.equal(getQuestionXpReward('hard', true), 30);
  assert.equal(getQuestionXpReward('hard', false), 0);
  assert.equal(getQuestionXpReward('easy', true, 20), 29);
  assert.equal(getQuestionXpReward('medium', true, 21), 40);
  assert.equal(getQuestionXpReward('hard', true, 100), 129);
  assert.equal(ACTIVITY_COMPLETION_BONUS_XP, 20);
  assert.equal(MAX_LEVEL, 100);
  assert.equal(DIFFICULTY_UNLOCK_LEVEL.easy, 1);
  assert.equal(DIFFICULTY_UNLOCK_LEVEL.medium, 21);
  assert.equal(DIFFICULTY_UNLOCK_LEVEL.hard, 61);
  assert.equal(isDifficultyUnlocked('medium', 20), false);
  assert.equal(isDifficultyUnlocked('medium', 21), true);
  assert.equal(getHighestUnlockedDifficulty(60), 'medium');
  assert.equal(getHighestUnlockedDifficulty(61), 'hard');

  // 2. Preserve the early thresholds and continue progression to level 100.
  assert.equal(calculateLevelFromXp(0), 1);
  assert.equal(calculateLevelFromXp(99), 1);
  assert.equal(calculateLevelFromXp(100), 2);
  assert.equal(calculateLevelFromXp(249), 2);
  assert.equal(calculateLevelFromXp(250), 3);
  assert.equal(calculateLevelFromXp(450), 4);
  assert.equal(calculateLevelFromXp(700), 5);
  assert.equal(LEVEL_THRESHOLDS.length, 100);
  assert.equal(LEVEL_THRESHOLDS[99].minXp, 252450);
  assert.equal(calculateLevelFromXp(252449), 99);
  assert.equal(calculateLevelFromXp(252450), 100);
  assert.equal(calculateLevelFromXp(300000), 100);

  // 3. Progress bar math
  const lvl2Progress = getLevelProgress(175); // Mid-way between 100 and 250 (75 / 150 = 50%)
  assert.equal(lvl2Progress.level, 2);
  assert.equal(lvl2Progress.xpIntoLevel, 75);
  assert.equal(lvl2Progress.xpRequiredForNextLevel, 75);
  assert.equal(lvl2Progress.progressPercent, 50);
  assert.equal(lvl2Progress.isMaxLevel, false);

  const maxProgress = getLevelProgress(260000);
  assert.equal(maxProgress.level, 100);
  assert.equal(maxProgress.isMaxLevel, true);
  assert.equal(maxProgress.progressPercent, 100);
}
