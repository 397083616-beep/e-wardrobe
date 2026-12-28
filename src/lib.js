// 通用：本地存储、图片压缩取色、SVG 导出 PNG
import { DEFAULT_AVATAR, SEED_GARMENTS } from './data'
import { hexToRgb, hexToHsl, rgbToHex } from './color'

export const uid = (p = 'g') => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const KEY = 'e-wardrobe-state-v1'

export const freshState = () => ({
  garments: SEED_GARMENTS.map((g) => ({ ...g })),
  avatar: { ...DEFAULT_AVATAR },
  outfits: [],
})

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return freshState()
    const s = JSON.parse(raw)
    return {
      garments: Array.isArray(s.garments) && s.garments.length ? s.garments : SEED_GARMENTS.map((g) => ({ ...g })),
      avatar: { ...DEFAULT_AVATAR, ...(s.avatar || {}) },
      outfits: Array.isArray(s.outfits) ? s.outfits : [],
    }
  } catch {
    return freshState()
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

export function clearState() {
  try {
    localStorage.removeItem(KEY)
  } catch {}
}

// ===== 图片 =====
export function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = (e) => {
      URL.revokeObjectURL(url)
      reject(e)
    }
    img.src = url
  })
}

export function dominantColorFromImg(img) {
  const c = document.createElement('canvas')
  const S = 48
  c.width = S
  c.height = S
  const ctx = c.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(img, 0, 0, S, S)
  const { data } = ctx.getImageData(0, 0, S, S)
  const buckets = new Map()
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3]
    if (a < 128) continue
    const { s, l } = hexToHsl(rgbToHex(r, g, b))
    if (l > 0.94 && s < 0.12) continue // 排除白底
    if (l < 0.05) continue // 排除纯黑边框
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5)
    const w = 1 + s * 2.2
    const cur = buckets.get(key) || { r: 0, g: 0, b: 0, w: 0 }
    cur.r += r * w
    cur.g += g * w
    cur.b += b * w
    cur.w += w
    buckets.set(key, cur)
  }
  let best = null
  for (const v of buckets.values()) if (!best || v.w > best.w) best = v
  if (!best) return null
  return rgbToHex(best.r / best.w, best.g / best.w, best.b / best.w)
}

// 把上传图片压缩成 dataURL，并顺手取主色
export async function processImageFile(file, max = 560, quality = 0.72) {
  const img = await loadImage(file)
  const scale = Math.min(1, max / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(img, 0, 0, w, h)
  const dataUrl = canvas.toDataURL('image/jpeg', quality)
  const color = dominantColorFromImg(img)
  return { dataUrl, color, colorName: color ? colorNameOf(color) : '未识别' }
}

const COLOR_TABLE = [
  ['黑色', '#1c1c22'], ['白色', '#f5f5f2'], ['灰色', '#9a9aa2'], ['米色', '#e6d5b8'], ['驼色', '#bb8c5c'],
  ['棕色', '#7a4a2c'], ['酒红', '#7b1e3a'], ['红色', '#d13b3b'], ['粉色', '#f2b3c0'], ['紫色', '#7e4fa8'],
  ['藏蓝', '#2f3b5c'], ['牛仔蓝', '#41608a'], ['蓝色', '#3b82f6'], ['浅蓝', '#b7d3e6'], ['绿色', '#4c9a5a'],
  ['黄色', '#e8c84a'], ['金色', '#c9a227'], ['橙色', '#f08a3c'],
]
export function colorNameOf(hex) {
  const t = hexToRgb(hex)
  let best = '彩色', bd = Infinity
  for (const [name, c] of COLOR_TABLE) {
    const p = hexToRgb(c)
    const d = (t.r - p.r) ** 2 + (t.g - p.g) ** 2 + (t.b - p.b) ** 2
    if (d < bd) {
      bd = d
      best = name
    }
  }
  return best
}

// ===== 导出 PNG =====
export function exportSvgToPng(svgEl, filename = '电子衣橱-搭配效果图.png') {
  if (!svgEl) return
  const clone = svgEl.cloneNode(true)
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  const vb = (svgEl.getAttribute('viewBox') || '0 0 360 640').split(/\s+/).map(Number)
  const w = vb[2] || 360
  const h = vb[3] || 640
  const xml = new XMLSerializer().serializeToString(clone)
  const svgUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
  const img = new Image()
  img.onload = () => {
    const scale = 2
    const canvas = document.createElement('canvas')
    canvas.width = w * scale
    canvas.height = h * scale
    const ctx = canvas.getContext('2d')
    ctx.scale(scale, scale)
    ctx.drawImage(img, 0, 0, w, h)
    canvas.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = filename
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 3000)
    }, 'image/png')
  }
  img.onerror = () => alert('导出失败：当前浏览器不支持 SVG 转图片')
  img.src = svgUrl
}
