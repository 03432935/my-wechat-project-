# 资源PNG接入说明

已按你的要求完成：
- 所有关键资源改为 `png`
- 资源路径已接入游戏运行渲染

## 新增/更新
- PNG生成脚本：`tools/gen_mvp_png_pack.py`
- 资源加载表：`js/state/assets.js`
- 预览状态页：`js/scenes/assetPreviewScene.js`

## 当前加载路径
- `images/home/*.png`
- `images/window/*.png`
- `images/comment/*.png`
- `images/codex/*.png`

## 验证方式
1. 进游戏 -> 养鸟页 -> 点左上角`看资源`
2. 在“资源加载状态”区查看 `OK/FAIL`
3. 若出现 FAIL，检查对应图片文件是否存在于项目目录
