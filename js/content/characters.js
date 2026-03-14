export const CHARACTERS = [
  {
    id: 'CHAR_XIAOMAN',
    name: '小满',
    title: '织云坊学徒',
    tags: ['young', 'tailor'],
  },
  {
    id: 'CHAR_AWU',
    name: '阿芜',
    title: '隔壁的“捣蛋鬼”',
    tags: ['young'],
  },
  {
    id: 'CHAR_QINGZHI',
    name: '青枝',
    title: '采露人',
    tags: ['outdoor'],
  },
  {
    id: 'CHAR_LAOJIU',
    name: '老酒娘',
    title: '酿酒师',
    tags: ['brewer', 'older'],
  },
  {
    id: 'CHAR_ZUZHANG',
    name: '岚姑',
    title: '族长',
    tags: ['leader', 'older'],
  },
];

export const CHARACTERS_BY_ID = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]));

