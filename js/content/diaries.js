export const DIARY_RARITY = Object.freeze({
  R: 'R',
  SR: 'SR',
  SSR: 'SSR',
});

export const DIARIES = [
  // 小满
  {
    id: 'D_XM_R_01',
    characterId: 'CHAR_XIAOMAN',
    rarity: DIARY_RARITY.R,
    title: '手臂酸得很',
    dateText: '春三·小雨',
    body:
      '今天替师姐收线，线头像雨丝一样黏在指尖。\n多缝了两道云纹，手臂酸得很。\n阿芜又偷看我练字，我装作不知道。',
  },
  {
    id: 'D_XM_SR_01',
    characterId: 'CHAR_XIAOMAN',
    rarity: DIARY_RARITY.SR,
    title: '针脚里的一根白发',
    dateText: '冬一·晴',
    body:
      '阿姐把冬衣塞到我怀里，说“别冻着”。\n我翻开领口，针脚里藏着一根白发。\n像雪落进炉灰，我突然想哭。',
  },
  {
    id: 'D_XM_SSR_01',
    characterId: 'CHAR_XIAOMAN',
    rarity: DIARY_RARITY.SSR,
    title: '古井里的锈剑影',
    dateText: '雨季末·夜',
    body:
      '族长说百年前的大风刮走了所有男人。\n可我在后山古井里看见一抹锈色，像剑，又像记忆。\n井水很冷，冷得我不敢多写。',
  },

  // 阿芜
  {
    id: 'D_AW_R_01',
    characterId: 'CHAR_AWU',
    rarity: DIARY_RARITY.R,
    title: '新绣鞋不见了',
    dateText: '春五·多云',
    body: '隔壁的小满又把我的新绣鞋藏起来了。\n我发誓今晚要把她的线团打个结。\n不过她笑起来很好看，我气不太久。',
  },
  {
    id: 'D_AW_SR_01',
    characterId: 'CHAR_AWU',
    rarity: DIARY_RARITY.SR,
    title: '手帕的角',
    dateText: '姐妹节·晴',
    body:
      '我把手帕送给小满，她却把帕角又缝了一只小蝶。\n她说“你跑太快，怕你丢”。\n我忽然不想跑了。',
  },

  // 青枝
  {
    id: 'D_QZ_R_01',
    characterId: 'CHAR_QINGZHI',
    rarity: DIARY_RARITY.R,
    title: '露水像玻璃',
    dateText: '夏二·晨',
    body:
      '今晨的露水像玻璃，捧在掌心会碎。\n我背着竹篓下坡，听见林子里有人唱旧谣。\n回头只看见一只蝶，停在我的发簪上。',
  },
  {
    id: 'D_QZ_SR_01',
    characterId: 'CHAR_QINGZHI',
    rarity: DIARY_RARITY.SR,
    title: '师徒之间的沉默',
    dateText: '秋九·风',
    body:
      '师傅今天没有责我采得少。\n她把披肩给我，说“风大”。\n我想问她年轻时是否也怕过这样的风，话到嘴边又吞回去。',
  },

  // 老酒娘
  {
    id: 'D_LJ_R_01',
    characterId: 'CHAR_LAOJIU',
    rarity: DIARY_RARITY.R,
    title: '两坛酒',
    dateText: '秋三·晴',
    body:
      '今天多酿了两坛酒，院子里全是米香。\n小孩们来讨酒糟吃，我都赶走了。\n夜里却留了一碗在门口，给路过的人。',
  },
  {
    id: 'D_LJ_SSR_01',
    characterId: 'CHAR_LAOJIU',
    rarity: DIARY_RARITY.SSR,
    title: '风里带铁锈',
    dateText: '雨季·深夜',
    body:
      '我年轻时见过一场怪风。\n风里带铁锈味，像谁把一座旧战场吹进了村。\n第二天起，关于“他们”的故事就再没人提。',
  },

  // 族长
  {
    id: 'D_ZZ_SR_01',
    characterId: 'CHAR_ZUZHANG',
    rarity: DIARY_RARITY.SR,
    title: '祭祀的顺序',
    dateText: '雨季祭·阴',
    body:
      '祭祀的顺序不能乱。\n我把每个人的名字都写在纸上，折成小舟放进母河。\n有些名字沉得很快，像不愿被记住。',
  },
  {
    id: 'D_ZZ_SSR_01',
    characterId: 'CHAR_ZUZHANG',
    rarity: DIARY_RARITY.SSR,
    title: '不该出现的空页',
    dateText: '无月·夜',
    body:
      '祠堂旧账里夹着一页空白。\n纸边却有半个印记，像某种徽章。\n我把它烧了，又在灰里看见蝴蝶形状。',
  },
];

export const DIARIES_BY_ID = Object.fromEntries(DIARIES.map((d) => [d.id, d]));

