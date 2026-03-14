import DataBus, { SCENES } from '../databus';

const databus = new DataBus();

export default class WindowScene {
  async onTouch(event) {
    const touch = event.touches && event.touches[0];
    if (!touch) return;

    // 简化交互：任意向上滑动视为进入评论区
    // 小游戏里需要在 onTouchMove 中判断方向，这里只给出骨架。
    databus.goto(SCENES.COMMENTS);
  }

  render(ctx) {
    const diary = databus.todayDiary;
    if (!diary) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#f5e9d3';
    ctx.fillRect(0, 0, width, height);

    const margin = 24;
    const pageW = width - margin * 2;
    const pageH = height - margin * 2;

    ctx.fillStyle = '#f8f4ec';
    ctx.fillRect(margin, margin, pageW, pageH);

    ctx.fillStyle = '#654321';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    let y = margin + 24;
    ctx.font = '18px sans-serif';
    ctx.fillText(`【${diary.title || ''}】`, margin + 20, y);
    y += 30;

    ctx.font = '14px sans-serif';
    if (diary.dateLabel) {
      ctx.fillText(diary.dateLabel, margin + 20, y);
      y += 26;
    }

    const lines = diary.contentLines || [];
    lines.forEach((line) => {
      ctx.fillText(line, margin + 20, y);
      y += 22;
    });

    if (diary.footer) {
      y += 18;
      ctx.fillText(diary.footer, margin + 20, y);
    }

    y += 40;
    ctx.font = '12px sans-serif';
    ctx.fillText('向上滑动，看窗台边其他信鸟的鸟评。', margin + 20, y);

    if (databus.isXiaolingIntro && (databus.player?.xiaolingProgress || 0) <= 1) {
      y += 20;
      ctx.fillText(
        '这是你读到的第一篇日记。你可以留下你的第一句鸟评。',
        margin + 20,
        y
      );
    }
  }
}

