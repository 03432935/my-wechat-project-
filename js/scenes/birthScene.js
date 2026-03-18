import DataBus, { SCENES } from '../databus';
import { cloudLogin, updatePlayer } from '../state/serverSave';
import { drawBirdIcon } from '../utils/generatedAssets';

const databus = new DataBus();

export default class BirthScene {
  step = 0;
  birdName = '';
  inputRect = { x: 24, y: 280, w: 0, h: 52 };
  confirmRect = { x: 24, y: 350, w: 0, h: 46 };
  inputing = false;

  async onTouch(event) {
    if (this.step === 0) {
      this.step = 1;
      return;
    }

    const touch = event.touches && event.touches[0];
    if (!touch) return;
    const { clientX, clientY } = touch;

    const inInput =
      clientX >= this.inputRect.x &&
      clientX <= this.inputRect.x + this.inputRect.w &&
      clientY >= this.inputRect.y &&
      clientY <= this.inputRect.y + this.inputRect.h;
    if (inInput) {
      await this.openNameInput();
      return;
    }

    const inConfirm =
      clientX >= this.confirmRect.x &&
      clientX <= this.confirmRect.x + this.confirmRect.w &&
      clientY >= this.confirmRect.y &&
      clientY <= this.confirmRect.y + this.confirmRect.h;
    if (inConfirm) {
      await this.confirmName();
      return;
    }

  }

  async confirmName() {
    const safeName = String(this.birdName || '').trim();
    if (!safeName) {
      wx.showToast({
        title: '请先输入名字',
        icon: 'none',
      });
      return;
    }

    if (!databus.openid) {
      const loginRes = await cloudLogin(safeName);
      databus.setPlayer(loginRes.openid, loginRes.player);
    }

    const player = await updatePlayer(databus.openid, {
      birdName: safeName,
    });

    databus.setPlayer(databus.openid, player);
    databus.goto(SCENES.BIRD_HOME);
  }

  async openNameInput() {
    if (this.inputing) return;
    this.inputing = true;

    const res = await new Promise((resolve) => {
      wx.showModal({
        title: '给信鸟起个名字',
        editable: true,
        placeholderText: '请输入 1-12 个字',
        content: this.birdName || '',
        confirmText: '确定',
        cancelText: '取消',
        success: resolve,
        fail: () => resolve({ confirm: false }),
      });
    });

    this.inputing = false;
    if (!res || !res.confirm) return;
    this.birdName = String(res.content || '').trim().slice(0, 12);
  }

  render(ctx) {
    const width = canvas.width;
    const height = canvas.height;

    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, '#121012');
    g.addColorStop(1, '#2a2028');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    if (this.step === 0) {
      ctx.fillStyle = '#f5efe3';
      ctx.font = '18px sans-serif';
      ctx.fillText('“鸟奋挣出壳，蛋就是世界。', 24, 90);
      ctx.fillText('谁若要诞生，就必须毁掉世界。”', 24, 122);
      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#d4c5b1';
      ctx.fillText('轻点屏幕，继续。', 24, 176);
      return;
    }

    drawBirdIcon(ctx, width / 2 - 20, 124, 64, '#fff0cb');

    ctx.fillStyle = '#f5efe3';
    ctx.font = '18px sans-serif';
    ctx.fillText('你是那只信鸟。', 24, 210);

    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#dac8b0';
    ctx.fillText('轻点输入框手动输入名字。', 24, 244);

    this.inputRect = { x: 24, y: 280, w: width - 48, h: 56 };
    ctx.fillStyle = 'rgba(255,247,232,0.94)';
    ctx.fillRect(this.inputRect.x, this.inputRect.y, this.inputRect.w, this.inputRect.h);
    ctx.strokeStyle = 'rgba(140,105,78,0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(this.inputRect.x, this.inputRect.y, this.inputRect.w, this.inputRect.h);
    ctx.fillStyle = '#533a2b';
    ctx.font = '16px sans-serif';
    ctx.fillText(this.birdName || '点击此处输入名字', 36, 300);

    this.confirmRect = { x: 24, y: 350, w: width - 48, h: 46 };
    ctx.fillStyle = '#a57954';
    ctx.fillRect(this.confirmRect.x, this.confirmRect.y, this.confirmRect.w, this.confirmRect.h);
    ctx.fillStyle = '#fff8ed';
    ctx.font = '16px sans-serif';
    ctx.fillText('确认诞生', width / 2 - 32, 364);
  }
}
