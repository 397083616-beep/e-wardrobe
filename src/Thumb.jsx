// 服装平铺缩略图：有实拍图用实拍图，否则用矢量平铺图（带颜色/花纹）
import { useId } from 'react'
import { paintDefs, fillOf, garmentPath } from './garmentPaint'
import { shade } from './color'

export default function Thumb({ item, className = '', style }) {
  const uid = 'th' + useId().replace(/:/g, '')
  if (!item) return null
  if (item.photo) return <img src={item.photo} alt={item.name} className={`thumb-img ${className}`} style={style} />

  const fill = fillOf(item, uid)
  const p = garmentPath(item)
  const c = item.category
  const s = item.subtype
  const line = shade(item.color, -0.28)

  const before = []
  if (c === 'hat' && s === 'wide') before.push(<ellipse key="b" cx="50" cy="56" rx="42" ry="11" fill={fill} stroke={line} strokeWidth="1" />)
  if (c === 'bag' && s === 'crossbody')
    before.push(<path key="b" d="M33 46 Q50 2 67 46" fill="none" stroke={shade(item.color, -0.15)} strokeWidth="4.5" strokeLinecap="round" />)
  if (c === 'bag' && s === 'tote')
    before.push(<path key="b" d="M37 40 Q37 14 50 14 Q63 14 63 40" fill="none" stroke={shade(item.color, -0.15)} strokeWidth="4.5" />)
  if (c === 'shoes' && s === 'sneakers') before.push(<rect key="b" x="20" y="82" width="64" height="8" rx="3" fill={shade(item.color, 0.55)} />)
  if (c === 'shoes' && s === 'heels') before.push(<path key="b" d="M70 76 L77 76 L77 92 L71 92 Z" fill={shade(item.color, -0.15)} />)

  const after = []
  if (c === 'top' && s === 'shirt')
    after.push(<path key="a" d="M41 17 L50 30 L59 17 L54 14 L50 21 L46 14 Z" fill={shade(item.color, 0.3)} />)
  if (c === 'top' && s === 'hoodie')
    after.push(<path key="a" d="M40 20 Q50 6 60 20 Q55 28 50 28 Q45 28 40 20 Z" fill={shade(item.color, -0.15)} />)
  if (c === 'top' && s === 'shirt')
    after.push(<path key="a2" d="M50 30 L50 84" stroke={shade(item.color, -0.2)} strokeWidth="1.5" opacity="0.5" />)
  if (c === 'onepiece') after.push(<path key="a" d="M43 39 Q50 43 57 39" fill="none" stroke={shade(item.color, -0.22)} strokeWidth="2" />)
  if (c === 'pants') after.push(<path key="a" d="M50 42 L50 86" stroke={shade(item.color, 0.25)} strokeWidth="1.2" opacity="0.45" />)
  if (c === 'skirt') after.push(<path key="a" d="M50 26 L50 88" stroke={shade(item.color, -0.2)} strokeWidth="1.4" opacity="0.3" />)
  if (c === 'shoes' && s === 'sneakers')
    after.push(<path key="a" d="M34 52 L40 60 M42 50 L48 58" stroke={shade(item.color, -0.2)} strokeWidth="2" opacity="0.6" />)

  return (
    <svg viewBox="0 0 100 100" className={`thumb-svg ${className}`} style={style}>
      <defs>{paintDefs([item], uid)}</defs>
      {before}
      {c === 'accessory' && s === 'necklace' ? (
        <>
          <path d={p} fill="none" stroke={item.color} strokeWidth="5" strokeLinecap="round" />
          <circle cx="50" cy="54" r="5.5" fill={shade(item.color, 0.15)} />
        </>
      ) : c === 'accessory' && s === 'glasses' ? (
        <>
          <rect x="20" y="38" width="24" height="20" rx="7" fill={item.color} opacity="0.88" />
          <rect x="56" y="38" width="24" height="20" rx="7" fill={item.color} opacity="0.88" />
          <path d="M44 48 H56" stroke={item.color} strokeWidth="3.5" />
          <path d="M20 44 L12 42 M80 44 L88 42" stroke={item.color} strokeWidth="2.5" />
        </>
      ) : (
        <path d={p} fill={fill} stroke={line} strokeWidth="1" strokeLinejoin="round" />
      )}
      {after}
    </svg>
  )
}
