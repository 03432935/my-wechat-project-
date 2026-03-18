const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

exports.main = async (event = {}) => {
  const diaryId = String(event.diaryId || '').trim();
  if (!diaryId) return { ok: false, error: 'missing_diary_id' };

  const page = Math.max(1, Number(event.page) || 1);
  const pageSize = Math.max(1, Math.min(Number(event.pageSize) || 20, 50));
  const skip = (page - 1) * pageSize;

  const col = db.collection('comments');
  const [listRes, countRes] = await Promise.all([
    col
      .where({ diaryId, status: 'normal' })
      .orderBy('likeCount', 'desc')
      .orderBy('createdAt', 'desc')
      .skip(skip)
      .limit(pageSize)
      .get(),
    col.where({ diaryId, status: 'normal' }).count(),
  ]);

  return {
    ok: true,
    page,
    pageSize,
    total: countRes.total,
    hasMore: skip + listRes.data.length < countRes.total,
    comments: listRes.data,
  };
};
