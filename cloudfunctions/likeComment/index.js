const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();
const _ = db.command;

const DAY_MS = 24 * 60 * 60 * 1000;
const CN_TZ_OFFSET_MS = 8 * 60 * 60 * 1000;

function getDayStartTs(ts = Date.now()) {
  return Math.floor((ts + CN_TZ_OFFSET_MS) / DAY_MS) * DAY_MS - CN_TZ_OFFSET_MS;
}

exports.main = async (event = {}) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  if (!openid) return { ok: false, error: 'missing_openid' };

  const commentId = String(event.commentId || '').trim();
  if (!commentId) return { ok: false, error: 'missing_comment_id' };

  const dateTs = getDayStartTs(Date.now());
  const likesCol = db.collection('comment_likes');

  const [usedRes, dupRes] = await Promise.all([
    likesCol.where({ openid, dateTs }).limit(20).get(),
    likesCol.where({ openid, dateTs, commentId }).limit(1).get(),
  ]);

  const used = usedRes.data.length;
  if (used >= 10) {
    return { ok: false, reason: 'daily_limit', remaining: 0 };
  }

  if (dupRes.data.length > 0) {
    return { ok: true, duplicated: true, remaining: Math.max(0, 10 - used) };
  }

  const commentRes = await db.collection('comments').doc(commentId).get();
  if (!commentRes.data) {
    return { ok: false, reason: 'comment_not_found' };
  }

  await Promise.all([
    likesCol.add({
      data: {
        commentId,
        openid,
        dateTs,
        createdAt: Date.now(),
      },
    }),
    db.collection('comments').doc(commentId).update({
      data: {
        likeCount: _.inc(1),
      },
    }),
  ]);

  return { ok: true, remaining: Math.max(0, 10 - used - 1) };
};
