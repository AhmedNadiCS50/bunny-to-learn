export interface LevelInfo {
  level: number;
  progressPercent: number;
  xpIntoLevel: number;
  xpNeededForNext: number;
}

/**
 * Progressive RPG leveling curve:
 * Level 1 -> 2 requires 500 XP
 * Level 2 -> 3 requires 1000 XP
 * Level 3 -> 4 requires 1500 XP
 * Level L -> L+1 requires L * 500 XP
 */
export function getLevelInfo(xp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  let level = 1;
  let threshold = 0;

  while (true) {
    const step = level * 500;
    if (safeXp < threshold + step) {
      const xpIntoLevel = safeXp - threshold;
      const progressPercent = Math.min(
        100,
        Math.round((xpIntoLevel / step) * 100)
      );
      return {
        level,
        progressPercent,
        xpIntoLevel,
        xpNeededForNext: step,
      };
    }
    threshold += step;
    level += 1;
  }
}
