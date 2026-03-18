const ASSET_PATHS = {
  homeBg: 'images/home/bg_nest_day.png',
  treeBranch: 'images/home/tree_branch.png',
  fruit: 'images/home/food_fruit.png',
  grain: 'images/home/food_grain.png',
  portal: 'images/home/portal_idle.png',
  windowFrame: 'images/window/frame_common.png',
  diaryPage: 'images/window/diary_page.png',
  commentBubble: 'images/comment/bubble_feather.png',
  likeOn: 'images/comment/icon_like_on.png',
  likeOff: 'images/comment/icon_like_off.png',
};

const cache = {};
let preloadReport = [];

function loadOne(key, src) {
  return new Promise((resolve) => {
    const img = wx.createImage();
    img.onload = () => {
      cache[key] = img;
      resolve({ key, src, ok: true });
    };
    img.onerror = () => {
      resolve({ key, src, ok: false });
    };
    img.src = src;
  });
}

export async function preloadGeneratedAssets() {
  const tasks = Object.keys(ASSET_PATHS).map((key) => loadOne(key, ASSET_PATHS[key]));
  preloadReport = await Promise.all(tasks);
  return preloadReport;
}

export function getAssetImage(key) {
  return cache[key] || null;
}

export function getAssetReport() {
  return preloadReport.slice();
}
