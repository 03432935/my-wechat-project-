export const SCENES = Object.freeze({
  LOADING: 'LOADING',
  BIRTH_INTRO: 'BIRTH_INTRO',
  BIRD_HOME: 'BIRD_HOME',
  WINDOW_SELECT: 'WINDOW_SELECT',
  FIRST_DIARY: 'FIRST_DIARY',
  DAILY_DIARY: 'DAILY_DIARY',
  COMMENTS: 'COMMENTS',
});

let instance;

export default class DataBus {
  frame = 0;
  scene = SCENES.LOADING;

  openid = '';
  player = null;

  todayDiary = null;
  todayDiaryId = '';
  todayCharacter = null;
  todayPresets = [];
  todayWindowCandidates = [];
  selectedWindowIndex = -1;
  landingDate = '';
  isXiaolingIntro = false;

  todayComments = [];
  likeRemaining = 50;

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

  setTodayDiary({ diary, diaryId, character, isXiaoling, presets, landingDate }) {
    this.todayDiary = diary;
    this.todayDiaryId = diaryId;
    this.todayCharacter = character || null;
    this.isXiaolingIntro = !!isXiaoling;
    this.todayPresets = presets || [];
    this.landingDate = landingDate || '';
  }

  setWindowCandidates(candidates) {
    this.todayWindowCandidates = candidates || [];
    this.selectedWindowIndex = -1;
  }

  selectWindowCandidate(index) {
    if (!Array.isArray(this.todayWindowCandidates)) return false;
    const picked = this.todayWindowCandidates[index];
    if (!picked) return false;
    this.selectedWindowIndex = index;
    this.setTodayDiary(picked);
    return true;
  }

  setComments(list) {
    this.todayComments = list || [];
  }

  setLikeRemaining(remaining) {
    this.likeRemaining = Number.isFinite(remaining) ? remaining : 0;
  }

}
