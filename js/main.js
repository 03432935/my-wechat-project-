import './render';
import BackGround from './runtime/background';
import DataBus, { SCENES } from './databus';
import BirthScene from './scenes/birthScene';
import WindowScene from './scenes/windowScene';
import CommentScene from './scenes/commentScene';
import {
  cloudLogin,
  getTodayDiary,
  loadComments,
  updatePlayer,
} from './state/cloudSave';

const ctx = canvas.getContext('2d');

GameGlobal.databus = new DataBus();

export default class Main {
  aniId = 0;
  bg = new BackGround();

  birthScene = new BirthScene();
  windowScene = new WindowScene();
  commentScene = new CommentScene();

  constructor() {
    this.init().then(() => {
      this.start();
    });
    wx.onTouchStart(this.handleTouch.bind(this));
  }

  async init() {
    // 先进行云登录，判断是否首次进入
    const loginRes = await cloudLogin('');
    const databus = GameGlobal.databus;
    databus.setPlayer(loginRes.openid, loginRes.player);

    if (loginRes.isNew || !loginRes.player.birdName) {
      databus.goto(SCENES.BIRTH_INTRO);
    } else {
      await this.prepareTodayDiary();
      databus.goto(SCENES.DAILY_DIARY);
    }
  }

  async prepareTodayDiary() {
    const databus = GameGlobal.databus;
    if (!databus.player) return;

    const res = await getTodayDiary(databus.player);
    databus.setTodayDiary(res);

    if (res.diaryId) {
      const comments = await loadComments(res.diaryId);
      databus.setComments(comments);
    }

    if (res.isXiaoling && res.dayIndex) {
      await updatePlayer(databus.openid, {
        xiaolingProgress: res.dayIndex,
        hasFinishedXiaolingIntro: res.dayIndex >= 7,
      });
    }
  }

  async handleTouch(event) {
    const scene = GameGlobal.databus.scene;
    if (scene === SCENES.BIRTH_INTRO) {
      await this.birthScene.onTouch(event);
      return;
    }
    if (scene === SCENES.FIRST_DIARY || scene === SCENES.DAILY_DIARY) {
      await this.windowScene.onTouch(event);
      return;
    }
    if (scene === SCENES.COMMENTS) {
      await this.commentScene.onTouch(event);
    }
  }

  start() {
    GameGlobal.databus.resetRuntime();
    cancelAnimationFrame(this.aniId);
    this.aniId = requestAnimationFrame(this.loop.bind(this));
  }

  render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    this.bg.update();
    this.bg.render(ctx);

    const scene = GameGlobal.databus.scene;
    if (scene === SCENES.BIRTH_INTRO) {
      this.birthScene.render(ctx);
    } else if (scene === SCENES.FIRST_DIARY || scene === SCENES.DAILY_DIARY) {
      this.windowScene.render(ctx);
    } else if (scene === SCENES.COMMENTS) {
      this.commentScene.render(ctx);
    }
  }

  update() {
    GameGlobal.databus.frame++;
  }

  loop() {
    this.update();
    this.render();
    this.aniId = requestAnimationFrame(this.loop.bind(this));
  }
}
