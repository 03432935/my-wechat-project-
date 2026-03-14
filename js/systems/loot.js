import { CHARACTERS } from '../content/characters';
import { DIARIES } from '../content/diaries';

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function pickWeighted(items, weightFn) {
  const weights = items.map((it) => Math.max(0, weightFn(it) || 0));
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) return null;
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1] || null;
}

function rollRarity({ rarityBoost = 0, moodBonus = 0 }) {
  // 基础：R 82%，SR 16%，SSR 2%
  // 加成：优先加到稀有（SR/SSR），并做上限钳制
  const boost = clamp01((rarityBoost || 0) + (moodBonus || 0));
  const baseSSR = 0.02;
  const baseSR = 0.16;
  const extraSSR = boost * 0.35; // 最高+0.35*boost
  const extraSR = boost * 0.65;

  const pSSR = clamp01(baseSSR + extraSSR);
  const pSR = clamp01(baseSR + extraSR);
  const pR = clamp01(1 - pSSR - pSR);

  const r = Math.random();
  if (r < pSSR) return 'SSR';
  if (r < pSSR + pSR) return 'SR';
  return 'R';
}

export function rollDiaryLoot({ recipe, moodBonus, collectedMap }) {
  const rarity = rollRarity({ rarityBoost: recipe?.rarityBoost, moodBonus });
  const targetTags = recipe?.targetTags || [];

  const character = pickWeighted(CHARACTERS, (c) => {
    if (!targetTags.length) return 1;
    const hit = targetTags.some((t) => (c.tags || []).includes(t));
    return hit ? 3 : 1;
  });

  const pool = DIARIES.filter((d) => d.characterId === character.id && d.rarity === rarity);
  const uncollected = pool.filter((d) => !collectedMap?.[d.id]);

  let picked = null;
  let isNew = false;
  if (uncollected.length) {
    picked = uncollected[Math.floor(Math.random() * uncollected.length)];
    isNew = true;
  } else if (pool.length) {
    picked = pool[Math.floor(Math.random() * pool.length)];
  } else {
    // 兜底：该角色该稀有暂无内容，则从全局同稀有抽
    const globalPool = DIARIES.filter((d) => d.rarity === rarity);
    picked = globalPool[Math.floor(Math.random() * globalPool.length)];
    isNew = !collectedMap?.[picked.id];
  }

  const dewReward = isNew ? (rarity === 'SSR' ? 12 : rarity === 'SR' ? 6 : 3) : 2;

  return {
    characterId: picked.characterId,
    diaryId: picked.id,
    rarity,
    isNew,
    dewReward,
  };
}

