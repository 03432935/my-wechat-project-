import Emitter from '../libs/tinyemitter';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';
import { SCENES } from '../databus';
import { RECIPES } from '../content/recipes';
import { CHARACTERS_BY_ID } from '../content/characters';
import { DIARIES } from '../content/diaries';

export default class GameInfo extends Emitter {
  constructor() {
    super();

    this.buttons = {
      craftBasic: {
        x: 20,
        y: SCREEN_HEIGHT - 120,
        w: 90,
        h: 40,
      },
      startTravel: {
        x: 130,
        y: SCREEN_HEIGHT - 120,
        w: 110,
        h: 40,
      },
      openCodex: {
        x: 260,
        y: SCREEN_HEIGHT - 120,
        w: 90,
        h: 40,
      },
      returnConfirm: {
        x: SCREEN_WIDTH / 2 - 80,
        y: SCREEN_HEIGHT / 2 + 80,
        w: 160,
        h: 40,
      },
      codexBack: {
        x: 20,
        y: SCREEN_HEIGHT - 60,
        w: 80,
        h: 36,
      },
    };

    wx.onTouchStart(this.touchEventHandler.bind(this));
  }

  setFontSmall(ctx) {
    ctx.fillStyle = '#fdf6e3';
    ctx.font = '14px sans-serif';
  }

  setFontNormal(ctx) {
    ctx.fillStyle = '#fdf6e3';
    ctx.font = '16px sans-serif';
  }

  setFontTitle(ctx) {
    ctx.fillStyle = '#fdf6e3';
    ctx.font = '22px sans-serif';
  }

  drawRoundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.max(0, Math.min(r, Math.min(w, h) / 2));
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.arc(x + w - radius, y + radius, radius, -Math.PI / 2, 0);
    ctx.lineTo(x + w, y + h - radius);
    ctx.arc(x + w - radius, y + h - radius, radius, 0, Math.PI / 2);
    ctx.lineTo(x + radius, y + h);
    ctx.arc(x + radius, y + h - radius, radius, Math.PI / 2, Math.PI);
    ctx.lineTo(x, y + radius);
    ctx.arc(x + radius, y + radius, radius, Math.PI, (3 * Math.PI) / 2);
    ctx.closePath();
  }

  drawButton(ctx, btn, label) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 1;
    this.drawRoundRectPath(ctx, btn.x, btn.y, btn.w, btn.h, 6);
    ctx.fill();
    ctx.stroke();
    this.setFontSmall(ctx);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, btn.x + btn.w / 2, btn.y + btn.h / 2);
    ctx.restore();
  }

  renderHeader(ctx) {
    const databus = GameGlobal.databus;
    this.setFontTitle(ctx);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('蝶影·浮光日记', 18, 18);

    this.setFontSmall(ctx);
    const dew = databus.save.dew;
    ctx.fillText(`露珠：${dew}`, 18, 52);

    const sceneLabelMap = {
      [SCENES.COURTYARD]: '庭院',
      [SCENES.TRAVEL]: '出行中',
      [SCENES.RETURN]: '归来',
      [SCENES.CODEX]: '日记册',
    };
    const sceneName = sceneLabelMap[databus.scene] || databus.scene;
    ctx.fillText(`场景：${sceneName}`, 18, 74);
  }

  renderCourtyard(ctx) {
    const databus = GameGlobal.databus;
    this.setFontNormal(ctx);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const decorId = databus.save.decor?.id || '—';
    ctx.fillText(`栖身之花：${decorId}`, 18, 110);

    const basicCount = databus.save.pouchInventory.POUCH_BASIC || 0;
    ctx.fillText(`素香囊：${basicCount} 个`, 18, 134);

    const traveling = databus.save.travel.isTraveling;
    if (traveling) {
      const remaining = Math.ceil(databus.getTravelRemainingMs() / 1000);
      ctx.fillText(`蝴蝶正在出行，剩余约 ${remaining}s`, 18, 160);
    } else {
      ctx.fillText('为浮光蝶准备香囊，让它随缘而去。', 18, 160);
    }

    this.drawButton(ctx, this.buttons.craftBasic, '制素香囊');
    this.drawButton(ctx, this.buttons.startTravel, '派蝶出行');
    this.drawButton(ctx, this.buttons.openCodex, '翻日记');
  }

  renderTravel(ctx) {
    const databus = GameGlobal.databus;
    this.setFontNormal(ctx);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    const remaining = Math.ceil(databus.getTravelRemainingMs() / 1000);
    ctx.fillText('浮光蝶依香而去。', 18, 120);
    ctx.fillText(`它正依附在谁的衣角上呢……`, 18, 146);
    ctx.fillText(`约 ${remaining}s 后或许能带回一页日记。`, 18, 172);
  }

  renderReturn(ctx) {
    const databus = GameGlobal.databus;
    const loot = databus.save.travel.lastLoot;
    this.setFontNormal(ctx);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    if (!loot) {
      ctx.fillText('蝴蝶空着翅膀回来了。', 18, 140);
      this.drawButton(ctx, this.buttons.returnConfirm, '回到庭院');
      return;
    }

    const charInfo = CHARACTERS_BY_ID[loot.characterId];
    const diary = DIARIES.find((d) => d.id === loot.diaryId);

    const name = charInfo ? charInfo.name : '某人';
    const title = diary ? diary.title : '一页无题日记';
    const rarityLabel = loot.rarity;
    const newFlag = loot.isNew ? '新收录' : '重复';

    ctx.fillText(`浮光蝶把翅膀上的墨痕抖落下来。`, 18, 120);
    ctx.fillText(`你窥见：`, 18, 146);
    ctx.fillText(`《${name}·${title}》`, 18, 172);
    ctx.fillText(`稀有度：${rarityLabel}  ·  ${newFlag}`, 18, 198);
    ctx.fillText(`获得露珠：+${loot.dewReward}`, 18, 224);

    this.drawButton(ctx, this.buttons.returnConfirm, '收下这一页');
  }

  renderCodex(ctx) {
    const databus = GameGlobal.databus;
    const unlocked = databus.save.unlockedCharacterIds || [];
    const collectedIds = Object.keys(databus.save.diaryCollected || {});

    this.setFontNormal(ctx);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    ctx.fillText('浮光日记册', 18, 110);
    ctx.fillText(`已记下的名字：${unlocked.length} 位`, 18, 136);
    ctx.fillText(`已收录的日记：${collectedIds.length} 篇`, 18, 162);

    let y = 190;
    unlocked.slice(0, 5).forEach((cid) => {
      const c = CHARACTERS_BY_ID[cid];
      if (!c) return;
      const count = DIARIES.filter((d) => d.characterId === cid).filter(
        (d) => databus.save.diaryCollected[d.id]
      ).length;
      ctx.fillText(`${c.name} · 已收录 ${count} 篇`, 18, y);
      y += 22;
    });

    if (!unlocked.length) {
      ctx.fillText('还没有名字落在册页上。', 18, y);
    }

    this.drawButton(ctx, this.buttons.codexBack, '合上册子');
  }

  render(ctx) {
    this.renderHeader(ctx);

    const scene = GameGlobal.databus.scene;
    if (scene === SCENES.COURTYARD) {
      this.renderCourtyard(ctx);
    } else if (scene === SCENES.TRAVEL) {
      this.renderTravel(ctx);
    } else if (scene === SCENES.RETURN) {
      this.renderReturn(ctx);
    } else if (scene === SCENES.CODEX) {
      this.renderCodex(ctx);
    }
  }

  hit(btn, x, y) {
    return x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h;
  }

  touchEventHandler(event) {
    const { clientX, clientY } = event.touches[0];
    const databus = GameGlobal.databus;

    const scene = databus.scene;
    if (scene === SCENES.COURTYARD) {
      if (this.hit(this.buttons.craftBasic, clientX, clientY)) {
        databus.craftPouch('POUCH_BASIC', 1);
        return;
      }
      if (this.hit(this.buttons.startTravel, clientX, clientY)) {
        // 简化：优先使用稀有香囊，如果没有则用素香囊
        const hasJasmine = (databus.save.pouchInventory.POUCH_JASMINE || 0) > 0;
        const hasRice = (databus.save.pouchInventory.POUCH_RICE || 0) > 0;
        const recipeId = hasJasmine
          ? 'POUCH_JASMINE'
          : hasRice
            ? 'POUCH_RICE'
            : 'POUCH_BASIC';
        if (databus.startTravel(recipeId)) {
          databus.scene = SCENES.TRAVEL;
        }
        return;
      }
      if (this.hit(this.buttons.openCodex, clientX, clientY)) {
        databus.scene = SCENES.CODEX;
        return;
      }
    } else if (scene === SCENES.RETURN) {
      if (this.hit(this.buttons.returnConfirm, clientX, clientY)) {
        databus.scene = SCENES.COURTYARD;
        return;
      }
    } else if (scene === SCENES.CODEX) {
      if (this.hit(this.buttons.codexBack, clientX, clientY)) {
        databus.scene = SCENES.COURTYARD;
        return;
      }
    }
  }
}

