import DataBus, { SCENES } from '../databus';
import {
  createComment,
  likeComment,
  loadComments,
  getLikeStats,
} from '../state/serverSave';
import { drawFeatherIcon } from '../utils/generatedAssets';
import { wrapLines } from '../utils/text';
import { getAssetImage } from '../state/assets';

const databus = new DataBus();

export default class CommentScene {
  static PAGE_SIZE = 50;
  static DAILY_ACTION_LIMIT = 50;

  sending = false;
  likeHitMap = [];
  presetHitMap = [];
  customInputHit = null;
  customInputText = '';
  scrollArea = null;
  scrollOffset = 0;
  contentHeight = 0;
  viewportHeight = 0;
  dragStartY = null;
  lastMoveY = null;
  dragging = false;
  dragDistance = 0;
  lastDiaryId = '';
  presetPool = [];
  visiblePresets = [];
  presetDiaryId = '';
  commentPage = 1;
  hasMoreComments = true;
  loadingMoreComments = false;
  pagingDiaryId = '';

  static COMMENTED_DIARY_KEY = 'BIRD_COMMENTED_DIARY_IDS_V1';

  getCommentedDiaryMap() {
    try {
      return wx.getStorageSync(CommentScene.COMMENTED_DIARY_KEY) || {};
    } catch (e) {
      return {};
    }
  }

  hasCommentedDiary(diaryId) {
    if (!diaryId) return false;
    const map = this.getCommentedDiaryMap();
    return !!map[diaryId];
  }

  markDiaryCommented(diaryId) {
    if (!diaryId) return;
    const map = this.getCommentedDiaryMap();
    map[diaryId] = Date.now();
    try {
      wx.setStorageSync(CommentScene.COMMENTED_DIARY_KEY, map);
    } catch (e) {
      // ignore storage errors
    }
  }

  async onTouch(event) {
    const point = this.getTouchPoint(event);
    if (!point) return;
    const { x: clientX, y: clientY } = point;
    const width = canvas.width;

    if (clientY <= 52 && clientX < width * 0.45) {
      databus.goto(SCENES.DAILY_DIARY);
      return;
    }

    if (this.isInScrollArea(clientX, clientY)) {
      this.dragStartY = clientY;
      this.lastMoveY = clientY;
      this.dragDistance = 0;
      this.dragging = false;
    }

    if (this.dragging) return;

    for (let i = 0; i < this.likeHitMap.length; i += 1) {
      const hit = this.likeHitMap[i];
      if (
        clientX >= hit.x &&
        clientX <= hit.x + hit.w &&
        clientY >= hit.y &&
        clientY <= hit.y + hit.h
      ) {
        await this.toggleLike(hit.commentId);
        return;
      }
    }

    for (let i = 0; i < this.presetHitMap.length; i += 1) {
      const preset = this.presetHitMap[i];
      if (
        clientX >= preset.x &&
        clientX <= preset.x + preset.w &&
        clientY >= preset.y &&
        clientY <= preset.y + preset.h
      ) {
        await this.sendComment(preset);
        return;
      }
    }

    const custom = this.customInputHit;
    if (
      custom &&
      clientX >= custom.x &&
      clientX <= custom.x + custom.w &&
      clientY >= custom.y &&
      clientY <= custom.y + custom.h
    ) {
      await this.openCustomInput();
    }
  }

  onTouchMove(event) {
    const point = this.getTouchPoint(event);
    if (!point) return;
    const { x: clientX, y: clientY } = point;
    if (!this.isInScrollArea(clientX, clientY) && !this.dragging) return;
    if (this.lastMoveY === null) {
      this.lastMoveY = clientY;
      this.dragStartY = clientY;
      return;
    }

    const delta = clientY - this.lastMoveY;
    this.lastMoveY = clientY;
    this.dragDistance += Math.abs(delta);
    if (this.dragDistance > 4) {
      this.dragging = true;
    }
    this.setScrollOffset(this.scrollOffset - delta);
    this.tryLoadMoreComments();
  }

  onTouchEnd() {
    this.dragStartY = null;
    this.lastMoveY = null;
    this.dragDistance = 0;
    this.dragging = false;
    this.tryLoadMoreComments();
  }

  isInScrollArea(x, y) {
    const area = this.scrollArea;
    if (!area) return false;
    return x >= area.x && x <= area.x + area.w && y >= area.y && y <= area.y + area.h;
  }

  maxScrollOffset() {
    return Math.max(0, this.contentHeight - this.viewportHeight);
  }

  setScrollOffset(next) {
    const max = this.maxScrollOffset();
    const clamped = Math.max(0, Math.min(max, next));
    this.scrollOffset = clamped;
  }

  getTouchPoint(event) {
    if (!event) return null;
    const touch =
      (event.touches && event.touches[0]) ||
      (event.changedTouches && event.changedTouches[0]) ||
      null;
    if (!touch) return null;
    return { x: touch.clientX, y: touch.clientY };
  }

  pickRandomPresets(pool, count = 3) {
    const list = Array.isArray(pool) ? pool.slice() : [];
    for (let i = list.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = list[i];
      list[i] = list[j];
      list[j] = tmp;
    }
    return list.slice(0, count);
  }

  ensurePresetState() {
    const diaryId = databus.todayDiaryId || '';
    if (this.presetDiaryId !== diaryId) {
      this.presetDiaryId = diaryId;
      this.presetPool = Array.isArray(databus.todayPresets) ? databus.todayPresets.slice() : [];
      this.visiblePresets = this.pickRandomPresets(this.presetPool, 3);
    }
  }

  refreshVisiblePresets() {
    this.ensurePresetState();
    this.visiblePresets = this.pickRandomPresets(this.presetPool, 3);
  }

  isCommentLimitReachedByResponse(res) {
    if (!res) return false;
    if (typeof res.remaining === 'number' && res.remaining <= 0) return true;
    const code = String(res.code || '').toLowerCase();
    const message = String(res.message || '').toLowerCase();
    return code.includes('limit') || message.includes('limit');
  }

  isCommentLimitReachedByError(err) {
    const body = err?.responseData || {};
    const code = String(body.code || '').toLowerCase();
    const message = String(body.message || '').toLowerCase();
    if (typeof body.remaining === 'number' && body.remaining <= 0) return true;
    return code.includes('limit') || message.includes('limit');
  }

  ensurePagingState() {
    const diaryId = databus.todayDiaryId || '';
    if (this.pagingDiaryId === diaryId) return;
    this.pagingDiaryId = diaryId;
    this.commentPage = 1;
    const currentCount = Array.isArray(databus.todayComments) ? databus.todayComments.length : 0;
    this.hasMoreComments = currentCount >= CommentScene.PAGE_SIZE;
    this.loadingMoreComments = false;
  }

  mergeComments(origin, appended) {
    const map = {};
    const list = [];
    const pushSafe = (item) => {
      if (!item || !item.id) return;
      if (map[item.id]) return;
      map[item.id] = true;
      list.push(item);
    };
    (origin || []).forEach(pushSafe);
    (appended || []).forEach(pushSafe);
    list.sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
    return list;
  }

  async reloadFirstPage() {
    const diaryId = databus.todayDiaryId;
    if (!diaryId) return;
    this.ensurePagingState();
    this.commentPage = 1;
    const list = await loadComments(diaryId, {
      limit: CommentScene.PAGE_SIZE,
      page: 1,
    });
    databus.setComments(list);
    this.hasMoreComments = list.length >= CommentScene.PAGE_SIZE;
    this.loadingMoreComments = false;
    this.scrollOffset = 0;
  }

  tryLoadMoreComments() {
    const diaryId = databus.todayDiaryId;
    if (!diaryId) return;
    this.ensurePagingState();
    if (this.loadingMoreComments || !this.hasMoreComments) return;
    const nearBottom = this.scrollOffset + this.viewportHeight >= this.contentHeight - 80;
    if (!nearBottom) return;

    this.loadingMoreComments = true;
    const nextPage = this.commentPage + 1;
    loadComments(diaryId, {
      limit: CommentScene.PAGE_SIZE,
      page: nextPage,
    })
      .then((list) => {
        const merged = this.mergeComments(databus.todayComments || [], list || []);
        databus.setComments(merged);
        this.commentPage = nextPage;
        this.hasMoreComments = (list || []).length >= CommentScene.PAGE_SIZE;
      })
      .catch((err) => {
        console.error('load_more_comments_failed', {
          diaryId,
          page: nextPage,
          statusCode: err?.statusCode,
          responseData: err?.responseData,
          message: err?.message,
        });
      })
      .finally(() => {
        this.loadingMoreComments = false;
      });
  }

  async sendComment(preset) {
    if (this.sending || !preset || !databus.todayDiaryId) return;

    this.sending = true;
    try {
      const res = await createComment({
        diaryId: databus.todayDiaryId,
        content: preset.text,
        presetKey: preset.key,
        birdName: databus.player?.birdName || '',
      });
      if (!res || res.ok === false) {
        const isLimitReached = this.isCommentLimitReachedByResponse(res);
        wx.showToast({
          title: isLimitReached
            ? `今日评论已达上限（${CommentScene.DAILY_ACTION_LIMIT}次）`
            : '评论失败，请稍后再试',
          icon: 'none',
          duration: 1700,
        });
        return;
      }

      await this.reloadFirstPage();
      this.markDiaryCommented(databus.todayDiaryId);
      this.refreshVisiblePresets();
    } catch (err) {
      console.error('create_comment_failed', {
        diaryId: databus.todayDiaryId,
        normalizedDiaryId:
          String(databus.todayDiaryId || '').match(/^(.*-)(\d)$/)
            ? String(databus.todayDiaryId || '').replace(/^(.*-)(\d)$/, '$10$2')
            : databus.todayDiaryId,
        statusCode: err?.statusCode,
        responseData: err?.responseData,
        message: err?.message,
      });
      const isLimitReached = this.isCommentLimitReachedByError(err);
      wx.showToast({
        title: isLimitReached
          ? `今日评论已达上限（${CommentScene.DAILY_ACTION_LIMIT}次）`
          : '评论失败，请稍后再试',
        icon: 'none',
        duration: 1700,
      });
    } finally {
      this.sending = false;
    }
  }

  async sendCustomComment(text) {
    if (this.sending || !databus.todayDiaryId) return;
    const safeText = String(text || '').trim().slice(0, 120);
    if (!safeText) return;

    this.sending = true;
    try {
      const res = await createComment({
        diaryId: databus.todayDiaryId,
        content: safeText,
        presetKey: '',
        birdName: databus.player?.birdName || '',
      });
      if (!res || res.ok === false) {
        const isLimitReached = this.isCommentLimitReachedByResponse(res);
        wx.showToast({
          title: isLimitReached
            ? `今日评论已达上限（${CommentScene.DAILY_ACTION_LIMIT}次）`
            : '评论失败，请稍后再试',
          icon: 'none',
          duration: 1700,
        });
        return;
      }

      await this.reloadFirstPage();
      this.markDiaryCommented(databus.todayDiaryId);
      this.refreshVisiblePresets();
    } catch (err) {
      console.error('create_custom_comment_failed', {
        diaryId: databus.todayDiaryId,
        statusCode: err?.statusCode,
        responseData: err?.responseData,
        message: err?.message,
      });
      const isLimitReached = this.isCommentLimitReachedByError(err);
      wx.showToast({
        title: isLimitReached
          ? `今日评论已达上限（${CommentScene.DAILY_ACTION_LIMIT}次）`
          : '评论失败，请稍后再试',
        icon: 'none',
        duration: 1700,
      });
    } finally {
      this.sending = false;
    }
  }

  async openCustomInput() {
    if (this.sending) return;
    const diaryId = databus.todayDiaryId;
    if (!diaryId) return;

    const res = await new Promise((resolve) => {
      wx.showModal({
        title: '留下你的鸟评',
        editable: true,
        placeholderText: '写点什么吧（1-120字）',
        content: this.customInputText || '',
        confirmText: '发送',
        cancelText: '取消',
        success: resolve,
        fail: () => resolve({ confirm: false }),
      });
    });

    if (!res || !res.confirm) return;
    const text = String(res.content || '').trim().slice(0, 120);
    this.customInputText = text;
    await this.sendCustomComment(text);
    this.customInputText = '';
  }

  async toggleLike(commentId) {
    if (Number(databus.likeRemaining || 0) <= 0) {
      wx.showToast({
        title: `今日啄赞已达上限（${CommentScene.DAILY_ACTION_LIMIT}次）`,
        icon: 'none',
        duration: 1800,
      });
      return;
    }

    try {
      const res = await likeComment(commentId);
      if (!res || res.ok === false) {
        const isLimitReached = typeof res?.remaining === 'number' && res.remaining <= 0;
        wx.showToast({
          title: isLimitReached
            ? `今日啄赞已达上限（${CommentScene.DAILY_ACTION_LIMIT}次）`
            : '点赞失败，请稍后再试',
          icon: 'none',
          duration: 1600,
        });
        return;
      }
      if (res && typeof res.remaining === 'number') {
        databus.setLikeRemaining(res.remaining);
      } else {
        const stats = await getLikeStats();
        databus.setLikeRemaining(stats.remaining);
      }
      if (res.alreadyLiked) {
        wx.showToast({
          title: '这条你已经啄过啦',
          icon: 'none',
          duration: 1400,
        });
        return;
      }
      const next = (databus.todayComments || []).map((item) => {
        if (item.id !== commentId) return item;
        return {
          ...item,
          likeCount: Number(item.likeCount || 0) + 1,
        };
      });
      databus.setComments(next);
    } catch (err) {
      console.error('like_comment_failed', {
        commentId,
        statusCode: err?.statusCode,
        responseData: err?.responseData,
        message: err?.message,
      });
      wx.showToast({
        title: '点赞失败，请稍后再试',
        icon: 'none',
        duration: 1600,
      });
    }
  }

  renderHeader(ctx, width) {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(12, 12, width - 24, 40);

    ctx.fillStyle = '#4b3224';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('← 返回日记', 24, 32);

    ctx.textAlign = 'center';
    ctx.fillText('💬 鸟评', width / 2, 32);
  }

  renderComments(ctx, width, height) {
    const top = 66;
    const bottom = height - 220;
    const left = 14;
    const cardW = width - 28;
    const maxTextW = cardW - 108;
    const visibleHeight = Math.max(60, bottom - top);
    this.viewportHeight = visibleHeight;
    this.scrollArea = { x: left, y: top, w: cardW, h: visibleHeight };
    this.likeHitMap = [];
    const bubble = getAssetImage('commentBubble');
    const likeOn = getAssetImage('likeOn');

    const comments = databus.todayComments || [];
    if (this.lastDiaryId !== databus.todayDiaryId) {
      this.lastDiaryId = databus.todayDiaryId;
      this.scrollOffset = 0;
    }

    let logicalCursor = 0;
    let logicalContentHeight = 0;

    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, cardW, visibleHeight);
    ctx.clip();

    comments.forEach((c) => {
      const textLines = wrapLines(ctx, c.content || '', maxTextW);
      const contentH = Math.max(48, 18 + textLines.length * 20 + 8);
      const rowY = top + logicalCursor - this.scrollOffset;
      const visible = rowY + contentH >= top - 2 && rowY <= bottom + 2;

      if (visible) {
        if (bubble) {
          ctx.drawImage(bubble, left, rowY, cardW, contentH);
        } else {
          ctx.fillStyle = 'rgba(255,248,235,0.92)';
          ctx.fillRect(left, rowY, cardW, contentH);
        }

        ctx.fillStyle = '#5c3f2d';
        ctx.font = '13px sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(`🐦 ${c.birdName || '一只无名鸟'}`, left + 10, rowY + 8);

        ctx.fillStyle = '#3f2b1f';
        ctx.font = '14px sans-serif';
        let lineY = rowY + 28;
        textLines.forEach((line) => {
          ctx.fillText(line, left + 10, lineY);
          lineY += 20;
        });

        const likeX = left + cardW - 78;
        const likeY = rowY + contentH - 30;
        if (likeOn) {
          ctx.drawImage(likeOn, likeX, likeY, 20, 20);
        } else {
          drawFeatherIcon(ctx, likeX, likeY, 20, 20, true);
        }

        ctx.fillStyle = '#815f45';
        ctx.font = '12px sans-serif';
        ctx.fillText(`${c.likeCount || 0}`, likeX + 24, likeY + 4);

        this.likeHitMap.push({
          commentId: c.id,
          x: likeX - 2,
          y: likeY - 2,
          w: 52,
          h: 24,
        });
      }

      logicalCursor += contentH + 8;
      logicalContentHeight = logicalCursor;
    });

    if (comments.length) {
      const footerH = 26;
      const footerY = top + logicalCursor - this.scrollOffset;
      const footerVisible = footerY + footerH >= top - 2 && footerY <= bottom + 2;
      if (footerVisible) {
        ctx.fillStyle = '#7b5b43';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (this.loadingMoreComments) {
          ctx.fillText('加载中...', width / 2, footerY + footerH / 2);
        } else if (!this.hasMoreComments) {
          ctx.fillText('没有更多了', width / 2, footerY + footerH / 2);
        }
      }
      logicalContentHeight += footerH;
    }

    if (!comments.length) {
      ctx.fillStyle = 'rgba(255,248,235,0.92)';
      ctx.fillRect(left, top, cardW, 72);
      ctx.fillStyle = '#6c4b36';
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('还没有鸟评，来留下第一句吧', width / 2, top + 36);
      logicalContentHeight = 72;
    }

    ctx.restore();

    this.contentHeight = Math.max(0, logicalContentHeight + 8);
    this.setScrollOffset(this.scrollOffset);
    this.tryLoadMoreComments();

    return bottom + 8;
  }

  renderPresets(ctx, width, topY) {
    this.ensurePresetState();
    const presets = this.visiblePresets || [];
    this.presetHitMap = [];
    this.customInputHit = null;

    ctx.fillStyle = 'rgba(63,44,30,0.72)';
    ctx.fillRect(0, topY, width, canvas.height - topY);

    ctx.fillStyle = '#fff0dc';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('一键鸟话', 14, topY + 10);

    const startY = topY + 30;
    const btnH = 30;
    const gap = 8;
    const inputH = 36;

    presets.forEach((preset, index) => {
      const y = startY + index * (btnH + gap);
      ctx.fillStyle = 'rgba(255,247,234,0.58)';
      ctx.fillRect(12, y, width - 24, btnH);

      ctx.fillStyle = '#7a624f';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(preset.text, 22, y + btnH / 2);

      this.presetHitMap.push({
        ...preset,
        x: 12,
        y,
        w: width - 24,
        h: btnH,
      });
    });

    const inputY = canvas.height - inputH - 12;

    ctx.fillStyle = 'rgba(255,247,234,0.96)';
    ctx.fillRect(12, inputY, width - 24, inputH);
    ctx.strokeStyle = 'rgba(138,104,78,0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(12, inputY, width - 24, inputH);
    ctx.fillStyle = this.customInputText ? '#5a3a29' : '#9a836f';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.customInputText || '在此输入你的鸟评（按发送提交）', 22, inputY + inputH / 2);
    this.customInputHit = {
      x: 12,
      y: inputY,
      w: width - 24,
      h: inputH,
    };
  }

  render(ctx) {
    const width = canvas.width;
    const height = canvas.height;
    this.ensurePagingState();

    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#e9d3b6');
    gradient.addColorStop(1, '#cfaf8d');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    this.renderHeader(ctx, width);
    const presetTopY = this.renderComments(ctx, width, height);
    this.renderPresets(ctx, width, presetTopY);
  }
}
