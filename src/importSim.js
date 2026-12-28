// 「从淘宝/拼多多等购物软件拉取」的本地模拟实现
// 真实接入时：把 parseShoppingText 换成调用电商开放平台 / 剪贴板解析服务 / 截图 OCR 接口即可，
// 返回字段保持一致（name / category / subtype / color / price / buyUrl ...）。
import { SUBTYPES, PLATFORMS, purchaseUrl } from './data'

const COLOR_WORDS = [
  ['黑色', '#1c1c22'], ['白', '#f5f5f2'], ['米色', '#e6d5b8'], ['米白', '#efe7d8'], ['杏色', '#e8c9a0'],
  ['驼色', '#bb8c5c'], ['咖色', '#7a4a2c'], ['棕色', '#7a4a2c'], ['酒红', '#7b1e3a'], ['红色', '#d13b3b'],
  ['粉色', '#f2b3c0'], ['粉', '#f2b3c0'], ['紫色', '#7e4fa8'], ['藏蓝', '#2f3b5c'], ['蓝色', '#41608a'],
  ['蓝', '#41608a'], ['绿色', '#4c9a5a'], ['绿', '#4c9a5a'], ['黄色', '#e8c84a'], ['黄', '#e8c84a'],
  ['灰色', '#9a9aa2'], ['灰', '#9a9aa2'], ['金', '#c9a227'], ['橙', '#f08a3c'], ['卡其', '#b9a17a'],
]

const RULES = [
  { cat: 'onepiece', sub: 'dress', re: /连衣裙|长裙|吊带裙|小黑裙|茶歇裙|礼服|雪纺裙/ },
  { cat: 'skirt', sub: 'aline', re: /半身裙|半裙|a字裙|A字裙|百褶裙|短裙|伞裙/ },
  { cat: 'pants', sub: 'jeans', re: /牛仔裤|丹宁/ },
  { cat: 'pants', sub: 'shorts', re: /短裤|五分裤|三分裤/ },
  { cat: 'pants', sub: 'trousers', re: /西裤|直筒裤|阔腿裤|休闲裤|长裤|西装裤|工装裤/ },
  { cat: 'outer', sub: 'blazer', re: /西装外套|小西装|西装/ },
  { cat: 'outer', sub: 'trench', re: /风衣/ },
  { cat: 'outer', sub: 'coat', re: /大衣|羽绒服|棉服|棉袄|派克/ },
  { cat: 'outer', sub: 'cardigan', re: /开衫|针织外套|毛衣外套/ },
  { cat: 'shoes', sub: 'heels', re: /高跟鞋|细跟|粗跟|尖头鞋|玛丽珍|单鞋/ },
  { cat: 'shoes', sub: 'boots', re: /靴/ },
  { cat: 'shoes', sub: 'loafer', re: /乐福鞋|豆豆鞋|皮鞋|牛津鞋/ },
  { cat: 'shoes', sub: 'sneakers', re: /运动鞋|小白鞋|板鞋|老爹鞋|跑鞋|帆布鞋/ },
  { cat: 'hat', sub: 'wide', re: /草帽|宽檐|渔夫帽|遮阳帽/ },
  { cat: 'hat', sub: 'cap', re: /棒球帽|鸭舌帽|帽子/ },
  { cat: 'hat', sub: 'beret', re: /贝雷帽/ },
  { cat: 'bag', sub: 'tote', re: /托特包|手提包|帆布包|大容量包/ },
  { cat: 'bag', sub: 'crossbody', re: /斜挎包|小方包|链条包|腋下包|包包|背包|包/ },
  { cat: 'accessory', sub: 'necklace', re: /项链|锁骨链|吊坠/ },
  { cat: 'accessory', sub: 'glasses', re: /墨镜|太阳镜|眼镜/ },
  { cat: 'accessory', sub: 'scarf', re: /丝巾|围巾/ },
  { cat: 'top', sub: 'hoodie', re: /卫衣/ },
  { cat: 'top', sub: 'shirt', re: /衬衫|衬衣/ },
  { cat: 'top', sub: 'knit', re: /针织|毛衣|打底衫|开衫上衣/ },
  { cat: 'top', sub: 'tee', re: /t恤|T恤|短袖|背心|吊带|上衣/ },
]

const FORMALITY = {
  tee: 2, shirt: 3, knit: 2, hoodie: 1, jeans: 2, trousers: 4, shorts: 1,
  aline: 3, pencil: 4, long: 3, dress: 4, gown: 5,
  blazer: 4, trench: 3, cardigan: 2, coat: 4,
  sneakers: 1, heels: 5, loafer: 3, boots: 3,
  cap: 1, wide: 2, beret: 2, crossbody: 2, tote: 2, necklace: 4, scarf: 3, glasses: 2,
}

// 只有链接时的兜底商品池
const POOL = [
  ['法式泡泡袖白衬衫', 'top', 'shirt'], ['纯棉基础款短袖T恤', 'top', 'tee'], ['软糯宽松针织毛衣', 'top', 'knit'],
  ['复古水洗直筒牛仔裤', 'pants', 'jeans'], ['高腰阔腿西装裤', 'pants', 'trousers'],
  ['醋酸缎面A字半身裙', 'skirt', 'aline'], ['黑色小香风包臀裙', 'skirt', 'pencil'],
  ['法式碎花茶歇连衣裙', 'onepiece', 'dress'], ['亮片吊带小黑裙', 'onepiece', 'dress'],
  ['廓形双排扣西装外套', 'outer', 'blazer'], ['经典驼色长款风衣', 'outer', 'trench'],
  ['软底小白鞋', 'shoes', 'sneakers'], ['尖头细跟高跟鞋', 'shoes', 'heels'],
  ['米色草编宽檐帽', 'hat', 'wide'], ['黑色百搭棒球帽', 'hat', 'cap'],
  ['复古小方斜挎包', 'bag', 'crossbody'], ['金色细链锁骨项链', 'accessory', 'necklace'],
]

export function detectPlatform(text = '') {
  if (/pinduoduo|yangkeduo|拼多多|pdd/i.test(text)) return 'pdd'
  if (/jd\.com|京东|\bjd\b/i.test(text)) return 'jd'
  return 'taobao'
}

function pickPlatformUrl(text, platform) {
  const m = text.match(/https?:\/\/[^\s，,]+/i)
  if (m) return m[0]
  return ''
}

function hashOf(str = '') {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0
  return h
}

// 返回模拟解析结果（异步，带进度回调）
export async function parseShoppingText(text, onStep) {
  const step = async (msg, ms = 520) => {
    if (onStep) onStep(msg)
    await new Promise((r) => setTimeout(r, ms))
  }
  const raw = (text || '').trim()
  const platform = detectPlatform(raw)
  const platformName = PLATFORMS[platform]?.name || '购物平台'

  await step(`识别到${platformName}链接，正在读取商品页…`)
  await step('提取标题 / 价格 / 主图…')
  await step('AI 识别款式、颜色和品类…')

  const textOnly = raw.replace(/https?:\/\/[^\s，,]+/gi, ' ').replace(/\s+/g, ' ').trim()
  const hash = hashOf(raw)

  // 品类
  let rule = RULES.find((r) => r.re.test(textOnly)) || RULES.find((r) => r.re.test(raw))
  let category, subtype, name
  if (rule) {
    category = rule.cat
    subtype = rule.sub
    name = textOnly || raw.slice(0, 26)
  } else {
    const p = POOL[hash % POOL.length]
    name = p[0]
    category = p[1]
    subtype = p[2]
    if (platform === 'taobao' || platform === 'pdd') name = `${platformName}好物 · ${p[0]}`
  }
  if (subtype === 'dress' && /礼服|晚礼/.test(name)) subtype = 'gown'

  // 颜色
  let color = '', colorName = ''
  for (const [w, hex] of COLOR_WORDS) {
    if (name.includes(w)) {
      color = hex
      colorName = w.replace(/^(.)(.*)$/, (m, a, b) => (w.length === 1 ? w : w))
      if (colorName === '白') colorName = '白色'
      if (colorName === '粉') colorName = '粉色'
      if (colorName === '蓝') colorName = '蓝色'
      if (colorName === '绿') colorName = '绿色'
      if (colorName === '黄') colorName = '黄色'
      if (colorName === '灰') colorName = '灰色'
      if (colorName === '金') colorName = '金色'
      if (colorName === '橙') colorName = '橙色'
      break
    }
  }
  const FALLBACK = ['#1c1c22', '#f5f5f2', '#e6d5b8', '#7b1e3a', '#41608a', '#f2b3c0', '#bb8c5c', '#4c9a5a']
  if (!color) {
    color = FALLBACK[hash % FALLBACK.length]
    colorName = ['黑色', '白色', '米色', '酒红', '牛仔蓝', '粉色', '驼色', '绿色'][hash % 8]
  }

  // 价格
  const pm = raw.match(/(?:¥|￥|价格[：:]?\s*)\s*(\d+(?:\.\d+)?)/) || raw.match(/(\d+(?:\.\d+)?)\s*元/)
  const price = pm ? Number(pm[1]) : 89 + (hash % 8) * 40

  // 标签
  const tags = new Set()
  const f = FORMALITY[subtype] || 2
  if (f >= 4) tags.add('正式')
  if (f === 3) tags.add('通勤')
  if (f <= 2) tags.add('休闲')
  if (/宴会|年会|礼服|亮片|丝绒|缎/.test(name)) tags.add('年会')
  if (/旅行|度假|沙滩|防晒|草编/.test(name)) tags.add('旅行')
  if (/约会|法式|碎花|温柔/.test(name)) tags.add('约会')
  if (/运动|速干|健身|跑步/.test(name)) tags.add('运动')
  if (category === 'onepiece' || category === 'skirt' || /气质/.test(name)) tags.add('气质')
  if (color === '#f2b3c0' || color === '#e6d5b8') tags.add('温柔')
  if (!tags.size) tags.add('百搭')
  tags.add('百搭')

  const subName = (SUBTYPES[category] || []).find((s) => s.key === subtype)?.name || ''
  const buyUrl = pickPlatformUrl(raw, platform) || purchaseUrl(name, platform)

  return {
    platform,
    name: name.slice(0, 40),
    category,
    subtype,
    color,
    colorName,
    price,
    formality: f,
    tags: [...tags].slice(0, 4),
    buyUrl,
    platformName,
    subName,
    note: `由${platformName}链接自动识别（本地模拟）`,
  }
}
