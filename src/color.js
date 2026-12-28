// 颜色工具：解析、明暗调整、色彩关系判断
export function hexToRgb(hex) {
  let c = String(hex || '#888888').replace('#', '')
  if (c.length === 3) c = c.split('').map((x) => x + x).join('')
  const n = parseInt(c, 16)
  if (Number.isNaN(n)) return { r: 136, g: 136, b: 136 }
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export function hexToHsl(hex) {
  const { r: R, g: G, b: B } = hexToRgb(hex)
  const r = R / 255, g = G / 255, b = B / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0, s = 0
  const l = (max + min) / 2
  const d = max - min
  if (d) {
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
  }
  return { h, s, l }
}

export function rgbToHex(r, g, b) {
  const to = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')
  return '#' + to(r) + to(g) + to(b)
}

// amt > 0 变亮，amt < 0 变暗（-1 ~ 1）
export function shade(hex, amt) {
  const { r, g, b } = hexToRgb(hex)
  if (amt >= 0) return rgbToHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt)
  return rgbToHex(r * (1 + amt), g * (1 + amt), b * (1 + amt))
}

export function mix(a, b, t) {
  const A = hexToRgb(a), B = hexToRgb(b)
  return rgbToHex(A.r + (B.r - A.r) * t, A.g + (B.g - A.g) * t, A.b + (B.b - A.b) * t)
}

export const isNeutral = (hex) => {
  const { s, l } = hexToHsl(hex)
  return s < 0.18 || l < 0.12 || l > 0.93
}

export const isNearWhite = (hex) => {
  const { s, l } = hexToHsl(hex)
  return l > 0.86 && s < 0.22
}

export function hueDiff(a, b) {
  const d = Math.abs(hexToHsl(a).h - hexToHsl(b).h)
  return Math.min(d, 360 - d)
}

// 两个颜色的和谐度：-1 ~ 1
export function harmony(a, b) {
  if (isNeutral(a) || isNeutral(b)) return 0.7
  const ha = hexToHsl(a), hb = hexToHsl(b)
  const d = hueDiff(a, b)
  if (d < 28) return 0.6 // 同色系
  if (d > 150) return 0.5 // 互补
  if (Math.abs(ha.l - hb.l) > 0.35) return 0.35 // 明暗反差
  return 0 // 撞色又不协调
}

// 文字颜色（深/浅底）
export function readableText(hex) {
  const { r, g, b } = hexToRgb(hex)
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#1a1a22' : '#ffffff'
}
