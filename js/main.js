import './render';
import BackGround from './runtime/background';
import DataBus, { SCENES } from './databus';
import BirthScene from './scenes/birthScene';
import BirdHomeScene from './scenes/birdHomeScene';
import WindowSelectScene from './scenes/windowSelectScene';
import WindowScene from './scenes/windowScene';
import CommentScene from './scenes/commentScene';
import { preloadGeneratedAssets } from './state/assets';
import {
  cloudLogin,
  getTodayDiary,
  loadComments,
  updatePlayer,
  getLikeStats,
  getTodayWindowCandidates,
} from './state/serverSave';

const ctx = canvas.getContext('2d');

GameGlobal.databus = new DataBus();

export default class Main {
  aniId = 0;
  bg = new BackGround();

  birthScene = new BirthScene();
  birdHomeScene = new BirdHomeScene();
  windowSelectScene = new WindowSelectScene();
  windowScene = new WindowScene();
  commentScene = new CommentScene();

  enteringPortal = false;

  constructor() {
    this.init()
      .catch((err) => {
        console.error('init_failed', err);
        const databus = GameGlobal.databus;
        if (databus.scene === SCENES.LOADING) {
          databus.goto(SCENES.BIRTH_INTRO);
        }
      })
      .finally(() => {
        this.start();
      });
    wx.onTouchStart(this.handleTouch.bind(this));
    wx.onTouchMove(this.handleTouchMove.bind(this));
    wx.onTouchEnd(this.handleTouchEnd.bind(this));
  }

  async init() {
    await preloadGeneratedAssets();

    const loginRes = await cloudLogin('');
    const databus = GameGlobal.databus;
    databus.setPlayer(loginRes.openid, loginRes.player);

    if (loginRes.isNew || !loginRes.player.birdName) {
      databus.goto(SCENES.BIRTH_INTRO);
      return;
    }

    databus.goto(SCENES.BIRD_HOME);
  }

  async enterPortalAndLoadDiary() {
    if (this.enteringPortal) return;
    this.enteringPortal = true;
    const databus = GameGlobal.databus;

    try {
      const todayRes = await getTodayDiary(databus.player);
      if (todayRes.isXiaoling) {
        databus.setTodayDiary(todayRes);
        await this.syncDiaryRuntime(todayRes.diaryId);
        if (todayRes.dayIndex) {
          const player = await updatePlayer(databus.openid, {
            xiaolingProgress: todayRes.dayIndex,
            hasFinishedXiaolingIntro: todayRes.dayIndex >= 7,
          });
          databus.setPlayer(databus.openid, player);
        }
        databus.goto(SCENES.FIRST_DIARY);
        return;
      }

      const windows = await getTodayWindowCandidates(databus.player, 4);
      databus.setWindowCandidates(windows);
      databus.goto(SCENES.WINDOW_SELECT);
    } catch (err) {
      console.error('enter_portal_failed', err);
      databus.goto(SCENES.BIRD_HOME);
    } finally {
      this.enteringPortal = false;
    }
  }

  async syncDiaryRuntime(diaryId) {
    const databus = GameGlobal.databus;
    if (!diaryId) return;
    try {
      const comments = await loadComments(diaryId, { limit: 50, page: 1 });
      databus.setComments(comments);

      const likeStats = await getLikeStats();
      databus.setLikeRemaining(likeStats.remaining);
    } catch (err) {
      console.error('sync_diary_runtime_failed', err);
    }
  }

  async selectWindowAndOpen(index) {
    const databus = GameGlobal.databus;
    const ok = databus.selectWindowCandidate(index);
    if (!ok) return;
    try {
      if (databus.todayDiaryId) {
        const comments = await loadComments(databus.todayDiaryId, { limit: 50, page: 1 });
        databus.setComments(comments);
      }
      const likeStats = await getLikeStats();
      databus.setLikeRemaining(likeStats.remaining);
      databus.goto(SCENES.DAILY_DIARY);
    } catch (err) {
      console.error('select_window_failed', err);
      databus.goto(SCENES.WINDOW_SELECT);
    }
  }

  async handleTouch(event) {
    const scene = GameGlobal.databus.scene;
    if (scene === SCENES.BIRTH_INTRO) {
      await this.birthScene.onTouch(event);
      return;
    }
    if (scene === SCENES.BIRD_HOME) {
      const action = this.birdHomeScene.onTouch(event);
      if (action && action.action === 'enter_portal') {
        await this.enterPortalAndLoadDiary();
      }
      return;
    }
    if (scene === SCENES.WINDOW_SELECT) {
      const action = this.windowSelectScene.onTouch(event);
      if (action && action.action === 'select_window') {
        await this.selectWindowAndOpen(action.index);
      }
      return;
    }
    if (scene === SCENES.FIRST_DIARY || scene === SCENES.DAILY_DIARY) {
      await this.windowScene.onTouch(event);
      return;
    }
    if (scene === SCENES.COMMENTS) {
      await this.commentScene.onTouch(event);
      return;
    }
  }

  async handleTouchMove(event) {
    const scene = GameGlobal.databus.scene;
    if (scene === SCENES.COMMENTS) {
      this.commentScene.onTouchMove(event);
    }
  }

  async handleTouchEnd(event) {
    const scene = GameGlobal.databus.scene;
    if (scene === SCENES.COMMENTS) {
      this.commentScene.onTouchEnd(event);
    }
  }

  start() {
    GameGlobal.databus.resetRuntime();
    cancelAnimationFrame(this.aniId);
    this.aniId = requestAnimationFrame(this.loop.bind(this));
  }

  render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const scene = GameGlobal.databus.scene;
    if (scene === SCENES.BIRTH_INTRO) {
      this.bg.update();
      this.bg.render(ctx);
      this.birthScene.render(ctx);
    } else if (scene === SCENES.BIRD_HOME) {
      this.birdHomeScene.render(ctx, this.enteringPortal);
    } else if (scene === SCENES.WINDOW_SELECT) {
      this.windowSelectScene.render(ctx);
    } else if (scene === SCENES.FIRST_DIARY || scene === SCENES.DAILY_DIARY) {
      this.windowScene.render(ctx);
    } else if (scene === SCENES.COMMENTS) {
      this.commentScene.render(ctx);
    }
  }

  update() {
    GameGlobal.databus.frame += 1;
    if (GameGlobal.databus.scene === SCENES.BIRD_HOME) {
      this.birdHomeScene.update();
    }
  }

  loop() {
    this.update();
    this.render();
    this.aniId = requestAnimationFrame(this.loop.bind(this));
  }
}
