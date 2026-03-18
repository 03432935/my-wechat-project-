import {
  API_BASE_URL,
  API_TIMEOUT_MS,
} from './serverConfig';

function normalizeBaseUrl(baseUrl) {
  if (!baseUrl) return '';
  return baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
}

function normalizeDiaryId(diaryId) {
  const raw = String(diaryId || '').trim();
  const m = raw.match(/^(.*-)(\d)$/);
  if (!m) return raw;
  return `${m[1]}0${m[2]}`;
}

function normalizeCharacterId(characterId) {
  const raw = String(characterId || '').trim();
  if (!raw) return '';
  if (raw.startsWith('char_')) return raw;
  return `char_${raw}`;
}

function mapPresets(presets) {
  if (!Array.isArray(presets)) return [];
  return presets
    .map((item, index) => {
      if (typeof item === 'string') {
        return {
          key: `preset_${index}`,
          text: item,
        };
      }
      return {
        key: item?.key || `preset_${index}`,
        text: item?.text || '',
      };
    })
    .filter((item) => item.text);
}

function request({ method = 'GET', path, data, authToken }) {
  const baseUrl = normalizeBaseUrl(API_BASE_URL);
  if (!baseUrl) {
    return Promise.reject(new Error('API_BASE_URL_NOT_CONFIGURED'));
  }
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${baseUrl}${path}`,
      method,
      timeout: API_TIMEOUT_MS,
      data,
      header: {
        'content-type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data || {});
          return;
        }
        console.error('api_request_failed', {
          method,
          path,
          statusCode: res.statusCode,
          responseData: res.data,
        });
        const err = new Error(`HTTP_${res.statusCode}`);
        err.statusCode = res.statusCode;
        err.responseData = res.data;
        err.path = path;
        err.method = method;
        reject(err);
      },
      fail(err) {
        reject(err || new Error('NETWORK_ERROR'));
      },
    });
  });
}

function wxLoginCode() {
  return new Promise((resolve, reject) => {
    wx.login({
      success(res) {
        if (res && res.code) {
          resolve(res.code);
          return;
        }
        reject(new Error('WX_LOGIN_EMPTY_CODE'));
      },
      fail(err) {
        reject(err || new Error('WX_LOGIN_FAILED'));
      },
    });
  });
}

function getLocalToken() {
  try {
    return wx.getStorageSync('BIRD_API_TOKEN') || '';
  } catch (e) {
    return '';
  }
}

function clearLocalToken() {
  try {
    wx.removeStorageSync('BIRD_API_TOKEN');
  } catch (e) {
    // ignore storage errors
  }
}

function setLocalToken(token) {
  if (!token) return;
  try {
    wx.setStorageSync('BIRD_API_TOKEN', token);
  } catch (e) {
    // ignore storage errors
  }
}

function mapDiaryBundle(payload = {}) {
  const diary = payload.diary || {};
  const rawCharacter = payload.character || {};
  const rawCharacterId =
    typeof rawCharacter === 'string'
      ? rawCharacter
      : rawCharacter.id || rawCharacter.characterId || diary.characterId || '';
  const normalizedCharacterId = normalizeCharacterId(rawCharacterId);
  const contentLines = Array.isArray(diary.contentLines)
    ? diary.contentLines
    : Array.isArray(diary.content)
      ? diary.content
      : [];

  return {
    diary: {
      ...diary,
      contentLines,
      title: diary.title || '',
      dateLabel: diary.dateLabel || '',
      footer: diary.footer || '',
    },
    diaryId: payload.diaryId || diary.id || diary._id || '',
    character: {
      ...(typeof rawCharacter === 'object' ? rawCharacter : {}),
      id: normalizedCharacterId,
      name: (typeof rawCharacter === 'object' ? rawCharacter.name : '') || diary.characterName || '',
      identity:
        (typeof rawCharacter === 'object' ? rawCharacter.identity : '') ||
        diary.characterIdentity ||
        '',
      windowProps:
        typeof rawCharacter === 'object' && Array.isArray(rawCharacter.windowProps)
          ? rawCharacter.windowProps
          : [],
      palette:
        typeof rawCharacter === 'object' && Array.isArray(rawCharacter.palette)
          ? rawCharacter.palette
          : [],
    },
    isXiaoling: !!payload.isXiaoling,
    dayIndex: payload.dayIndex || 0,
    presets: mapPresets(payload.presets),
    landingDate: payload.landingDate || '',
  };
}

function mapComments(list) {
  if (!Array.isArray(list)) return [];
  const normalizeTs = (value) => {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'string') {
      const asNum = Number(value);
      if (Number.isFinite(asNum)) return asNum;
      const asDate = Date.parse(value);
      if (Number.isFinite(asDate)) return asDate;
    }
    return 0;
  };
  return list.map((item) => ({
    id: item.id || item.commentId || item._id || '',
    diaryId: item.diaryId || '',
    birdName: item.birdName || item.birdNameSnapshot || '一只无名鸟',
    content: item.content || '',
    likeCount: item.likeCount || 0,
    createdAt: normalizeTs(item.createdAt),
  }));
}

async function reloginAndRefreshToken() {
  const code = await wxLoginCode();
  const payload = await request({
    method: 'POST',
    path: '/v1/auth/login',
    data: { code },
  });
  if (!payload.token) {
    throw new Error('TOKEN_REFRESH_FAILED');
  }
  setLocalToken(payload.token);
}

async function requestWithAuth({ method = 'GET', path, data, retry = true }) {
  const token = getLocalToken();
  try {
    return await request({
      method,
      path,
      data,
      authToken: token,
    });
  } catch (err) {
    if (retry && err && err.message === 'HTTP_401') {
      clearLocalToken();
      await reloginAndRefreshToken();
      const refreshedToken = getLocalToken();
      return request({
        method,
        path,
        data,
        authToken: refreshedToken,
      });
    }
    throw err;
  }
}

export async function cloudLogin(birdNameIfNew = '') {
  const code = await wxLoginCode();
  const payload = await request({
    method: 'POST',
    path: '/v1/auth/login',
    data: { code, birdName: birdNameIfNew },
  });

  setLocalToken(payload.token || '');

  return {
    openid: payload.openid || payload.player?.openid || '',
    isNew: !!payload.isNew,
    player: payload.player || {},
  };
}

export async function updatePlayer(openid, patch) {
  const payload = await requestWithAuth({
    method: 'PATCH',
    path: '/v1/players/me',
    data: patch,
  });

  return payload.player || payload;
}

export async function getTodayDiary(player) {
  const payload = await requestWithAuth({
    method: 'GET',
    path: '/v1/diaries/today',
  });
  return mapDiaryBundle(payload);
}

export async function getTodayWindowCandidates(player, count = 4) {
  const payload = await requestWithAuth({
    method: 'GET',
    path: `/v1/windows/today?count=${encodeURIComponent(count)}`,
  });

  if (!Array.isArray(payload.windows)) return [];
  return payload.windows.map((item) => mapDiaryBundle(item));
}

export async function getDiaryBundleById(diaryId) {
  const apiDiaryId = normalizeDiaryId(diaryId);
  const payload = await requestWithAuth({
    method: 'GET',
    path: `/v1/diaries/${encodeURIComponent(apiDiaryId)}/bundle`,
  });

  return mapDiaryBundle(payload);
}

export async function loadComments(diaryId, options = 50) {
  const parsed =
    typeof options === 'number'
      ? { limit: options, page: 1 }
      : {
          limit: Number(options?.limit || 50),
          page: Number(options?.page || 1),
        };
  const limit = Math.max(1, parsed.limit || 50);
  const page = Math.max(1, parsed.page || 1);
  const apiDiaryId = normalizeDiaryId(diaryId);
  const payload = await requestWithAuth({
    method: 'GET',
    path:
      `/v1/diaries/${encodeURIComponent(apiDiaryId)}/comments` +
      `?limit=${encodeURIComponent(limit)}&page=${encodeURIComponent(page)}`,
  });

  const mapped = mapComments(payload.comments || payload.list || []);
  return mapped.sort((a, b) => b.createdAt - a.createdAt);
}

export async function createComment({ diaryId, content, presetKey, birdName }) {
  const apiDiaryId = normalizeDiaryId(diaryId);
  const safeContent = String(content || '').trim().slice(0, 120);
  const safeBirdName = String(birdName || '').trim().slice(0, 32);
  const reqBody = { content: safeContent };
  if (presetKey) {
    reqBody.presetKey = String(presetKey);
  }
  if (safeBirdName) {
    reqBody.birdName = safeBirdName;
  }
  const payload = await requestWithAuth({
    method: 'POST',
    path: `/v1/diaries/${encodeURIComponent(apiDiaryId)}/comments`,
    data: reqBody,
  });

  return {
    ok: payload.ok !== false,
    id: payload.commentId || payload.id || payload._id || '',
    remaining: Number.isFinite(payload.remaining) ? payload.remaining : undefined,
    code: payload.code || '',
    message: payload.message || '',
  };
}

export async function likeComment(commentId) {
  const payload = await requestWithAuth({
    method: 'POST',
    path: `/v1/comments/${encodeURIComponent(commentId)}/like`,
  });

  return {
    ok: payload.ok !== false,
    alreadyLiked: !!payload.alreadyLiked,
    remaining: Number.isFinite(payload.remaining) ? payload.remaining : 0,
  };
}

export async function getLikeStats() {
  const payload = await requestWithAuth({
    method: 'GET',
    path: '/v1/likes/stats',
  });

  const used = Number(payload.used || 0);
  const remaining = Number(payload.remaining || 0);
  return { used, remaining };
}
