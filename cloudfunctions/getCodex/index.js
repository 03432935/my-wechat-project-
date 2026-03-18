const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async () => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  if (!openid) return { ok: false, error: 'missing_openid' };

  const [playerRes, diariesRes] = await Promise.all([
    db.collection('players').where({ openid }).limit(1).get(),
    db.collection('diaries').where({ status: 'online' }).limit(500).get(),
  ]);

  const player = playerRes.data[0] || {};
  const reads = player.codexReads || {};
  const diaries = diariesRes.data || [];

  const statMap = {};
  diaries.forEach((d) => {
    const cid = d.characterId;
    if (!cid) return;
    if (!statMap[cid]) {
      statMap[cid] = { total: 0, read: 0 };
    }
    statMap[cid].total += 1;
    if (reads[d._id]) {
      statMap[cid].read += 1;
    }
  });

  const charMetaMap = {};
  diaries.forEach((d) => {
    const cid = d.characterId;
    if (!cid || charMetaMap[cid]) return;
    charMetaMap[cid] = {
      _id: cid,
      seriesId: d.seriesId || '',
      name: d.characterName || '',
      identity: d.characterIdentity || '',
      age: Number(d.characterAge) || 0,
      tags: d.characterTags || [],
      windowProps: d.windowProps || [],
      palette: d.palette || [],
      coverImage: d.coverImage || '',
      status: d.status || 'online',
      sortOrder: Number(d.sortOrder) || 999,
    };
  });

  const characters = Object.keys(charMetaMap)
    .map((cid) => {
      const c = charMetaMap[cid];
      const stat = statMap[cid] || { total: 0, read: 0 };
      return {
        ...c,
        diaryTotal: stat.total,
        diaryRead: stat.read,
        unlocked: stat.read > 0 || cid === 'char_xiaoling',
      };
    })
    .sort((a, b) => (a.sortOrder || 999) - (b.sortOrder || 999));

  return {
    ok: true,
    characters,
    diaries: diaries.map((d) => ({
      ...d,
      isRead: !!reads[d._id],
    })),
  };
};
