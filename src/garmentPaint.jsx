// 服装着色：渐变 + 花纹 pattern（每个 SVG 实例用独立的 uid 前缀，避免 id 冲突）
import { Fragment } from 'react'
import { shade } from './color'

export function fillOf(item, uid) {
  const pat = item.pattern || 'solid'
  return pat !== 'solid' ? `url(#pat-${uid}-${item.id})` : `url(#grad-${uid}-${item.id})`
}

export function paintDefs(items, uid) {
  return (items || [])
    .filter(Boolean)
    .map((it) => {
      const id = `${uid}-${it.id}`
      const base = it.color || '#8a8a9a'
      const dark = shade(base, -0.3)
      const light = shade(base, 0.3)
      const pat = it.pattern || 'solid'
      return (
        <Fragment key={id}>
          <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="0.7" y2="1">
            <stop offset="0" stopColor={light} />
            <stop offset="0.42" stopColor={base} />
            <stop offset="1" stopColor={shade(base, -0.2)} />
          </linearGradient>
          {pat === 'stripe' && (
            <pattern id={`pat-${id}`} width="14" height="14" patternUnits="userSpaceOnUse">
              <rect width="14" height="14" fill={base} />
              <rect width="14" height="5" y="0" fill={dark} opacity="0.45" />
            </pattern>
          )}
          {pat === 'dot' && (
            <pattern id={`pat-${id}`} width="14" height="14" patternUnits="userSpaceOnUse">
              <rect width="14" height="14" fill={base} />
              <circle cx="3.5" cy="3.5" r="2" fill={light} />
              <circle cx="10.5" cy="10.5" r="2" fill={light} />
            </pattern>
          )}
          {pat === 'plaid' && (
            <pattern id={`pat-${id}`} width="18" height="18" patternUnits="userSpaceOnUse">
              <rect width="18" height="18" fill={base} />
              <rect width="18" height="4" y="7" fill={dark} opacity="0.45" />
              <rect width="4" height="18" x="7" fill={dark} opacity="0.45" />
            </pattern>
          )}
        </Fragment>
      )
    })
}

// 服装平铺缩略图（衣橱网格用）
export function garmentPath(item) {
  const s = item.subtype
  const c = item.category
  if (c === 'top') {
    if (s === 'hoodie') return 'M30 26 L40 18 Q50 10 60 18 L70 26 L86 42 L74 50 L68 42 L68 86 Q50 90 32 86 L32 42 L26 50 L14 42 Z'
    if (s === 'knit') return 'M28 24 L40 16 Q50 24 60 16 L72 24 L86 40 L74 48 L69 41 L69 84 Q50 89 31 84 L31 41 L26 48 L14 40 Z'
    return 'M30 24 L41 17 Q50 25 59 17 L70 24 L84 39 L73 47 L68 40 L68 84 Q50 88 32 84 L32 40 L27 47 L16 39 Z'
  }
  if (c === 'pants') {
    if (s === 'shorts') return 'M31 18 L69 18 L71 58 L54 58 L50 44 L46 58 L29 58 Z'
    return 'M31 18 L69 18 L71 88 L57 88 L50 46 L43 88 L29 88 Z'
  }
  if (c === 'skirt') {
    if (s === 'pencil') return 'M33 22 L67 22 L72 86 Q50 91 28 86 Z'
    if (s === 'long') return 'M34 22 L66 22 L88 92 Q50 98 12 92 Z'
    return 'M33 22 L67 22 L85 84 Q50 93 15 84 Z'
  }
  if (c === 'onepiece') {
    if (s === 'gown') return 'M40 16 L60 16 L56 42 L82 92 Q50 98 18 92 L44 42 Z'
    return 'M38 16 L62 16 L58 38 L76 86 Q50 94 24 86 L42 38 Z'
  }
  if (c === 'outer') {
    if (s === 'trench' || s === 'coat') return 'M34 18 L44 12 L50 26 L56 12 L66 18 L80 38 L72 44 L74 92 L54 94 L50 34 L46 94 L26 92 L28 44 L20 38 Z'
    if (s === 'cardigan') return 'M34 18 L44 12 L50 26 L56 12 L66 18 L80 38 L72 44 L74 86 L54 88 L50 34 L46 88 L26 86 L28 44 L20 38 Z'
    return 'M34 20 L44 14 L50 28 L56 14 L66 20 L80 40 L72 46 L74 88 L54 90 L50 36 L46 90 L26 88 L28 46 L20 40 Z'
  }
  if (c === 'shoes') {
    if (s === 'heels') return 'M26 42 L50 42 Q54 62 74 66 Q82 70 78 77 L26 77 Z'
    if (s === 'sneakers') return 'M20 46 Q38 44 48 54 L78 66 Q88 72 84 82 L20 82 Z'
    if (s === 'loafer') return 'M24 50 Q44 46 52 58 L76 68 Q82 74 78 81 L24 81 Z'
    return 'M36 16 L58 16 L58 50 L78 64 Q84 72 78 82 L36 82 Z'
  }
  if (c === 'hat') {
    if (s === 'wide') return 'M32 56 Q34 26 50 26 Q66 26 68 56 Z'
    if (s === 'beret') return 'M24 56 Q24 30 52 28 Q78 28 78 52 Q72 64 46 62 Q32 62 24 56 Z'
    return 'M28 58 Q28 30 50 30 Q72 30 72 58 Z'
  }
  if (c === 'bag') {
    if (s === 'tote') return 'M28 38 L72 38 L77 86 L23 86 Z'
    return 'M28 44 L72 44 L72 84 Q50 90 28 84 Z'
  }
  // accessory
  if (s === 'scarf') return 'M32 28 L68 28 L66 44 L60 80 L50 72 L40 80 L34 44 Z'
  if (s === 'glasses') return 'M22 40 L44 40 L44 58 L24 58 Z M56 40 L78 40 L78 58 L58 58 Z'
  return 'M34 20 Q50 56 66 20'
}
