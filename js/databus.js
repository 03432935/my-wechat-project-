export const SCENES = Object.freeze({
  LOADING: 'LOADING',
  BIRTH_INTRO: 'BIRTH_INTRO', // 首次黑屏+文案+起名
  FIRST_DIARY: 'FIRST_DIARY', // 小凌第一篇
  DAILY_DIARY: 'DAILY_DIARY', // 每日随机窗台
  COMMENTS: 'COMMENTS', // 评论区
  CODEX: 'CODEX', // 图鉴（预留）
});

let instance;

/**
 * 整个信鸟小游戏的运行期状态。
 * 真正的持久化由云开发完成，这里只维护当次登录所需的数据。
 */
export default class DataBus {
  frame = 0;
  scene = SCENES.LOADING;

  openid = '';
  player = null; // 云端 players 文档

  todayDiary = null;
  todayDiaryId = '';
  isXiaolingIntro = false;

  todayComments = [];

  constructor() {
    if (instance) return instance;
    instance = this;
  }

  resetRuntime() {
    this.frame = 0;
  }

  goto(scene) {
    this.scene = scene;
  }

  setPlayer(openid, player) {
    this.openid = openid;
    this.player = player;
  }

  setTodayDiary({ diary, diaryId, isXiaoling }) {
    this.todayDiary = diary;
    this.todayDiaryId = diaryId;
    this.isXiaolingIntro = !!isXiaoling;
  }

  setComments(list) {
    this.todayComments = list || [];
  }
}

