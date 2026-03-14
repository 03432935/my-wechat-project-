import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';

/**
 * 背景变为静态水墨庭院，而不是射击游戏的滚动星空。
 */
export default class BackGround {
  constructor() {
    this.pulse = 0;
  }

  update() {
    // 轻微呼吸感，让琉璃花有一点点律动
    this.pulse += 0.02;
  }

  render(ctx) {
    // 渐变天空
    const sky = ctx.createLinearGradient(0, 0, 0, SCREEN_HEIGHT);
    sky.addColorStop(0, '#141824');
    sky.addColorStop(0.4, '#1c2230');
    sky.addColorStop(1, '#1b2620');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

    // 远处山影
    ctx.fillStyle = 'rgba(20, 40, 50, 0.8)';
    ctx.beginPath();
    ctx.moveTo(0, SCREEN_HEIGHT * 0.55);
    ctx.quadraticCurveTo(
      SCREEN_WIDTH * 0.25,
      SCREEN_HEIGHT * 0.4,
      SCREEN_WIDTH * 0.5,
      SCREEN_HEIGHT * 0.55
    );
    ctx.quadraticCurveTo(
      SCREEN_WIDTH * 0.75,
      SCREEN_HEIGHT * 0.7,
      SCREEN_WIDTH,
      SCREEN_HEIGHT * 0.6
    );
    ctx.lineTo(SCREEN_WIDTH, SCREEN_HEIGHT);
    ctx.lineTo(0, SCREEN_HEIGHT);
    ctx.closePath();
    ctx.fill();

    // 琉璃花
    const cx = SCREEN_WIDTH / 2;
    const cy = SCREEN_HEIGHT * 0.68;
    const baseR = SCREEN_WIDTH * 0.16;
    const r = baseR + Math.sin(this.pulse) * 4;

    const petalGradient = ctx.createRadialGradient(
      cx,
      cy,
      r * 0.1,
      cx,
      cy,
      r * 1.1
    );
    petalGradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    petalGradient.addColorStop(0.4, 'rgba(196, 238, 255, 0.8)');
    petalGradient.addColorStop(1, 'rgba(72, 111, 138, 0.0)');
    ctx.fillStyle = petalGradient;

    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 1.2, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 花蕊
    ctx.fillStyle = 'rgba(255, 255, 210, 0.9)';
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.15, 0, Math.PI * 2);
    ctx.fill();

    // 细碎露珠
    ctx.fillStyle = 'rgba(188, 235, 255, 0.85)';
    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20;
      const rr = r * (0.7 + (i % 3) * 0.1);
      const x = cx + Math.cos(angle) * rr;
      const y = cy + Math.sin(angle) * (rr * 0.4);
      const size = 2 + (i % 3);
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

