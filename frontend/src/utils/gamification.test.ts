import assert from 'node:assert/strict';
import {
  calculateLevelFromXp,
  getLevelProgress,
  getQuestionXpReward,
  ACTIVITY_COMPLETION_BONUS_XP,
} from '../utils/gamification';

export function runGamificationSelfCheck() {
  // 1. Question XP rewards
  assert.equal(getQuestionXpReward('easy', true), 10);
  assert.equal(getQuestionXpReward('medium', true), 20);
  assert.equal(getQuestionXpReward('hard', true), 30);
  assert.equal(getQuestionXpReward('hard', false), 0);
  assert.equal(ACTIVITY_COMPLETION_BONUS_XP, 20);

  // 2. Level thresholds (1: 0, 2: 100, 3: 250, 4: 450, 5: 700)
  assert.equal(calculateLevelFromXp(0), 1);
  assert.equal(calculateLevelFromXp(99), 1);
  assert.equal(calculateLevelFromXp(100), 2);
  assert.equal(calculateLevelFromXp(249), 2);
  assert.equal(calculateLevelFromXp(250), 3);
  assert.equal(calculateLevelFromXp(450), 4);
  assert.equal(calculateLevelFromXp(700), 5);
  assert.equal(calculateLevelFromXp(1200), 5);

  // 3. Progress bar math
  const lvl2Progress = getLevelProgress(175); // Mid-way between 100 and 250 (75 / 150 = 50%)
  assert.equal(lvl2Progress.level, 2);
  assert.equal(lvl2Progress.xpIntoLevel, 75);
  assert.equal(lvl2Progress.xpRequiredForNextLevel, 75);
  assert.equal(lvl2Progress.progressPercent, 50);
  assert.equal(lvl2Progress.isMaxLevel, false);

  const maxProgress = getLevelProgress(750);
  assert.equal(maxProgress.level, 5);
  assert.equal(maxProgress.isMaxLevel, true);
  assert.equal(maxProgress.progressPercent, 100);
}
