import DataBus, { SCENES } from '../databus';
import {
  drawGeneratedBackground,
  drawWindowFrame,
  drawBirdIcon,
  drawObjectChip,
  drawPaperCard,
} from '../utils/generatedAssets';
import { wrapLines } from '../utils/text';
import { getAssetImage } from '../state/assets';

const databus = new DataBus();

export default class WindowScene {
  topButtons = {
    home: { x: 0, y: 0, w: 72, h: 32 },
    comments: { x: 0, y: 0, w: 112, h: 32 },
  };
  propHitMap = [];
  toast = { text: '', expireAt: 0 };

  static PROP_HINTS = {
    char_xiaoling: {
      钢笔: '这支钢笔是开学礼物，墨水快用完了。',
      墨水瓶: '阿暖借她的那天，瓶身还留着指纹。',
      银杏叶: '她把银杏叶夹在课本第 17 页。',
    },
    char_xiaoyu: {
      贝壳: '这是阿妈第一次带她出海捡到的。',
      海螺: '贴在耳边，能听见潮声。',
      渔网: '今天网里只有一颗发光的小石头。',
    },
    char_azhi: {
      线轴: '这团线总会在提起“她”时打结。',
      碎布头: '她把没寄出的诗写在布边。',
      木尺: '木尺边角磨圆了，像被反复摩挲过。',
    },
    char_qingdai: {
      干草药: '太阳最好的时候，药香会爬满院子。',
      老花镜: '镜片总有一点雾，她说看远些就好了。',
      小药罐: '罐底压着一张年轻时的便签。',
    },
    char_mingyue: {
      毛笔: '这支旧笔写坏过无数宣纸。',
      砚台: '砚角磕过，是她学生时代留下的。',
      书卷: '书页边有极细的批注，像在与旧日对话。',
    },
    char_xiaoya: {
      花瓣: '风一来就满地，她却舍不得扫太快。',
      小铲子: '柄上刻着她最喜欢的花名。',
      洒水壶: '每天清晨第一件事是给花说早安。',
    },
  };

  onTouch(event) {
    const touch = event.touches && event.touches[0];
    if (!touch) return;

    const { clientX, clientY } = touch;
    const { home, comments } = this.topButtons;

    for (let i = 0; i < this.propHitMap.length; i += 1) {
      const hit = this.propHitMap[i];
      if (
        clientX >= hit.x &&
        clientX <= hit.x + hit.w &&
        clientY >= hit.y &&
        clientY <= hit.y + hit.h
      ) {
        this.toast.text = hit.hint;
        this.toast.expireAt = Date.now() + 1800;
        return;
      }
    }

    if (
      clientX >= home.x &&
      clientX <= home.x + home.w &&
      clientY >= home.y &&
      clientY <= home.y + home.h
    ) {
      databus.goto(SCENES.BIRD_HOME);
      return;
    }

    if (
      clientX >= comments.x &&
      clientX <= comments.x + comments.w &&
      clientY >= comments.y &&
      clientY <= comments.y + comments.h
    ) {
      databus.goto(SCENES.COMMENTS);
      return;
    }

    databus.goto(SCENES.COMMENTS);
  }

  drawTopBar(ctx, width) {
    const margin = 16;
    this.topButtons.home = {
      x: margin,
      y: margin,
      w: 72,
      h: 32,
    };

    this.topButtons.comments = {
      x: width - margin - 112,
      y: margin,
      w: 112,
      h: 32,
    };

    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(
      this.topButtons.home.x,
      this.topButtons.home.y,
      this.topButtons.home.w,
      this.topButtons.home.h
    );
    ctx.fillRect(
      this.topButtons.comments.x,
      this.topButtons.comments.y,
      this.topButtons.comments.w,
      this.topButtons.comments.h
    );

    ctx.fillStyle = '#3f2b1f';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('首页', this.topButtons.home.x + 36, this.topButtons.home.y + 16);
    ctx.fillText(
      `鸟评 ${databus.todayComments.length}`,
      this.topButtons.comments.x + 56,
      this.topButtons.comments.y + 16
    );
  }

  render(ctx) {
    const diary = databus.todayDiary;
    const character = databus.todayCharacter;
    if (!diary || !character) return;
    const windowProps = Array.isArray(character.windowProps) ? character.windowProps : [];

    const width = canvas.width;
    const height = canvas.height;

    drawGeneratedBackground(ctx, width, height, character.palette);

    const frameX = 12;
    const frameY = 70;
    const frameW = width - 24;
    const frameH = height - 90;

    const frameImg = getAssetImage('windowFrame');
    if (frameImg) {
      ctx.drawImage(frameImg, frameX, frameY, frameW, frameH);
    } else {
      drawWindowFrame(ctx, frameX, frameY, frameW, frameH);
    }

    const pageImg = getAssetImage('diaryPage');
    if (pageImg) {
      ctx.drawImage(pageImg, frameX + 16, frameY + 18, frameW - 32, frameH - 36);
    } else {
      drawPaperCard(ctx, frameX + 16, frameY + 18, frameW - 32, frameH - 36);
    }

    this.drawTopBar(ctx, width);

    ctx.fillStyle = '#5b3f2d';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    drawBirdIcon(ctx, frameX + 36, frameY + 42, 42, '#fff2cf');

    ctx.font = '18px sans-serif';
    ctx.fillText(
      `${character.name || '无名来信者'} · ${character.identity || '身份未公开'}`,
      frameX + 66,
      frameY + 28
    );

    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#7a5a43';
    ctx.fillText(`今日窗台 ${databus.landingDate}`, frameX + 66, frameY + 52);

    let chipX = frameX + 16;
    this.propHitMap = [];
    const propHints = WindowScene.PROP_HINTS[character.id] || {};
    windowProps.forEach((item) => {
      drawObjectChip(ctx, chipX, frameY + 72, item);
      this.propHitMap.push({
        x: chipX,
        y: frameY + 72,
        w: 68,
        h: 24,
        hint: propHints[item] || `${item}上留着今天的风。`,
      });
      chipX += 76;
    });

    const textLeft = frameX + 22;
    const textRight = frameX + frameW - 30;
    const maxTextWidth = frameW - 52;

    // 标题居中
    ctx.fillStyle = '#4a2f21';
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`【${diary.title || ''}】`, frameX + frameW / 2, frameY + 108);

    // 时间位于标题下一行并靠右
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#735946';
    ctx.textAlign = 'right';
    ctx.fillText(diary.dateLabel || '', textRight, frameY + 136);

    // 正文正文区：无下划线，整洁排版
    ctx.fillStyle = '#4b3224';
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'left';
    let y = frameY + 172;
    (diary.contentLines || []).forEach((line) => {
      const wrapped = wrapLines(ctx, line, maxTextWidth);
      wrapped.forEach((row) => {
        ctx.fillText(row, textLeft, y);
        y += 26;
      });
      y += 2;
    });

    // 尾记靠右
    y += 8;
    ctx.fillStyle = '#81624b';
    ctx.textAlign = 'right';
    ctx.fillText(diary.footer || '', textRight, y);

    ctx.fillStyle = 'rgba(69,45,31,0.8)';
    ctx.fillRect(frameX + 16, height - 76, frameW - 32, 44);
    ctx.fillStyle = '#fff4e6';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('轻点查看鸟评，左上角可回首页', width / 2, height - 53);

    if (this.toast.text && Date.now() < this.toast.expireAt) {
      ctx.fillStyle = 'rgba(39,27,19,0.85)';
      ctx.fillRect(frameX + 16, height - 126, frameW - 32, 36);
      ctx.fillStyle = '#fff1df';
      ctx.font = '12px sans-serif';
      ctx.fillText(this.toast.text, width / 2, height - 108);
    }
  }
}
