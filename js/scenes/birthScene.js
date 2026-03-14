import DataBus, { SCENES } from '../databus';
import {
  cloudLogin,
  getTodayDiary,
  loadComments,
  updatePlayer,
} from '../state/cloudSave';

const databus = new DataBus();

export default class BirthScene {
  step = 0;
  birdName = '';

  async onTouch() {
    // step 0: 显示诞生文案，任意点击进入起名
    if (this.step === 0) {
      this.step = 1;
      return;
    }

    // step 1: 在实际项目中这里应该弹出原生输入框收集鸟名。
    // 为了框架演示，这里如果还没有名字，就给一个默认名。
    if (!this.birdName) {
      this.birdName = '无名信鸟';
    }

    await this.confirmName();
  }

  async confirmName() {
    if (!databus.openid) {
      const loginRes = await cloudLogin(this.birdName);
      databus.setPlayer(loginRes.openid, loginRes.player);
    }

    await updatePlayer(databus.openid, {
      birdName: this.birdName,
      createdAt: Date.now(),
      loginCount: 1,
    });

    const player = { ...(databus.player || {}), birdName: this.birdName };
    databus.setPlayer(databus.openid, player);

    const res = await getTodayDiary(player);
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

    databus.goto(SCENES.FIRST_DIARY);
  }

  render(ctx) {
    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#f5f0e6';
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    if (this.step === 0) {
      ctx.fillText('“鸟奋挣出壳，蛋就是世界。谁若要诞生，就必须毁掉世界。”', 24, 80);
      ctx.font = '14px sans-serif';
      ctx.fillText('轻点屏幕，继续。', 24, 130);
      return;
    }

    ctx.fillText('你是那只信鸟。', 24, 80);
    ctx.font = '16px sans-serif';
    ctx.fillText('输入个鸟名告诉世界鸟来啦！', 24, 120);
    ctx.font = '14px sans-serif';
    ctx.fillText(`当前鸟名：${this.birdName || '（示例：点击后由界面输入）'}`, 24, 160);
    ctx.fillText('再次轻点屏幕，以当前名字诞生。', 24, 200);
  }
}

