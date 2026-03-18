import { SCENES } from '../databus';
import { drawBirdIcon } from '../utils/generatedAssets';
import { getAssetImage } from '../state/assets';

export default class BirdHomeScene {
  portalRect = { x: 0, y: 0, w: 112, h: 154 };

  bird = {
    x: 120,
    y: 220,
    targetX: 120,
    targetY: 220,
    mode: 'branch',
    modeTicks: 0,
    facing: 1,
  };

  branchPos = { x: 96, y: 212 };
  fruitPos = { x: 216, y: 250 };
  grainPos = { x: 128, y: 330 };

  pickNextMode() {
    const roll = Math.random();
    if (roll < 0.4) {
      this.bird.mode = 'branch';
      this.bird.targetX = this.branchPos.x;
      this.bird.targetY = this.branchPos.y;
    } else if (roll < 0.7) {
      this.bird.mode = 'fruit';
      this.bird.targetX = this.fruitPos.x;
      this.bird.targetY = this.fruitPos.y;
    } else {
      this.bird.mode = 'grain';
      this.bird.targetX = this.grainPos.x;
      this.bird.targetY = this.grainPos.y;
    }
    this.bird.modeTicks = 80 + Math.floor(Math.random() * 120);
  }

  update() {
    this.bird.modeTicks -= 1;
    if (this.bird.modeTicks <= 0) {
      this.pickNextMode();
    }

    const dx = this.bird.targetX - this.bird.x;
    const dy = this.bird.targetY - this.bird.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 1) {
      this.bird.x += dx * 0.08;
      this.bird.y += dy * 0.08;
      this.bird.facing = dx >= 0 ? 1 : -1;
    }
  }

  onTouch(event) {
    const touch = event.touches && event.touches[0];
    if (!touch) return null;

    const { clientX, clientY } = touch;

    const p = this.portalRect;
    if (clientX >= p.x && clientX <= p.x + p.w && clientY >= p.y && clientY <= p.y + p.h) {
      return { action: 'enter_portal', nextScene: SCENES.DAILY_DIARY };
    }
    return null;
  }

  renderTree(ctx, width, height) {
    const tree = getAssetImage('treeBranch');
    if (tree) {
      ctx.drawImage(tree, 30, height * 0.38, width * 0.52, 180);
    } else {
      ctx.strokeStyle = '#6c4b35';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(68, height * 0.5);
      ctx.lineTo(204, height * 0.44);
      ctx.stroke();
    }

    const fruit = getAssetImage('fruit');
    if (fruit) {
      ctx.drawImage(fruit, this.fruitPos.x - 12, this.fruitPos.y - 12, 24, 24);
    }

    const grain = getAssetImage('grain');
    if (grain) {
      ctx.drawImage(grain, this.grainPos.x - 8, this.grainPos.y - 8, 70, 42);
    }

    this.portalRect = {
      x: width - 126,
      y: height * 0.34,
      w: 104,
      h: 160,
    };

    const portal = getAssetImage('portal');
    if (portal) {
      ctx.drawImage(portal, this.portalRect.x, this.portalRect.y, this.portalRect.w, this.portalRect.h);
    } else {
      const portalG = ctx.createLinearGradient(
        this.portalRect.x,
        this.portalRect.y,
        this.portalRect.x,
        this.portalRect.y + this.portalRect.h
      );
      portalG.addColorStop(0, '#6dd4ff');
      portalG.addColorStop(1, '#3f7bd8');
      ctx.fillStyle = portalG;
      ctx.fillRect(this.portalRect.x, this.portalRect.y, this.portalRect.w, this.portalRect.h);
      ctx.strokeStyle = '#d8f0ff';
      ctx.lineWidth = 3;
      ctx.strokeRect(this.portalRect.x, this.portalRect.y, this.portalRect.w, this.portalRect.h);
    }
  }

  renderBird(ctx) {
    ctx.save();
    if (this.bird.facing < 0) {
      ctx.translate(this.bird.x * 2 + 18, 0);
      ctx.scale(-1, 1);
      drawBirdIcon(ctx, this.bird.x, this.bird.y, 34, '#fff3d2');
    } else {
      drawBirdIcon(ctx, this.bird.x, this.bird.y, 34, '#fff3d2');
    }

    if (this.bird.mode === 'fruit' || this.bird.mode === 'grain') {
      ctx.fillStyle = '#4e3421';
      ctx.fillRect(this.bird.x + 24, this.bird.y + 6, 6, 2);
    }
    ctx.restore();
  }

  render(ctx, enteringPortal) {
    const width = canvas.width;
    const height = canvas.height;

    const bg = getAssetImage('homeBg');
    if (bg) {
      ctx.drawImage(bg, 0, 0, width, height);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, height);
      g.addColorStop(0, '#d5efff');
      g.addColorStop(1, '#f2e5cc');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    }

    this.renderTree(ctx, width, height);
    this.renderBird(ctx);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '18px sans-serif';
    ctx.fillText('我的信鸟', 16, 58);

    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#6e4c3a';
    ctx.fillText('它会自己飞到树枝上，或者吃果子和谷物。', 16, 86);

    ctx.fillStyle = '#e9f7ff';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('时空入口', this.portalRect.x + this.portalRect.w / 2, this.portalRect.y + 66);
    ctx.fillText('查看今日日记', this.portalRect.x + this.portalRect.w / 2, this.portalRect.y + 90);

    if (enteringPortal) {
      ctx.fillStyle = 'rgba(0,0,0,0.36)';
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#fff6e8';
      ctx.font = '18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('穿梭中...', width / 2, height / 2 - 8);
    }
  }
}
