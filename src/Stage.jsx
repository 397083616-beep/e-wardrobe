// 场景效果图：场景背景 + 虚拟人物 + 文案（整张 SVG 可导出 PNG）
// onPick：传入时会在人物服饰上叠加可点击热区（用来直接换装）
import { forwardRef, useId } from 'react'
import SceneBackdrop from './SceneBackdrop'
import { FigureContent } from './Figure'
import { getScene } from './recommend'

// 热区坐标（舞台坐标系 360×640）：figure 嵌套在 x=30,y=4，所以 = 人物坐标 + (30,4)
const HOTSPOTS = [
  { slot: 'hat', label: '帽子', x: 146, y: 18, w: 72, h: 62 },
  { slot: 'accessory', label: '配饰', x: 154, y: 126, w: 52, h: 42 },
  { slot: 'outer', label: '外套', x: 118, y: 124, w: 38, h: 226 },
  { slot: 'outer', label: '外套', x: 204, y: 124, w: 38, h: 226 },
  { slot: 'top', label: '上衣', x: 160, y: 168, w: 46, h: 136 },
  { slot: 'bottom', label: '下装', x: 124, y: 302, w: 112, h: 242 },
  { slot: 'bag', label: '包袋', x: 212, y: 316, w: 70, h: 62 },
  { slot: 'shoes', label: '鞋履', x: 124, y: 544, w: 112, h: 48 },
]

const Stage = forwardRef(function Stage(
  { sceneKey, avatar, items, caption, showCaption = true, className = '', showFloor = true, onPick, hot },
  ref,
) {
  const uid = 'st' + useId().replace(/:/g, '')
  const scene = getScene(sceneKey)
  const it = items || {}
  const has = (slot) => (slot === 'bottom' ? it.pants || it.skirt : it[slot])
  return (
    <svg
      ref={ref}
      viewBox="0 0 360 640"
      className={`stage ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id={`${uid}-scrim`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.62" />
        </linearGradient>
      </defs>
      {showFloor && <SceneBackdrop scene={scene.key} uid={uid} />}
      {!showFloor && <rect width="360" height="640" fill="#f2f2f2" />}
      <svg x="30" y="4" width="300" height="620" viewBox="0 0 300 620" overflow="visible">
        <FigureContent avatar={avatar} items={it} uid={uid} />
      </svg>
      {showFloor && <rect x="0" y="500" width="360" height="140" fill={`url(#${uid}-scrim)`} pointerEvents="none" />}
      {onPick &&
        HOTSPOTS.filter((h) => has(h.slot)).map((h, i) => (
          <rect
            key={i}
            x={h.x}
            y={h.y}
            width={h.w}
            height={h.h}
            rx="18"
            role="button"
            aria-label={`更换${h.label}`}
            tabIndex={0}
            fill={hot === h.slot ? 'rgba(107,122,58,0.14)' : 'transparent'}
            stroke={hot === h.slot ? '#6b7a3a' : 'transparent'}
            strokeWidth="2"
            strokeDasharray="7 6"
            style={{ cursor: 'pointer' }}
            onClick={(e) => {
              e.stopPropagation()
              onPick(h.slot)
            }}
          />
        ))}
      {showCaption && showFloor && (
        <g fontFamily="-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif" pointerEvents="none">
          <text x="20" y="598" fill="#ffffff" fontSize="22" fontWeight="700">
            {scene.name}
          </text>
          <text x="20" y="621" fill="#ffffff" opacity="0.82" fontSize="12">
            {caption || scene.desc}
          </text>
        </g>
      )}
    </svg>
  )
})

export default Stage
