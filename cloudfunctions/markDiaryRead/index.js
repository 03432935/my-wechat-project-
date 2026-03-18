const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event = {}) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  if (!openid) return { ok: false, error: 'missing_openid' };

  const diaryId = String(event.diaryId || '').trim();
  if (!diaryId) return { ok: false, error: 'missing_diary_id' };

  const players = db.collection('players');
  const found = await players.where({ openid }).limit(1).get();
  if (found.data.length === 0) return { ok: false, error: 'player_not_found' };

  const player = found.data[0];
  const codexReads = { ...(player.codexReads || {}) };
  codexReads[diaryId] = true;

  await players.doc(player._id).update({
    data: {
      codexReads,
      updatedAt: Date.now(),
    },
  });

  return { ok: true, diaryId };
};
