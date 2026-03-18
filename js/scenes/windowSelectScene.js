import DataBus, { SCENES } from '../databus';
import { drawGeneratedBackground, drawPaperCard, drawBirdIcon } from '../utils/generatedAssets';

const databus = new DataBus();

export default class WindowSelectScene {
  windowHits = [];

  onTouch(event) {
    const touch = event.touches && event.touches[0];
    if (!touch) return null;

    const { clientX, clientY } = touch;
    if (clientY < 56) {
      databus.goto(SCENES.BIRD_HOME);
      return null;
    }

    for (let i = 0; i < this.windowHits.length; i += 1) {
      const hit = this.windowHits[i];
      if (
        clientX >= hit.x &&
        clientX <= hit.x + hit.w &&
        clientY >= hit.y &&
        clientY <= hit.y + hit.h
      ) {
        if (hit.lit) {
          return { action: 'select_window', index: hit.index };
        }
        return { action: 'blocked_window' };
      }
    }
    return null;
  }

  renderHeader(ctx, width) {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(12, 12, width - 24, 40);
    ctx.fillStyle = '#4a3427';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('← 返回树上', 24, 32);
    ctx.textAlign = 'center';
    ctx.fillText('选择一扇亮灯的窗', width / 2, 32);
  }

  render(ctx) {
    const width = canvas.width;
    const height = canvas.height;
    const candidates = databus.todayWindowCandidates || [];

    drawGeneratedBackground(ctx, width, height, ['#1e2d4a', '#304973', '#1d2738']);
    this.renderHeader(ctx, width);

    this.windowHits = [];

    const cols = 2;
    const cardW = (width - 42) / cols;
    const cardH = 180;
    const startY = 72;

    candidates.forEach((c, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const x = 14 + col * (cardW + 14);
      const y = startY + row * (cardH + 14);
      const lit = index < 3;

      drawPaperCard(ctx, x, y, cardW, cardH);
      ctx.fillStyle = lit ? '#ffd58d' : '#9aa2b6';
      ctx.fillRect(x + 12, y + 12, cardW - 24, 88);

      if (!lit) {
        ctx.fillStyle = 'rgba(13,18,29,0.4)';
        ctx.fillRect(x + 12, y + 12, cardW - 24, 88);
      }

      drawBirdIcon(ctx, x + 24, y + 120, 24, lit ? '#fff1c8' : '#c9c9c9');

      ctx.fillStyle = '#4b3225';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(c.character?.name || '无名窗台', x + 40, y + 108);

      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#7a5a43';
      ctx.fillText(c.diary?.title || '', x + 40, y + 128);
      ctx.fillText(lit ? '可进入' : '今夜未亮', x + 40, y + 146);

      this.windowHits.push({
        index,
        lit,
        x,
        y,
        w: cardW,
        h: cardH,
      });
    });

    if (!candidates.length) {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(14, 90, width - 28, 92);
      ctx.fillStyle = '#fdf2e3';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('今晚还没有亮灯窗台', width / 2, 136);
    }
  }
}
