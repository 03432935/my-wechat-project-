const PLAYER_KEY = 'BIRD_MOCK_PLAYER';
const COMMENTS_KEY = 'BIRD_MOCK_COMMENTS';

// 小凌 7 篇日记的本地 mock 数据（可后续替换为云端数据）
const XIAOLING_DIARIES = [
  {
    id: 'xiaoling-01',
    title: '转学的第一天',
    dateLabel: '九月初七',
    contentLines: [
      '今天是我转学来的第一天。',
      '新学校很大，我迷路了三次。',
      '第三次迷路的时候，有个女孩走过来，什么都没说，只是对我笑了笑，然后指了指教学楼的方向。',
      '我想问她的名字，但她已经走远了，只看到她的书包上挂着一只毛绒小鸟。',
      '如果明天还能遇到她，我一定要说声谢谢。',
    ],
    footer: '——小凌',
  },
  {
    id: 'xiaoling-02',
    title: '今天又看到她了',
    dateLabel: '九月初八',
    contentLines: [
      '今天在图书馆，又看到那个书包上挂着小鸟的女孩。',
      '她在靠窗的位置看书，阳光打在她的头发上。',
      '我站在书架后面，看了她很久，想过去说话，但不敢。',
      '如果明天还能遇到她，我一定要鼓起勇气。',
    ],
    footer: '——小凌',
  },
  {
    id: 'xiaoling-03',
    title: '她叫阿暖',
    dateLabel: '九月初九',
    contentLines: [
      '今天终于知道她的名字了，她叫阿暖。',
      '放学后，我在校门口看到她，她往街口的茶馆走去。',
      '阿姨喊她去帮忙，我才听见这个名字。',
      '原来她放学后会在茶馆里工作，难怪每天都那么匆忙。',
    ],
    footer: '——小凌',
  },
  {
    id: 'xiaoling-04',
    title: '一起去买包子',
    dateLabel: '九月初十',
    contentLines: [
      '放学路上，我和阿暖一起走到街角的包子铺。',
      '阿桂叔今天还是很热情，多给了阿暖一个包子。',
      '阿暖把包子掰成两半，递给我一半，说：你尝尝，这家很好吃。',
      '咬下去的时候，我突然觉得，这个城市也没有那么陌生了。',
    ],
    footer: '——小凌',
  },
  {
    id: 'xiaoling-05',
    title: '她送我一只小鸟',
    dateLabel: '九月十一',
    contentLines: [
      '今天的茶馆有点空，阿暖就拿出一张包装纸，慢慢折东西。',
      '她折了一只小小的纸鸟，翅膀有点歪，但看起来很认真。',
      '她把纸鸟递给我，说：给你，挂在书包上吧。',
      '我认真地把它系在拉链上，走路的时候，它在我身边一下一下地晃。',
    ],
    footer: '——小凌',
  },
  {
    id: 'xiaoling-06',
    title: '阿暖的秘密',
    dateLabel: '九月十二',
    contentLines: [
      '今天阿暖小声跟我说了一个秘密。',
      '她说她喜欢一个画画的女孩，每天都会绕远路，从画坊门口经过。',
      '她不敢靠太近，只是远远地看一眼那扇开着的窗。',
      '我听着她说话，突然觉得风也变得很轻。',
    ],
    footer: '——小凌',
  },
  {
    id: 'xiaoling-07',
    title: '窗台上的鸟',
    dateLabel: '九月十三',
    contentLines: [
      '今天写日记的时候，窗台上又落了一只鸟。',
      '它从第一天就在了，看着我迷路，看着我鼓起勇气，看着我交到朋友。',
      '如果你就是那只鸟——谢谢你。',
      '明天我就要搬去学校宿舍了，这个窗台不会再有我的日记。',
      '但你可以飞去别的窗台，认识别的女孩。她们也在等你。',
    ],
    footer: '——小凌',
  },
];

function loadPlayer() {
  try {
    const data = wx.getStorageSync(PLAYER_KEY);
    if (data && typeof data === 'object') return data;
  } catch (e) {
    // ignore
  }
  return null;
}

function savePlayer(player) {
  try {
    wx.setStorageSync(PLAYER_KEY, player);
  } catch (e) {
    // ignore
  }
}

function loadCommentsStore() {
  try {
    const data = wx.getStorageSync(COMMENTS_KEY);
    if (data && typeof data === 'object') return data;
  } catch (e) {
    // ignore
  }
  return {};
}

function saveCommentsStore(store) {
  try {
    wx.setStorageSync(COMMENTS_KEY, store);
  } catch (e) {
    // ignore
  }
}

/**
 * mock 登录：用本地 storage 代替云端 players 集合。
 */
export async function cloudLogin(birdNameIfNew = '') {
  let player = loadPlayer();
  const isNew = !player;

  if (!player) {
    const now = Date.now();
    player = {
      birdName: birdNameIfNew || '',
      createdAt: now,
      updatedAt: now,
      loginCount: 1,
      lastLoginDate: '',
      hasFinishedXiaolingIntro: false,
      xiaolingProgress: 0,
    };
    savePlayer(player);
  } else {
    player = {
      ...player,
      loginCount: (player.loginCount || 0) + 1,
      updatedAt: Date.now(),
    };
    savePlayer(player);
  }

  return {
    openid: 'mock-openid',
    isNew,
    player,
  };
}

export async function updatePlayer(openid, patch) {
  const old = loadPlayer() || {};
  const next = {
    ...old,
    ...patch,
    updatedAt: Date.now(),
  };
  savePlayer(next);
}

/**
 * 根据玩家当前状态，返回今天要阅读的日记（完全本地 mock）。
 */
export async function getTodayDiary(player) {
  if (!player || !player.hasFinishedXiaolingIntro) {
    const idx = Math.min((player?.xiaolingProgress || 0) + 1, 7) - 1;
    const diary = XIAOLING_DIARIES[idx];
    return {
      diary,
      diaryId: diary.id,
      isXiaoling: true,
      dayIndex: idx + 1,
    };
  }

  // 随机降落模式：先简单从小凌 7 篇中随机一篇
  const diary =
    XIAOLING_DIARIES[Math.floor(Math.random() * XIAOLING_DIARIES.length)];
  return {
    diary,
    diaryId: diary.id,
    isXiaoling: false,
  };
}

export async function loadComments(diaryId, limit = 50) {
  if (!diaryId) return [];
  const store = loadCommentsStore();
  const list = store[diaryId] || [];
  // 简单按 likeCount / 时间倒序
  return list
    .slice()
    .sort((a, b) => {
      if ((b.likeCount || 0) !== (a.likeCount || 0)) {
        return (b.likeCount || 0) - (a.likeCount || 0);
      }
      return (b.createdAt || 0) - (a.createdAt || 0);
    })
    .slice(0, limit);
}

export async function createComment({ diaryId, content, presetKey, birdName }) {
  if (!diaryId || !content) return null;
  const store = loadCommentsStore();
  const list = store[diaryId] || [];
  const now = Date.now();

  const comment = {
    id: `c_${now}_${Math.floor(Math.random() * 1000)}`,
    diaryId,
    birdName: birdName || '一只无名鸟',
    content,
    presetKey: presetKey || null,
    likeCount: 0,
    createdAt: now,
  };

  list.push(comment);
  store[diaryId] = list;
  saveCommentsStore(store);
  return { ok: true, id: comment.id };
}

export async function likeComment(commentId) {
  if (!commentId) return;
  const store = loadCommentsStore();
  let changed = false;

  Object.keys(store).forEach((diaryId) => {
    const list = store[diaryId] || [];
    list.forEach((c) => {
      if (c.id === commentId) {
        c.likeCount = (c.likeCount || 0) + 1;
        changed = true;
      }
    });
  });

  if (changed) {
    saveCommentsStore(store);
  }
}

