// ===== 全局静态数据：分类 / 场景 / 示例衣橱 / 购买推荐库 =====

export const CATEGORIES = [
  { key: 'top', name: '上衣', icon: '👕' },
  { key: 'pants', name: '裤装', icon: '👖' },
  { key: 'skirt', name: '裙装', icon: '👗' },
  { key: 'onepiece', name: '连衣裙', icon: '👘' },
  { key: 'outer', name: '外套', icon: '🧥' },
  { key: 'shoes', name: '鞋履', icon: '👟' },
  { key: 'hat', name: '帽子', icon: '🧢' },
  { key: 'bag', name: '包袋', icon: '👜' },
  { key: 'accessory', name: '配饰', icon: '💍' },
]
export const catName = (k) => CATEGORIES.find((c) => c.key === k)?.name || k
export const catIcon = (k) => CATEGORIES.find((c) => c.key === k)?.icon || '👚'

export const SUBTYPES = {
  top: [
    { key: 'tee', name: 'T恤' },
    { key: 'shirt', name: '衬衫' },
    { key: 'knit', name: '针织衫' },
    { key: 'hoodie', name: '卫衣' },
  ],
  pants: [
    { key: 'jeans', name: '牛仔裤' },
    { key: 'trousers', name: '西裤' },
    { key: 'shorts', name: '短裤' },
  ],
  skirt: [
    { key: 'aline', name: 'A字裙' },
    { key: 'pencil', name: '包臀裙' },
    { key: 'long', name: '长裙' },
  ],
  onepiece: [
    { key: 'dress', name: '连衣裙' },
    { key: 'gown', name: '礼服裙' },
  ],
  outer: [
    { key: 'blazer', name: '西装外套' },
    { key: 'trench', name: '风衣' },
    { key: 'cardigan', name: '开衫' },
    { key: 'coat', name: '大衣' },
  ],
  shoes: [
    { key: 'sneakers', name: '运动鞋' },
    { key: 'heels', name: '高跟鞋' },
    { key: 'loafer', name: '乐福鞋' },
    { key: 'boots', name: '靴子' },
  ],
  hat: [
    { key: 'cap', name: '棒球帽' },
    { key: 'wide', name: '宽檐帽' },
    { key: 'beret', name: '贝雷帽' },
  ],
  bag: [
    { key: 'crossbody', name: '斜挎包' },
    { key: 'tote', name: '托特包' },
  ],
  accessory: [
    { key: 'necklace', name: '项链' },
    { key: 'scarf', name: '丝巾' },
    { key: 'glasses', name: '墨镜' },
  ],
}

export const PATTERNS = [
  { key: 'solid', name: '纯色' },
  { key: 'stripe', name: '条纹' },
  { key: 'dot', name: '波点' },
  { key: 'plaid', name: '格纹' },
]

export const STYLES = [
  { key: 'casual', name: '休闲' },
  { key: 'smart', name: '通勤' },
  { key: 'formal', name: '正式' },
  { key: 'sport', name: '运动' },
]

// ===== 场景：驱动搭配推荐 + 效果图背景 =====
export const SCENES = [
  {
    key: 'annual',
    name: '公司年会',
    emoji: '🥂',
    desc: '正式 · 亮眼但不抢风头',
    formality: [4, 5],
    tags: ['正式', '年会', '气质', '亮眼'],
    avoidTags: ['运动', '健身'],
    avoidSubtypes: ['shorts'],
    palette: 'deep',
    tips: ['深色打底 + 一件金属色配饰最稳', '裙装选及膝或中长款更得体', '鞋子建议细跟或尖头款'],
  },
  {
    key: 'dinner',
    name: '同学聚餐',
    emoji: '🍲',
    desc: '轻松 · 上镜',
    formality: [2, 3],
    tags: ['约会', '温柔', '休闲', '百搭', '气质'],
    avoidTags: ['运动'],
    avoidSubtypes: [],
    palette: 'warm',
    tips: ['暖色系更显气色、适合室内灯光', '宽松但有版型，坐久了也舒服', '小包 + 平底/低跟鞋最省心'],
  },
  {
    key: 'europe',
    name: '欧洲旅行',
    emoji: '🗼',
    desc: '舒适 · 出片',
    formality: [2, 3],
    tags: ['旅行', '休闲', '百搭', '气质', '度假'],
    avoidSubtypes: ['heels'],
    avoidTags: ['正式'],
    palette: 'neutral',
    tips: ['以舒服好走的鞋为核心，一天两万步不累', '风衣/长裙在教堂和街拍里最出片', '配色控制在 2-3 色，叠加帽子和包更完整'],
  },
  {
    key: 'wedding',
    name: '参加婚礼',
    emoji: '💐',
    desc: '半正式 · 避开纯白',
    formality: [3, 4],
    tags: ['正式', '气质', '温柔', '约会'],
    avoidTags: ['运动', '白裙'],
    avoidSubtypes: ['shorts', 'jeans'],
    palette: 'soft',
    tips: ['不要穿纯白/全白，避免和新娘撞色', '香槟、豆沙、雾蓝是安全又高级的色系', '配饰简洁有光泽即可'],
  },
  {
    key: 'commute',
    name: '日常通勤',
    emoji: '🏢',
    desc: '利落 · 好活动',
    formality: [3, 4],
    tags: ['通勤', '正式', '百搭'],
    avoidTags: ['度假'],
    avoidSubtypes: [],
    palette: 'neutral',
    tips: ['上浅下深最显精神', '西装外套 + 直筒裤是通勤万能公式', '鞋跟 3-5cm 兼顾气质和通勤'],
  },
  {
    key: 'sport',
    name: '运动健身',
    emoji: '🏃',
    desc: '轻便 · 透气',
    formality: [1, 2],
    tags: ['运动', '健身', '休闲'],
    avoidTags: ['正式', '年会'],
    avoidSubtypes: ['heels', 'pencil'],
    palette: 'vivid',
    tips: ['优先速干透气材质，避免厚重外套', '一双包脚的运动鞋是重点', '颜色亮一点更有元气'],
  },
  {
    key: 'beach',
    name: '海边度假',
    emoji: '🏖️',
    desc: '清爽 · 飘逸',
    formality: [1, 2],
    tags: ['度假', '旅行', '温柔', '休闲'],
    avoidTags: ['正式', '年会', '通勤'],
    avoidSubtypes: ['heels'],
    palette: 'fresh',
    tips: ['浅色 + 飘逸材质最上镜', '宽檐帽既是配饰也是防晒', '凉鞋/小白鞋都比皮鞋合适'],
  },
]

// ===== 体型判定 =====
export const BODY_TYPES = {
  slim: {
    name: '偏瘦型',
    advice: '适合叠穿与浅色，用层次感撑起轮廓；避免过于贴身的深色。',
    preferTags: ['温柔', '气质', '叠穿'],
    preferColors: ['#f6f4ef', '#e6d5b8', '#f2b3c0', '#9aa0a9'],
  },
  standard: {
    name: '匀称型',
    advice: '大部分版型都能驾驭，重点放在场景和配色上。',
    preferTags: [],
    preferColors: [],
  },
  pear: {
    name: '梨形（下宽上窄）',
    advice: '上浅下深、上繁下简；A 字裙和直筒裤修饰胯部，避免紧身包臀。',
    preferTags: ['气质', '正式'],
    preferColors: ['#f6f4ef', '#e6d5b8', '#23232b', '#41608a'],
    weightByCat: { skirt: 1, top: 1 },
  },
  apple: {
    name: '苹果形（腰腹偏满）',
    advice: '选 V 领、有垂坠感的深色上衣，下装选直筒或 A 字，避免腰部横向装饰。',
    preferTags: ['正式', '通勤'],
    preferColors: ['#23232b', '#1d1d26', '#2f3b5c', '#7b1e3a'],
    weightByCat: { pants: 1, outer: 1 },
  },
  inverted: {
    name: '倒三角（肩宽）',
    advice: '上深下浅、V 领弱化肩线；下半身用 A 字裙/直筒裤增加量感。',
    preferTags: ['气质'],
    preferColors: ['#1d1d26', '#23232b', '#e6d5b8', '#41608a'],
    weightByCat: { skirt: 1, pants: 1 },
  },
  curvy: {
    name: '丰腴型',
    advice: '选有结构感的深色单品与收腰线条，避免膨胀色和过多荷叶边。',
    preferTags: ['正式', '通勤'],
    preferColors: ['#1d1d26', '#23232b', '#2f3b5c', '#7b1e3a'],
    weightByCat: { outer: 1 },
  },
}

export function calcBodyType(a) {
  const h = Number(a.height) || 165
  const bmi = (Number(a.weight) || 52) / Math.pow(h / 100, 2)
  const sh = Number(a.shoulder) || 38
  const hip = Number(a.hip) || 90
  const waist = Number(a.waist) || 68
  if (bmi < 18.5) return 'slim'
  if (bmi >= 24 && waist / hip > 0.82) return 'apple'
  if (hip - sh >= 6 && bmi >= 19) return 'pear'
  if (sh - hip >= 6) return 'inverted'
  if (bmi >= 24) return 'curvy'
  return 'standard'
}

// ===== 示例衣橱（首次打开预置） =====
const g = (o) => ({
  photo: null,
  pattern: 'solid',
  source: 'seed',
  buyUrl: '',
  price: 0,
  note: '',
  ...o,
})

export const SEED_GARMENTS = [
  g({ id: 's01', name: '白色棉质衬衫', category: 'top', subtype: 'shirt', color: '#f6f4ef', colorName: '白色', formality: 3, warmth: 1, tags: ['通勤', '百搭', '正式'], style: 'smart' }),
  g({ id: 's02', name: '黑色修身西装外套', category: 'outer', subtype: 'blazer', color: '#1d1d26', colorName: '黑色', formality: 4, warmth: 2, tags: ['正式', '通勤', '年会'], style: 'formal' }),
  g({ id: 's03', name: '酒红丝绒连衣裙', category: 'onepiece', subtype: 'dress', color: '#7b1e3a', colorName: '酒红', formality: 5, warmth: 2, tags: ['正式', '年会', '气质', '亮眼'], style: 'formal', price: 428 }),
  g({ id: 's04', name: '燕麦色针织衫', category: 'top', subtype: 'knit', color: '#d9c3a0', colorName: '燕麦', formality: 2, warmth: 2, tags: ['温柔', '休闲', '旅行'], style: 'casual' }),
  g({ id: 's05', name: '蓝色直筒牛仔裤', category: 'pants', subtype: 'jeans', color: '#41608a', colorName: '牛仔蓝', formality: 2, warmth: 2, tags: ['休闲', '旅行', '百搭'], style: 'casual' }),
  g({ id: 's06', name: '黑色垂感西裤', category: 'pants', subtype: 'trousers', color: '#23232b', colorName: '黑色', formality: 4, warmth: 2, tags: ['正式', '通勤', '百搭'], style: 'smart' }),
  g({ id: 's07', name: '米色 A 字半裙', category: 'skirt', subtype: 'aline', color: '#e6d5b8', colorName: '米色', formality: 3, warmth: 1, tags: ['气质', '旅行', '约会', '通勤'], style: 'smart' }),
  g({ id: 's08', name: '小白鞋', category: 'shoes', subtype: 'sneakers', color: '#f2f2ee', colorName: '白色', formality: 1, warmth: 1, tags: ['休闲', '旅行', '运动', '百搭'], style: 'casual' }),
  g({ id: 's09', name: '黑色细跟高跟鞋', category: 'shoes', subtype: 'heels', color: '#16161c', colorName: '黑色', formality: 5, warmth: 1, tags: ['正式', '年会', '气质'], style: 'formal' }),
  g({ id: 's10', name: '驼色长风衣', category: 'outer', subtype: 'trench', color: '#bb8c5c', colorName: '驼色', formality: 3, warmth: 2, tags: ['旅行', '通勤', '气质'], style: 'smart' }),
  g({ id: 's11', name: '黑色棒球帽', category: 'hat', subtype: 'cap', color: '#1c1c24', colorName: '黑色', formality: 1, warmth: 1, tags: ['运动', '休闲', '旅行'], style: 'casual' }),
  g({ id: 's12', name: '米色草编宽檐帽', category: 'hat', subtype: 'wide', color: '#dcbd80', colorName: '米色', formality: 2, warmth: 1, tags: ['度假', '旅行'], style: 'casual' }),
  g({ id: 's13', name: '棕色小方斜挎包', category: 'bag', subtype: 'crossbody', color: '#7a4a2c', colorName: '棕色', formality: 2, warmth: 1, tags: ['百搭', '旅行', '休闲'], style: 'casual' }),
  g({ id: 's14', name: '金色细链项链', category: 'accessory', subtype: 'necklace', color: '#d2ab52', colorName: '金色', formality: 4, warmth: 1, tags: ['正式', '年会', '气质', '亮眼'], style: 'formal' }),
  g({ id: 's15', name: '灰色宽松卫衣', category: 'top', subtype: 'hoodie', color: '#9aa0a9', colorName: '灰色', formality: 1, warmth: 2, tags: ['休闲', '运动'], style: 'casual' }),
  g({ id: 's16', name: '浅粉雪纺半裙', category: 'skirt', subtype: 'aline', color: '#f2b3c0', colorName: '浅粉', formality: 2, warmth: 1, tags: ['约会', '温柔', '旅行'], style: 'casual' }),
  g({ id: 's17', name: '黑色运动短裤', category: 'pants', subtype: 'shorts', color: '#27272f', colorName: '黑色', formality: 1, warmth: 1, tags: ['运动', '健身'], style: 'sport' }),
  g({ id: 's18', name: '白色丝缎吊带裙', category: 'onepiece', subtype: 'dress', color: '#f4efe4', colorName: '白色', formality: 3, warmth: 1, tags: ['度假', '约会', '旅行'], style: 'smart', price: 299 }),
  g({ id: 's19', name: '藏蓝针织开衫', category: 'outer', subtype: 'cardigan', color: '#2f3b5c', colorName: '藏蓝', formality: 2, warmth: 2, tags: ['通勤', '旅行', '温柔'], style: 'casual' }),
  g({ id: 's20', name: '米色乐福鞋', category: 'shoes', subtype: 'loafer', color: '#c8a97e', colorName: '米色', formality: 3, warmth: 2, tags: ['通勤', '气质', '百搭'], style: 'smart' }),
]

export const DEFAULT_AVATAR = {
  name: '我',
  photo: null,
  height: 165,
  weight: 52,
  shoulder: 38,
  waist: 68,
  hip: 92,
  skinTone: '#f1c9a8',
  hairStyle: 'long',
  hairColor: '#2b1d16',
  gender: 'female',
}

// ===== 推荐购买库：方案缺件时给出可购买的单品 =====
export const SHOP_CATALOG = [
  { id: 'p01', name: '亮片吊带小黑裙', category: 'onepiece', price: 359, color: '#15151a', colorName: '黑色', tags: ['年会', '正式', '亮眼'], platform: 'taobao' },
  { id: 'p02', name: '酒红丝绒西装外套', category: 'outer', price: 489, color: '#7b1e3a', colorName: '酒红', tags: ['年会', '正式', '通勤'], platform: 'pdd' },
  { id: 'p03', name: '金属尖头细跟鞋', category: 'shoes', price: 299, color: '#c9a227', colorName: '金色', tags: ['年会', '正式'], platform: 'taobao' },
  { id: 'p04', name: '法式碎花茶歇裙', category: 'onepiece', price: 268, color: '#e9b7b0', colorName: '雾粉', tags: ['旅行', '约会', '温柔', '度假'], platform: 'taobao' },
  { id: 'p05', name: '香槟缎面长礼服裙', category: 'onepiece', price: 599, color: '#e8d3ae', colorName: '香槟', tags: ['婚礼', '正式', '气质'], platform: 'taobao' },
  { id: 'p06', name: '雾蓝小香风短外套', category: 'outer', price: 429, color: '#9fb6cc', colorName: '雾蓝', tags: ['婚礼', '通勤', '气质'], platform: 'pdd' },
  { id: 'p07', name: '豆沙色缎面半身裙', category: 'skirt', price: 219, color: '#c98b8b', colorName: '豆沙', tags: ['婚礼', '约会', '温柔'], platform: 'taobao' },
  { id: 'p08', name: '浅蓝亚麻防晒衬衫', category: 'top', price: 159, color: '#b7d3e6', colorName: '浅蓝', tags: ['度假', '旅行', '休闲'], platform: 'pdd' },
  { id: 'p09', name: '速干透气运动T恤', category: 'top', price: 99, color: '#ff7a59', colorName: '珊瑚橙', tags: ['运动', '健身'], platform: 'taobao' },
  { id: 'p10', name: '白色轻便运动鞋', category: 'shoes', price: 379, color: '#f2f2ee', colorName: '白色', tags: ['运动', '旅行', '休闲'], platform: 'taobao' },
  { id: 'p11', name: '草编托特度假包', category: 'bag', price: 149, color: '#d9b878', colorName: '草编', tags: ['度假', '旅行'], platform: 'pdd' },
  { id: 'p12', name: '真皮简约腰带', category: 'accessory', price: 129, color: '#5a3a24', colorName: '深棕', tags: ['通勤', '正式', '百搭'], platform: 'taobao' },
]

export function purchaseUrl(name, platform = 'taobao') {
  const q = encodeURIComponent(name)
  if (platform === 'pdd') return `https://mobile.yangkeduo.com/search_result.html?search_key=${q}`
  if (platform === 'jd') return `https://so.m.jd.com/ware/search.action?keyword=${q}`
  return `https://s.taobao.com/search?q=${q}`
}

export const PLATFORMS = {
  taobao: { name: '淘宝', color: '#ff5000' },
  pdd: { name: '拼多多', color: '#e02e24' },
  jd: { name: '京东', color: '#e1251b' },
  camera: { name: '拍照', color: '#5b8def' },
  manual: { name: '手动', color: '#8a8a9a' },
  seed: { name: '示例', color: '#8a8a9a' },
}
