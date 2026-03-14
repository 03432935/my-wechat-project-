export const RECIPES = [
  {
    id: 'POUCH_BASIC',
    name: '素香囊',
    desc: '不挑人，随缘飘去。',
    costDew: 0,
    durationMs: 15 * 1000,
    targetTags: [],
    rarityBoost: 0,
  },
  {
    id: 'POUCH_JASMINE',
    name: '茉莉香囊',
    desc: '更容易靠近心思细软的年轻人。',
    costDew: 8,
    durationMs: 20 * 1000,
    targetTags: ['young'],
    rarityBoost: 0.03,
  },
  {
    id: 'POUCH_SANDALWOOD',
    name: '檀香香囊',
    desc: '更容易靠近年长者与持重之人。',
    costDew: 10,
    durationMs: 25 * 1000,
    targetTags: ['older', 'leader'],
    rarityBoost: 0.04,
  },
  {
    id: 'POUCH_RICE',
    name: '米香香囊',
    desc: '更容易靠近酒娘与烟火气。',
    costDew: 9,
    durationMs: 22 * 1000,
    targetTags: ['brewer'],
    rarityBoost: 0.03,
  },
];

export const RECIPES_BY_ID = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

