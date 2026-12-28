// 搭配推荐引擎（本地规则版；接入真实 AI 时只需替换 scoreItem / recommend / analyzeOutfit）
import { SCENES, BODY_TYPES, calcBodyType, SHOP_CATALOG, purchaseUrl, catName } from './data'
import { hexToHsl, isNeutral, isNearWhite, hueDiff, harmony } from './color'

export const getScene = (key) => SCENES.find((s) => s.key === key) || SCENES[0]

const PALETTE_FIT = (color, palette) => {
  const { h, s, l } = hexToHsl(color)
  if (palette === 'deep') return l < 0.42 || (h > 35 && h < 60 && s > 0.4) // 深色 / 金色
  if (palette === 'warm') return (h < 60 || h > 330) && s > 0.12
  if (palette === 'neutral') return isNeutral(color) || s < 0.4
  if (palette === 'soft') return l > 0.62 && s < 0.55
  if (palette === 'vivid') return s > 0.42
  if (palette === 'fresh') return l > 0.6
  return false
}

// 单件打分
export function scoreItem(item, scene, bodyKey) {
  const reasons = []
  const bt = BODY_TYPES[bodyKey] || BODY_TYPES.standard
  let score = 50

  // 正式度
  const target = (scene.formality[0] + scene.formality[1]) / 2
  const diff = Math.abs(item.formality - target)
  score += Math.max(-22, 12 - diff * 8)
  if (diff <= 0.5) reasons.push({ text: `正式度 ${item.formality}/5 与「${scene.name}」正好匹配`, good: true })

  // 场景标签
  const hit = (item.tags || []).filter((t) => scene.tags.includes(t))
  score += hit.length * 6
  if (hit.length) reasons.push({ text: `风格标签「${hit.join('、')}」契合场景`, good: true })

  // 需要避开的
  const bad = (item.tags || []).filter((t) => (scene.avoidTags || []).includes(t))
  if (bad.length) {
    score -= 24
    reasons.push({ text: `「${bad.join('、')}」类单品不太适合${scene.name}`, good: false })
  }
  if ((scene.avoidSubtypes || []).includes(item.subtype)) {
    score -= 20
    reasons.push({ text: `${item.name}这个款式在${scene.name}场合偏随意`, good: false })
  }
  if (scene.key === 'wedding' && isNearWhite(item.color)) {
    score -= 32
    reasons.push({ text: '颜色接近纯白，婚礼场合要避开新娘色', good: false })
  }

  // 体型
  if (bt.preferTags.some((t) => (item.tags || []).includes(t))) {
    score += 5
    reasons.push({ text: `版型适合${bt.name}`, good: true })
  }
  if (bt.preferColors.some((c) => hueDiff(c, item.color) < 28)) score += 4
  if (bt.weightByCat && bt.weightByCat[item.category]) score += 3

  // 场景配色氛围
  if (PALETTE_FIT(item.color, scene.palette)) score += 4

  return { score: Math.round(score), reasons }
}

// 给一套搭配打分（pick: { 分类: {it, score, reasons} }）
export function evaluatePick(pick, scene) {
  let total = 0
  let count = 0
  const reasons = []
  Object.values(pick).forEach((s) => {
    if (!s) return
    total += s.score
    count += 1
  })
  let bonus = 0
  const c = (slot) => pick[slot]?.it

  if (c('shoes')) bonus += 4
  if (c('top') && (c('pants') || c('skirt'))) bonus += 6
  if (c('onepiece')) bonus += 5

  const bottom = c('pants') || c('skirt')
  if (c('top') && bottom) {
    const h = harmony(c('top').color, bottom.color)
    bonus += h * 8
    if (h >= 0.6) reasons.push({ text: `上装「${c('top').colorName}」+ 下装「${bottom.colorName}」配色协调`, good: true })
    if (h === 0) reasons.push({ text: '上下装颜色略显冲突', good: false })
  }
  if (c('shoes')) {
    const ref = bottom || c('onepiece')
    if (ref && (isNeutral(c('shoes').color) || hueDiff(c('shoes').color, ref.color) < 30)) bonus += 3
    else if (ref && !isNeutral(c('shoes').color)) bonus -= 4
  }
  if (c('outer')) {
    const needOuter = (scene.formality[1] >= 4 && c('outer').formality >= 3) || c('outer').warmth >= 2
    bonus += needOuter ? 5 : -1
  }
  if (c('accessory')) bonus += 3
  if (c('bag')) bonus += 2
  if (c('hat')) bonus += scene.key === 'beach' || scene.key === 'europe' || scene.key === 'sport' ? 4 : -2

  const avg = count ? total / count : 0
  return { raw: avg + bonus, reasons }
}

const OUTFIT_CATS = ['top', 'pants', 'skirt', 'onepiece', 'outer', 'shoes', 'hat', 'bag', 'accessory']

// 枚举候选组合
function combos(garments, scene, bodyKey) {
  const by = {}
  garments.forEach((g) => {
    ;(by[g.category] = by[g.category] || []).push(g)
  })
  const rank = (list = [], n = 6) =>
    list
      .map((it) => ({ it, ...scoreItem(it, scene, bodyKey) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, n)

  const tops = rank(by.top, 6)
  const pants = rank(by.pants, 6)
  const skirts = rank(by.skirt, 5)
  const onepieces = rank(by.onepiece, 5)
  const outers = rank(by.outer, 4)
  const shoes = rank(by.shoes, 5)
  const hats = rank(by.hat, 3)
  const bags = rank(by.bag, 3)
  const accs = rank(by.accessory, 3)

  const bottoms = [...pants, ...skirts]
  const list = []
  const push = (pick) => {
    const { raw, reasons } = evaluatePick(pick, scene)
    list.push({ pick, raw, reasons })
  }

  const extrasFor = () => {
    const extras = [null]
    if (accs[0]) extras.push(accs[0])
    if (bags[0]) extras.push(bags[0])
    if (hats[0]) extras.push(hats[0])
    return extras
  }

  // 方案 A：上衣 + 下装
  tops.forEach((t) => {
    bottoms.forEach((b) => {
      ;(shoes.length ? shoes : [null]).forEach((s) => {
        ;[null, ...outers].forEach((o) => {
          extrasFor().forEach((x) => {
            const pick = { top: t, shoes: s, outer: o }
            if (b.it.category === 'pants') pick.pants = b
            else pick.skirt = b
            if (x) pick[x.it.category] = x
            push(pick)
          })
        })
      })
    })
  })

  // 方案 B：连衣裙
  onepieces.forEach((d) => {
    ;(shoes.length ? shoes : [null]).forEach((s) => {
      ;[null, ...outers].forEach((o) => {
        extrasFor().forEach((x) => {
          const pick = { onepiece: d, shoes: s, outer: o }
          if (x) pick[x.it.category] = x
          push(pick)
        })
      })
    })
  })

  return list.sort((a, b) => b.raw - a.raw)
}

function toOutfit(combo, scene, bodyKey) {
  const items = {}
  Object.entries(combo.pick).forEach(([k, v]) => {
    if (v && v.it) items[k] = v.it
  })
  const slots = {}
  Object.entries(items).forEach(([k, v]) => (slots[k] = v.id))

  const reasons = []
  const seen = new Set()
  const pushReason = (r) => {
    if (!seen.has(r.text)) {
      seen.add(r.text)
      reasons.push(r)
    }
  }
  (combo.reasons || []).forEach(pushReason)
  Object.values(combo.pick).forEach((s) => {
    if (s && s.reasons) s.reasons.slice(0, 2).forEach(pushReason)
  })

  // 缺失槽位 + 购买建议
  const missing = []
  const missingSlots = []
  if (!items.onepiece) {
    if (!items.top) missingSlots.push('top')
    if (!items.pants && !items.skirt) missingSlots.push('bottom')
  }
  if (!items.shoes) missingSlots.push('shoes')
  if (!items.outer && scene.formality[1] >= 4) missingSlots.push('outer')
  if (!items.accessory) missingSlots.push('accessory')
  missingSlots.forEach((slot) => {
    const cats = slot === 'bottom' ? ['pants', 'skirt'] : [slot]
    const cands = SHOP_CATALOG.filter((p) => cats.includes(p.category))
      .map((p) => ({
        p,
        s:
          p.tags.filter((t) => scene.tags.includes(t)).length * 10 +
          (scene.key === 'wedding' && p.tags.includes('婚礼') ? 20 : 0) +
          (p.tags.includes('百搭') ? 2 : 0),
      }))
      .sort((a, b) => b.s - a.s)
    if (cands.length) {
      const p = cands[0].p
      missing.push({
        slot,
        label: slot === 'bottom' ? '下装' : catName(slot),
        suggestion: { ...p, url: purchaseUrl(p.name, p.platform) },
      })
    }
  })

  const score = Math.max(40, Math.min(99, Math.round(combo.raw)))
  return { slots, items, reasons: reasons.slice(0, 6), missing, score, scene: scene.key, bodyKey }
}

// 主入口：返回最多 3 套候选方案（第 1 套最佳，差异度递增）
export function recommend(garments, sceneKey, avatar) {
  const scene = getScene(sceneKey)
  const bodyKey = calcBodyType(avatar || {})
  const all = combos(garments, scene, bodyKey)
  if (!all.length) return []
  const results = []
  const usedSigs = new Set()
  for (const combo of all) {
    const cur = Object.values(combo.pick).filter(Boolean).map((x) => x.it.id)
    const sig = [...cur].sort().join('|')
    if (usedSigs.has(sig)) continue
    if (results.length) {
      const prev = new Set(Object.values(results[results.length - 1].slots))
      const overlap = cur.filter((id) => prev.has(id)).length
      if (overlap > cur.length - 2) continue
    }
    usedSigs.add(sig)
    results.push(toOutfit(combo, scene, bodyKey))
    if (results.length >= 3) break
  }
  return results
}

// 手动调整后的方案分析
export function analyzeOutfit(items, sceneKey, avatar) {
  const scene = getScene(sceneKey)
  const bodyKey = calcBodyType(avatar || {})
  const pick = {}
  Object.values(items || {}).forEach((it) => {
    if (!it) return
    pick[it.category] = { it, ...scoreItem(it, scene, bodyKey) }
  })
  if (!Object.keys(pick).length) return null
  const { raw, reasons } = evaluatePick(pick, scene)
  return toOutfit({ pick, raw, reasons }, scene, bodyKey)
}

// 单个槽位换一件的候选（按契合度排序）
export function swapSlot(garments, currentItems, slot, sceneKey, avatar) {
  const scene = getScene(sceneKey)
  const bodyKey = calcBodyType(avatar || {})
  const cats = slot === 'bottom' ? ['pants', 'skirt'] : [slot]
  const curIds = new Set(Object.values(currentItems || {}).filter(Boolean).map((x) => x.id))
  const ref = currentItems?.top || currentItems?.onepiece || currentItems?.pants || currentItems?.skirt
  return garments
    .filter((g) => cats.includes(g.category) && !curIds.has(g.id))
    .map((g) => {
      const s = scoreItem(g, scene, bodyKey)
      let sc = s.score
      if (ref && !['outer', 'shoes', 'accessory', 'bag', 'hat'].includes(g.category)) sc += harmony(ref.color, g.color) * 8
      return { g, sc, reasons: s.reasons }
    })
    .sort((a, b) => b.sc - a.sc)
}
