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
  if (!openid) {
    return { ok: false, error: 'missing_openid' };
  }

  const birdName = String(event.birdName || '').trim().slice(0, 12);
  const players = db.collection('players');
  const found = await players.where({ openid }).limit(1).get();

  if (found.data.length > 0) {
    const old = found.data[0];
    const now = Date.now();
    await players.doc(old._id).update({
      data: {
        updatedAt: now,
        lastLoginAt: now,
        lastLoginDayTs: getDayStartTs(now),
        loginCount: _.inc(1),
        ...(birdName && !old.birdName ? { birdName } : {}),
      },
    });

    const refreshed = await players.doc(old._id).get();
    return { ok: true, openid, isNew: false, player: refreshed.data };
  }

  const now = Date.now();
  const player = {
    openid,
    birdName,
    createdAt: now,
    updatedAt: now,
    loginCount: 1,
    lastLoginAt: now,
    lastLoginDayTs: getDayStartTs(now),
    hasReadIntroDiary: false,
    codexReads: {},
  };

  const addRes = await players.add({ data: player });
  return { ok: true, openid, isNew: true, player: { ...player, _id: addRes._id } };
};
