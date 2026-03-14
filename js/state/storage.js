const SAVE_KEY = 'DIARY_BUTTERFLY_SAVE_V1';

export function newSave() {
  return {
    dew: 30,
    decor: { id: 'DECOR_GLASSFLOWER' },
    unlockedCharacterIds: [],
    diaryCollected: {},
    pouchInventory: {
      POUCH_BASIC: 3,
    },
    travel: {
      isTraveling: false,
      recipeId: null,
      startedAt: 0,
      endsAt: 0,
      lastLoot: null,
    },
  };
}

export function loadSave() {
  try {
    const data = wx.getStorageSync(SAVE_KEY);
    if (!data) return null;
    if (typeof data !== 'object') return null;

    // 轻量兜底合并，防止缺字段
    const base = newSave();
    return {
      ...base,
      ...data,
      decor: data.decor || base.decor,
      unlockedCharacterIds: data.unlockedCharacterIds || base.unlockedCharacterIds,
      diaryCollected: data.diaryCollected || base.diaryCollected,
      pouchInventory: data.pouchInventory || base.pouchInventory,
      travel: { ...base.travel, ...(data.travel || {}) },
    };
  } catch (e) {
    return null;
  }
}

export function saveNow(save) {
  try {
    wx.setStorageSync(SAVE_KEY, save);
  } catch (e) {
    // ignore
  }
}

