import DataBus, { SCENES } from '../databus';
import { getAssetImage, getAssetReport } from '../state/assets';
import {
  drawGeneratedBackground,
  drawWindowFrame,
  drawBirdIcon,
  drawFeatherIcon,
  drawObjectChip,
  drawPaperCard,
} from '../utils/generatedAssets';

const databus = new DataBus();

export default class AssetPreviewScene {
  onTouch(event) {
    const touch = event.touches && event.touches[0];
    if (!touch) return;

    if (touch.clientY < 56) {
      databus.goto(SCENES.BIRD_HOME);
    }
  }

  renderHeader(ctx, width) {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(12, 12, width - 24, 40);
    ctx.fillStyle = '#4d3425';
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('← 返回养鸟页', 24, 32);
    ctx.textAlign = 'center';
    ctx.fillText('资源效果预览', width / 2, 32);
  }

  render(ctx) {
    const width = canvas.width;
    const height = canvas.height;

    drawGeneratedBackground(ctx, width, height, ['#f8e8ca', '#d8c09f', '#8e6a50']);
    this.renderHeader(ctx, width);

    drawPaperCard(ctx, 14, 66, width - 28, 260);
    ctx.fillStyle = '#4f3526';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('A. 真实PNG贴图预览', 24, 78);

    const homeBg = getAssetImage('homeBg');
    if (homeBg) {
      ctx.drawImage(homeBg, 24, 106, width - 48, 120);
    }

    const frame = getAssetImage('windowFrame');
    if (frame) {
      ctx.drawImage(frame, 24, 232, width - 48, 84);
    } else {
      drawWindowFrame(ctx, 24, 232, width - 48, 84);
    }

    drawPaperCard(ctx, 14, 336, width - 28, 180);
    ctx.fillStyle = '#4f3526';
    ctx.fillText('B. 图标贴图', 24, 348);

    const likeOn = getAssetImage('likeOn');
    const likeOff = getAssetImage('likeOff');
    if (likeOff) {
      ctx.drawImage(likeOff, 32, 378, 28, 28);
    } else {
      drawFeatherIcon(ctx, 32, 378, 28, 28, false);
    }
    if (likeOn) {
      ctx.drawImage(likeOn, 72, 378, 28, 28);
    } else {
      drawFeatherIcon(ctx, 72, 378, 28, 28, true);
    }
    drawBirdIcon(ctx, 126, 392, 30, '#fff0cb');
    drawObjectChip(ctx, 166, 381, '贝壳');

    drawPaperCard(ctx, 14, 526, width - 28, 190);
    ctx.fillStyle = '#4f3526';
    ctx.fillText('C. 资源加载状态', 24, 538);
    const report = getAssetReport();
    let y = 560;
    ctx.font = '11px sans-serif';
    report.slice(0, 8).forEach((r) => {
      ctx.fillStyle = r.ok ? '#2f6b2f' : '#8d2f2f';
      ctx.fillText(`${r.ok ? 'OK' : 'FAIL'}  ${r.key}`, 24, y);
      y += 18;
    });

    ctx.fillStyle = 'rgba(59,38,27,0.82)';
    ctx.fillRect(14, height - 62, width - 28, 46);
    ctx.fillStyle = '#fff4e6';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('如果这里出现 FAIL，就是对应路径资源没加载成功', width / 2, height - 36);
  }
}
