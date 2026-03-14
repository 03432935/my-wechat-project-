import DataBus, { SCENES } from '../databus';
import { createComment, likeComment, loadComments } from '../state/cloudSave';

const databus = new DataBus();

export default class CommentScene {
  inputContent = '';
  sending = false;

  async onTouch(event) {
    const touch = event.touches && event.touches[0];
    if (!touch) return;

    const { clientY } = touch;
    const height = canvas.height;

    // 顶部 60px 以内点击：返回日记
    if (clientY < 60) {
      databus.goto(SCENES.DAILY_DIARY);
      return;
    }

    // 底部输入区域：这里本应弹出原生输入控件
    if (clientY > height - 80) {
      // 为演示方便，直接发送一条固定“预设语”
      await this.sendComment(true, '今天也被治愈了❤️', 'preset_common_heal');
    }
  }

  async sendComment(isPreset, presetText, presetKey) {
    if (this.sending) return;
    const content = isPreset ? presetText : (this.inputContent || '').trim();
    if (!content) return;

    this.sending = true;
    await createComment({
      diaryId: databus.todayDiaryId,
      content,
      presetKey: isPreset ? presetKey : null,
      birdName: databus.player?.birdName || '',
    });
    const list = await loadComments(databus.todayDiaryId);
    databus.setComments(list);
    this.sending = false;
  }

  async toggleLike(commentId) {
    await likeComment(commentId);
    const list = await loadComments(databus.todayDiaryId);
    databus.setComments(list);
  }

  render(ctx) {
    const width = canvas.width;
    const height = canvas.height;
    const comments = databus.todayComments || [];

    ctx.fillStyle = '#d9c3a3';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#654321';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    let y = 24;
    ctx.font = '14px sans-serif';
    ctx.fillText(`⬅ 返回日记     💬 ${comments.length}只鸟落在这里`, 20, y);
    y += 24;

    ctx.font = '13px sans-serif';
    comments.forEach((c) => {
      y += 10;
      ctx.fillText(`🐦 ${c.birdName || '一只无名鸟'}`, 24, y);
      y += 20;
      ctx.fillText(c.content, 40, y);
      y += 20;
      ctx.fillText(`✨ 被${c.likeCount || 0}只鸟啄过`, 40, y);
      y += 10;
    });

    // 底部输入 / 预设语区域提示
    ctx.fillStyle = '#f8f4ec';
    ctx.fillRect(0, height - 80, width, 80);
    ctx.fillStyle = '#654321';
    ctx.font = '12px sans-serif';
    ctx.fillText('点这里，发一句鸟话（示例：自动发送“今天也被治愈了❤️”）', 20, height - 52);
  }
}

