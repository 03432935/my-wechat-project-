const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event = {}) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  if (!openid) return { ok: false, error: 'missing_openid' };

  const diaryId = String(event.diaryId || '').trim();
  const content = String(event.content || '').trim().slice(0, 60);
  const presetKey = event.presetKey ? String(event.presetKey).trim() : null;

  if (!diaryId) return { ok: false, error: 'missing_diary_id' };
  if (!content) return { ok: false, error: 'empty_content' };

  const playerRes = await db.collection('players').where({ openid }).limit(1).get();
  const player = playerRes.data[0] || {};

  const now = Date.now();
  const addRes = await db.collection('comments').add({
    data: {
      diaryId,
      openid,
      birdNameSnapshot: player.birdName || '一只无名鸟',
      content,
      presetKey,
      likeCount: 0,
      createdAt: now,
      status: 'normal',
    },
  });

  return {
    ok: true,
    commentId: addRes._id,
    comment: {
      _id: addRes._id,
      diaryId,
      openid,
      birdName: player.birdName || '一只无名鸟',
      content,
      presetKey,
      likeCount: 0,
      createdAt: now,
    },
  };
};
