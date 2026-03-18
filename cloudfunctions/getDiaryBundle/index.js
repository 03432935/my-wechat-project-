const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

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
  diaryRes.data.forEach((p) => list.push({ key: p._id, text: p.text || '' }));
  globalRes.data.forEach((p) => list.push({ key: p._id, text: p.text || '' }));
  return list.slice(0, 5);
}

exports.main = async (event = {}) => {
  const diaryId = String(event.diaryId || '').trim();
  if (!diaryId) return { ok: false, error: 'missing_diary_id' };

  const diaryRes = await db.collection('diaries').doc(diaryId).get();
  const diary = diaryRes.data;
  if (!diary) return { ok: false, error: 'diary_not_found' };

  const presets = await loadPresets(diaryId);

  return {
    ok: true,
    diaryId,
    diary: {
      id: diary._id,
      characterId: diary.characterId,
      title: diary.title || '',
      dateLabel: diary.dateLabel || '',
      contentLines: diary.contentLines || [],
      footer: diary.footer || '',
    },
    character: {
      id: diary.characterId || '',
      seriesId: diary.seriesId || '',
      name: diary.characterName || '',
      identity: diary.characterIdentity || '',
      age: Number(diary.characterAge) || 0,
      tags: diary.characterTags || [],
      windowProps: diary.windowProps || [],
      palette: diary.palette || [],
      coverImage: diary.coverImage || '',
    },
    presets,
  };
};
