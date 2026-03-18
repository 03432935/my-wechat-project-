const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

const DAY_MS = 24 * 60 * 60 * 1000;
const CN_TZ_OFFSET_MS = 8 * 60 * 60 * 1000;

function getDayStartTs(ts = Date.now()) {
  return Math.floor((ts + CN_TZ_OFFSET_MS) / DAY_MS) * DAY_MS - CN_TZ_OFFSET_MS;
}

function hashCode(text) {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) {
    h = (h << 5) - h + text.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function pickCharacterFromDiary(diary) {
  return {
    id: diary.characterId || '',
    seriesId: diary.seriesId || '',
    name: diary.characterName || '',
    identity: diary.characterIdentity || '',
    age: Number(diary.characterAge) || 0,
    tags: diary.characterTags || [],
    windowProps: diary.windowProps || [],
    palette: diary.palette || [],
    coverImage: diary.coverImage || '',
  };
}

function normalizeDiary(diary, presets, dayTs) {
  return {
    diaryId: diary._id,
    diary: {
      id: diary._id,
      characterId: diary.characterId,
      title: diary.title || '',
      dateLabel: diary.dateLabel || '',
      contentLines: diary.contentLines || [],
      footer: diary.footer || '',
    },
    character: pickCharacterFromDiary(diary),
    presets,
    landingDateTs: dayTs,
    isXiaoling: !!diary.isIntro,
  };
}

async function loadPresets(diaryId) {
  const presetCol = db.collection('preset_phrases');
  const [globalRes, diaryRes] = await Promise.all([
    presetCol.where({ scope: 'global', status: 'online' }).orderBy('weight', 'desc').limit(5).get(),
    presetCol
      .where({ scope: 'diary', targetId: diaryId, status: 'online' })
      .orderBy('weight', 'desc')
      .limit(3)
      .get(),
  ]);

  const list = [];
  diaryRes.data.forEach((p) => {
    list.push({ key: p._id, text: p.text || '' });
  });
  globalRes.data.forEach((p) => {
    list.push({ key: p._id, text: p.text || '' });
  });
  return list.slice(0, 5);
}

exports.main = async (event = {}) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  if (!openid) return { ok: false, error: 'missing_openid' };

  const dateTs = Number(event.dateTs) || getDayStartTs(Date.now());
  const wantedCount = Math.max(1, Math.min(Number(event.count) || 4, 6));

  const [playerRes, cachedRes] = await Promise.all([
    db.collection('players').where({ openid }).limit(1).get(),
    db.collection('daily_windows').where({ openid, dateTs }).limit(1).get(),
  ]);

  const player = playerRes.data[0] || null;

  if (cachedRes.data.length > 0) {
    const cached = cachedRes.data[0];
    const ids = cached.windowDiaryIds || [];
    if (ids.length > 0) {
      const diaryRes = await db.collection('diaries').where({ _id: _.in(ids) }).limit(Math.min(ids.length, 20)).get();

      const diaryMap = new Map();
      diaryRes.data.forEach((d) => diaryMap.set(d._id, d));

      const windows = [];
      for (let i = 0; i < ids.length; i += 1) {
        const diary = diaryMap.get(ids[i]);
        if (!diary) continue;
        const presets = await loadPresets(diary._id);
        windows.push(normalizeDiary(diary, presets, dateTs));
      }
      return { ok: true, fromCache: true, windows };
    }
  }

  const diariesRes = await db
    .collection('diaries')
    .where({
      status: 'online',
      isIntro: _.neq(true),
    })
    .limit(200)
    .get();

  const diaries = diariesRes.data || [];
  if (diaries.length === 0) {
    return { ok: true, windows: [] };
  }

  const seed = hashCode(`${dateTs}-${player?.createdAt || 0}-${player?.birdName || ''}`);
  const rotated = [];
  for (let i = 0; i < diaries.length; i += 1) {
    rotated.push(diaries[(seed + i) % diaries.length]);
  }

  const picked = [];
  const usedCharacter = new Set();
  for (let i = 0; i < rotated.length && picked.length < wantedCount; i += 1) {
    const diary = rotated[i];
    if (!usedCharacter.has(diary.characterId)) {
      usedCharacter.add(diary.characterId);
      picked.push(diary);
    }
  }

  if (picked.length < wantedCount) {
    for (let i = 0; i < rotated.length && picked.length < wantedCount; i += 1) {
      const diary = rotated[i];
      if (!picked.find((d) => d._id === diary._id)) {
        picked.push(diary);
      }
    }
  }

  const windows = [];
  for (let i = 0; i < picked.length; i += 1) {
    const diary = picked[i];
    const presets = await loadPresets(diary._id);
    windows.push(normalizeDiary(diary, presets, dateTs));
  }

  const now = Date.now();
  await db.collection('daily_windows').add({
    data: {
      openid,
      dateTs,
      windowDiaryIds: picked.map((d) => d._id),
      createdAt: now,
      updatedAt: now,
    },
  });

  return { ok: true, fromCache: false, windows };
};
