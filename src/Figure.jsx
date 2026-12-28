// 虚拟人物 + 试穿（SVG 模拟 3D 渲染：主光左上、环境遮蔽、高光与柔影）
// 坐标体系：viewBox 0 0 300 620，正面站姿，服装按体型参数贴合
import { useId } from 'react'
import { paintDefs, fillOf } from './garmentPaint'
import { shade } from './color'
import { DEFAULT_AVATAR } from './data'

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1)

export function geo(a) {
  const sh = clamp((Number(a.shoulder) || 38) * 1.05, 34, 56)
  const wh = clamp(((Number(a.waist) || 68) / Math.PI) * 1.18, 20, 48)
  const hh = clamp(((Number(a.hip) || 92) / Math.PI) * 1.18, 28, 60)
  const legC = hh * 0.5
  const legW = clamp(hh * 0.42, 11, 20)
  const bmi = (Number(a.weight) || 52) / Math.pow((Number(a.height) || 165) / 100, 2)
  const armW = clamp(13 + (bmi - 21) * 1.3, 11, 20)
  const sy = clamp(0.9 + ((Number(a.height) || 165) - 165) * 0.006, 0.86, 1.06)
  return { sh, wh, hh, legC, legW, armW, sy, bmi }
}

const armL = (g) => `M ${150 - g.sh + 6} 146 L ${150 - g.sh - 6} 246 L ${150 - g.sh - 2} 336`
const armR = (g) => `M ${150 + g.sh - 6} 146 L ${150 + g.sh + 6} 246 L ${150 + g.sh + 2} 336`
const armLen = (g) => dist(150 - g.sh + 6, 146, 150 - g.sh - 6, 246) + dist(150 - g.sh - 6, 246, 150 - g.sh - 2, 336)

// 袖子：底色 + 受光面高光
function Sleeve({ g, ratio, width, item, side }) {
  const d = side < 0 ? armL(g) : armR(g)
  const len = armLen(g)
  const dash = `${len * ratio} ${len * 3}`
  return (
    <g>
      <path d={d} fill="none" stroke={shade(item.color, -0.16)} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} />
      <path
        d={d}
        fill="none"
        stroke={shade(item.color, 0.28)}
        strokeOpacity="0.5"
        strokeWidth={width * 0.34}
        strokeLinecap="round"
        strokeDasharray={dash}
        transform="translate(-2.4 0)"
      />
    </g>
  )
}

function Body({ g, uid, skin }) {
  const { sh, wh, hh, legC, legW, armW } = g
  const skinFill = `url(#${uid}-skin)`
  const limbFill = `url(#${uid}-limb)`
  const torso = `M ${150 - sh} 142 Q ${150 - sh} 124 ${150 - sh + 12} 122 L ${150 - 8} 124 L ${150 - 8} 134 L ${150 + 8} 134 L ${150 + 8} 124 L ${150 + sh - 12} 122 Q ${150 + sh} 124 ${150 + sh} 142 L ${150 + wh} 268 L ${150 + hh} 322 L ${150 - hh} 322 L ${150 - wh} 268 Z`
  return (
    <g>
      {/* 腿 */}
      <path d={`M ${150 - hh + 2} 316 L ${150 - 3} 316 L ${150 - legC + legW * 0.72} 546 L ${150 - legC - legW * 0.78} 546 Z`} fill={skinFill} />
      <path d={`M ${150 + hh - 2} 316 L ${150 + 3} 316 L ${150 + legC - legW * 0.72} 546 L ${150 + legC + legW * 0.78} 546 Z`} fill={skinFill} />
      {/* 腿内侧柔和阴影 */}
      <path d={`M ${150 - 5} 330 L ${150 - legC + legW * 0.5} 540`} stroke="#000" strokeOpacity="0.1" strokeWidth="5" fill="none" />
      <path d={`M ${150 + 5} 330 L ${150 + legC - legW * 0.5} 540`} stroke="#000" strokeOpacity="0.14" strokeWidth="5" fill="none" />
      {/* 脚 */}
      <ellipse cx={150 - legC} cy="550" rx={legW * 0.85} ry="6" fill={shade(skin, -0.12)} />
      <ellipse cx={150 + legC} cy="550" rx={legW * 0.85} ry="6" fill={shade(skin, -0.18)} />
      {/* 手臂（圆柱受光） */}
      <path d={armL(g)} fill="none" stroke={limbFill} strokeWidth={armW} strokeLinecap="round" />
      <path d={armR(g)} fill="none" stroke={limbFill} strokeWidth={armW} strokeLinecap="round" />
      <path d={armL(g)} fill="none" stroke={shade(skin, 0.34)} strokeOpacity="0.5" strokeWidth={armW * 0.28} strokeLinecap="round" transform="translate(-2.2 0)" />
      <path d={armR(g)} fill="none" stroke={shade(skin, 0.34)} strokeOpacity="0.5" strokeWidth={armW * 0.28} strokeLinecap="round" transform="translate(-2.2 0)" />
      {/* 手 */}
      <circle cx={150 - sh - 2} cy="340" r={armW * 0.56} fill={skinFill} />
      <circle cx={150 + sh + 2} cy="340" r={armW * 0.56} fill={shade(skin, -0.1)} />
      {/* 颈 + 躯干 */}
      <rect x="141" y="104" width="18" height="30" rx="6" fill={limbFill} />
      <path d={torso} fill={skinFill} />
      <ellipse cx={150} cy="164" rx={sh * 0.5} ry="26" fill="#fff" opacity="0.1" />
      <ellipse cx="150" cy="136" rx="14" ry="8" fill="#000" opacity="0.12" />
    </g>
  )
}

function hairBackPath(style) {
  if (style === 'bob') return 'M 116 86 Q 112 26 150 26 Q 188 26 184 86 L 184 126 Q 172 142 150 140 Q 128 142 116 126 Z'
  if (style === 'short') return 'M 120 80 Q 116 30 150 28 Q 184 30 180 80 Q 176 58 150 56 Q 124 58 120 80 Z'
  if (style === 'bun') return 'M 120 80 Q 116 30 150 28 Q 184 30 180 80 Q 176 58 150 56 Q 124 58 120 80 Z'
  if (style === 'ponytail') return 'M 120 80 Q 116 30 150 28 Q 184 30 180 80 Q 176 58 150 56 Q 124 58 120 80 Z'
  // long
  return 'M 116 86 Q 112 26 150 26 Q 188 26 184 86 L 190 168 Q 184 186 170 190 L 172 122 Q 162 100 150 100 Q 138 100 128 122 L 130 190 Q 116 186 110 168 Z'
}

export function FigureContent({ avatar, items = {}, uid }) {
  const a = { ...DEFAULT_AVATAR, ...(avatar || {}) }
  const g = geo(a)
  const skin = a.skinTone || '#f1c9a8'
  const hair = a.hairColor || '#2b1d16'
  const style = a.hairStyle || 'long'
  const it = items || {}
  const worn = [it.onepiece, it.top, it.pants, it.skirt, it.outer, it.shoes, it.hat, it.bag, it.accessory].filter(Boolean)
  const hasDress = !!it.onepiece

  return (
    <>
      <defs>
        {paintDefs(worn, uid)}
        {/* 皮肤：受光 → 背光 */}
        <linearGradient id={`${uid}-skin`} x1="0.15" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor={shade(skin, 0.24)} />
          <stop offset="0.45" stopColor={skin} />
          <stop offset="0.82" stopColor={shade(skin, -0.14)} />
          <stop offset="1" stopColor={shade(skin, -0.28)} />
        </linearGradient>
        {/* 四肢：圆柱横截面明暗 */}
        <linearGradient id={`${uid}-limb`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={shade(skin, 0.18)} />
          <stop offset="0.42" stopColor={skin} />
          <stop offset="1" stopColor={shade(skin, -0.26)} />
        </linearGradient>
        {/* 头部：球面受光 */}
        <radialGradient id={`${uid}-head`} cx="0.38" cy="0.32" r="0.82">
          <stop offset="0" stopColor={shade(skin, 0.3)} />
          <stop offset="0.5" stopColor={skin} />
          <stop offset="1" stopColor={shade(skin, -0.26)} />
        </radialGradient>
        {/* 头发：顶光 */}
        <linearGradient id={`${uid}-hair`} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor={shade(hair, 0.42)} />
          <stop offset="0.38" stopColor={shade(hair, 0.12)} />
          <stop offset="1" stopColor={shade(hair, -0.22)} />
        </linearGradient>
        {/* 服装统一高光 / 反射 */}
        <linearGradient id={`${uid}-sheen`} x1="0.08" y1="0" x2="0.92" y2="0.95">
          <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
          <stop offset="0.32" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="0.68" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.16" />
        </linearGradient>
        {/* 环境遮蔽 */}
        <radialGradient id={`${uid}-ao`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        {/* 地面投影 */}
        <radialGradient id={`${uid}-floor`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.42" />
          <stop offset="0.6" stopColor="#000" stopOpacity="0.16" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 地面阴影 */}
      <ellipse cx="150" cy="574" rx={Math.max(58, g.hh + 32)} ry="15" fill={`url(#${uid}-floor)`} />
      <ellipse cx="150" cy="572" rx={Math.max(30, g.hh * 0.8)} ry="6" fill="#000" opacity="0.18" />

      <g transform={`translate(150 566) scale(1 ${g.sy}) translate(-150 -566)`}>
        <Body g={g} uid={uid} skin={skin} />

        {/* 头发（后层） */}
        <path d={hairBackPath(style)} fill={`url(#${uid}-hair)`} />
        {style === 'ponytail' && <path d="M 176 70 Q 210 86 206 132 Q 198 158 184 148 Q 196 116 168 96 Z" fill={shade(hair, -0.14)} />}
        {style === 'bun' && <ellipse cx="150" cy="20" rx="17" ry="13" fill={`url(#${uid}-hair)`} />}

        {/* 头 + 五官 */}
        <ellipse cx="121" cy="82" rx="6" ry="8" fill={shade(skin, -0.18)} />
        <ellipse cx="179" cy="82" rx="6" ry="8" fill={shade(skin, -0.24)} />
        <ellipse cx="150" cy="78" rx="29" ry="36" fill={`url(#${uid}-head)`} />
        <ellipse cx="138" cy="63" rx="11" ry="6" fill="#fff" opacity="0.16" transform="rotate(-22 138 63)" />
        <ellipse cx="131" cy="92" rx="8" ry="4.5" fill="#d98b95" opacity="0.3" />
        <ellipse cx="169" cy="92" rx="8" ry="4.5" fill="#d98b95" opacity="0.3" />
        <ellipse cx="139" cy="80" rx="3.2" ry="4.2" fill="#2b1a1a" />
        <ellipse cx="161" cy="80" rx="3.2" ry="4.2" fill="#2b1a1a" />
        <circle cx="140" cy="78.6" r="1.1" fill="#fff" opacity="0.9" />
        <circle cx="162" cy="78.6" r="1.1" fill="#fff" opacity="0.9" />
        <path d="M 132 69 Q 139 65 146 69" fill="none" stroke={hair} strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
        <path d="M 154 69 Q 161 65 168 69" fill="none" stroke={hair} strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
        <path d="M 150 85 Q 153 89 149 90" fill="none" stroke={shade(skin, -0.3)} strokeWidth="1.6" strokeLinecap="round" />
        <path d="M 143 98 Q 150 105 157 98 Q 150 102 143 98 Z" fill="#b95a66" />

        {/* 头发（前层刘海） */}
        {style !== 'short' && <path d="M 122 72 Q 122 30 150 28 Q 178 30 178 72 Q 168 50 146 52 Q 132 54 122 72 Z" fill={`url(#${uid}-hair)`} />}
        {style !== 'short' && <path d="M 128 46 Q 146 30 172 38" fill="none" stroke={shade(hair, 0.55)} strokeOpacity="0.32" strokeWidth="4" strokeLinecap="round" />}

        {/* ---- 服装层（从内到外） ---- */}
        {!hasDress && it.skirt && <Skirt item={it.skirt} g={g} uid={uid} />}
        {!hasDress && it.pants && <Pants item={it.pants} g={g} uid={uid} />}
        {hasDress && <Onepiece item={it.onepiece} g={g} uid={uid} />}
        {!hasDress && it.top && <Top item={it.top} g={g} uid={uid} />}
        {it.outer && <Outer item={it.outer} g={g} uid={uid} />}
        {it.shoes && <Shoes item={it.shoes} g={g} uid={uid} />}
        {it.bag && <Bag item={it.bag} g={g} uid={uid} />}
        {it.hat && <Hat item={it.hat} g={g} uid={uid} />}
        {it.accessory && <Accessory item={it.accessory} g={g} uid={uid} />}
      </g>
    </>
  )
}

export default function Figure({ avatar, items, className, uid: uidProp, wrapStyle }) {
  const auto = useId().replace(/:/g, '')
  const uid = uidProp || `fig${auto}`
  return (
    <svg viewBox="0 0 300 620" className={className} style={wrapStyle} xmlns="http://www.w3.org/2000/svg">
      <FigureContent avatar={avatar} items={items} uid={uid} />
    </svg>
  )
}

/* ============ 各服装绘图 ============ */

function Top({ item, g, uid }) {
  const { sh, wh } = g
  const fill = fillOf(item, uid)
  const body = `M ${150 - sh - 3} 144 Q ${150 - sh - 2} 122 ${150 - sh + 13} 123 L ${150 - 10} 126 L ${150 - 10} 138 L ${150 + 10} 138 L ${150 + 10} 126 L ${150 + sh - 13} 123 Q ${150 + sh + 2} 122 ${150 + sh + 3} 144 L ${150 + wh + 8} 302 Q 150 314 ${150 - wh - 8} 302 Z`
  const ratio = item.subtype === 'tee' ? 0.4 : 0.94
  return (
    <g>
      <Sleeve g={g} ratio={ratio} width={g.armW + 4} item={item} side={-1} />
      <Sleeve g={g} ratio={ratio} width={g.armW + 4} item={item} side={1} />
      <path d={body} fill={fill} />
      <path d={body} fill={`url(#${uid}-sheen)`} opacity="0.8" />
      {/* 领口环境遮蔽 + 衣摆投影 */}
      <ellipse cx="150" cy="137" rx={Math.min(20, sh * 0.42)} ry="7" fill="#000" opacity="0.12" />
      <ellipse cx="150" cy="309" rx={wh + 8} ry="6" fill="#000" opacity="0.1" />
      {/* 面料褶皱（受光面/背光面） */}
      <path d={`M ${150 - wh * 0.7} 196 Q ${150 - wh * 0.55} 246 ${150 - wh * 0.78} 292`} fill="none" stroke="#000" strokeOpacity="0.07" strokeWidth="5" strokeLinecap="round" />
      <path d={`M ${150 + wh * 0.62} 200 Q ${150 + wh * 0.75} 248 ${150 + wh * 0.55} 294`} fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth="5" strokeLinecap="round" />
      <path d={`M ${150 - wh * 0.3} 206 Q ${150 - wh * 0.2} 250 ${150 - wh * 0.32} 290`} fill="none" stroke="#fff" strokeOpacity="0.14" strokeWidth="4" strokeLinecap="round" />
      {item.subtype === 'shirt' && (
        <>
          <path d={`M ${150 - 13} 125 L 150 145 L ${150 + 13} 125 L ${150 + 6} 122 L 150 131 L ${150 - 6} 122 Z`} fill={shade(item.color, 0.3)} opacity="0.95" />
          <path d="M 150 145 L 150 302" stroke={shade(item.color, -0.2)} strokeWidth="1.6" opacity="0.45" />
          <circle cx="150" cy="176" r="2.2" fill={shade(item.color, -0.25)} opacity="0.55" />
          <circle cx="150" cy="212" r="2.2" fill={shade(item.color, -0.25)} opacity="0.55" />
          <circle cx="150" cy="248" r="2.2" fill={shade(item.color, -0.25)} opacity="0.55" />
        </>
      )}
      {item.subtype === 'hoodie' && (
        <>
          <path d="M 128 126 Q 150 154 172 126" fill="none" stroke={shade(item.color, -0.24)} strokeWidth="4" opacity="0.55" />
          <rect x={150 - wh * 0.6} y="258" width={wh * 1.2} height="26" rx="6" fill={shade(item.color, -0.14)} opacity="0.5" />
        </>
      )}
      {item.subtype === 'knit' && <path d={`M ${150 - wh - 6} 296 Q 150 306 ${150 + wh + 6} 296`} fill="none" stroke={shade(item.color, -0.22)} strokeWidth="3" opacity="0.5" />}
      {item.pattern && item.pattern !== 'solid' && <path d={body} fill="none" stroke={shade(item.color, -0.32)} strokeWidth="1" opacity="0.3" />}
    </g>
  )
}

function Pants({ item, g, uid }) {
  const { hh, legC, legW } = g
  const fill = fillOf(item, uid)
  const hem = item.subtype === 'shorts' ? 438 : 548
  const o = legC + legW + 4
  const i = Math.max(7, legC - legW - 4)
  const d = `M ${150 - hh - 5} 294 L ${150 + hh + 5} 294 L ${150 + o} ${hem} L ${150 + i} ${hem} L 150 364 L ${150 - i} ${hem} L ${150 - o} ${hem} Z`
  return (
    <g>
      <path d={d} fill={fill} />
      <path d={d} fill={`url(#${uid}-sheen)`} opacity="0.7" />
      {/* 裤腰 */}
      <rect x={150 - hh - 5} y="292" width={2 * hh + 10} height="13" rx="3" fill={shade(item.color, -0.22)} opacity="0.75" />
      <path d={`M ${150 - hh - 4} 300 L ${150 + hh + 4} 300`} stroke="#fff" strokeOpacity="0.16" strokeWidth="2" />
      {/* 裤线高光 + 内侧阴影 */}
      <path d={`M ${150 - legC - 2} 372 L ${150 - legC - 1} ${hem - 8}`} stroke="#fff" strokeOpacity="0.18" strokeWidth="3" strokeLinecap="round" />
      <path d={`M ${150 + legC - 3} 372 L ${150 + legC - 2} ${hem - 8}`} stroke="#000" strokeOpacity="0.14" strokeWidth="4" strokeLinecap="round" />
      <path d={`M 150 370 L 150 ${hem - 4}`} stroke="#000" strokeOpacity="0.12" strokeWidth="3" />
      {/* 裤脚投影 */}
      <ellipse cx="150" cy={hem + 3} rx={o + 2} ry="5" fill="#000" opacity="0.14" />
      {item.subtype === 'jeans' && <path d={`M 150 368 L 150 ${hem - 6}`} stroke={shade(item.color, 0.4)} strokeWidth="1.6" opacity="0.5" strokeDasharray="4 4" />}
      {item.subtype === 'trousers' && <path d={`M ${150 - 14} 294 L ${150 - 16} 360 M ${150 + 14} 294 L ${150 + 16} 360`} stroke="#000" strokeOpacity="0.12" strokeWidth="3" />}
      {item.pattern && item.pattern !== 'solid' && <path d={d} fill="none" stroke={shade(item.color, -0.32)} strokeWidth="1" opacity="0.28" />}
    </g>
  )
}

function Skirt({ item, g, uid }) {
  const { hh, wh } = g
  const fill = fillOf(item, uid)
  const hem = item.subtype === 'long' ? 534 : 468
  const flare = item.subtype === 'pencil' ? hh + 8 : item.subtype === 'long' ? hh + 42 : hh + 34
  const d = `M ${150 - wh - 2} 292 L ${150 + wh + 2} 292 Q ${150 + flare} ${hem - 70} ${150 + flare} ${hem} Q 150 ${hem + 16} ${150 - flare} ${hem} Q ${150 - flare} ${hem - 70} ${150 - wh - 2} 292 Z`
  return (
    <g>
      <path d={d} fill={fill} />
      <path d={d} fill={`url(#${uid}-sheen)`} opacity="0.75" />
      <rect x={150 - wh - 5} y="290" width={2 * wh + 10} height="13" rx="3" fill={shade(item.color, -0.22)} opacity="0.7" />
      {/* 褶裥：腰部收敛 → 下摆散开 */}
      {item.subtype !== 'pencil' && (
        <>
          <path d={`M ${150 - wh * 0.5} 304 Q ${150 - flare * 0.45} ${hem - 90} ${150 - flare * 0.55} ${hem + 2}`} fill="none" stroke="#000" strokeOpacity="0.09" strokeWidth="6" strokeLinecap="round" />
          <path d={`M ${150 + wh * 0.5} 304 Q ${150 + flare * 0.45} ${hem - 90} ${150 + flare * 0.55} ${hem + 2}`} fill="none" stroke="#000" strokeOpacity="0.14" strokeWidth="6" strokeLinecap="round" />
          <path d={`M ${150 - wh * 0.1} 306 Q ${150 - flare * 0.12} ${hem - 90} ${150 - flare * 0.15} ${hem}`} fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {item.subtype === 'pencil' && (
        <path d={`M 150 308 L 150 ${hem + 4}`} stroke="#000" strokeOpacity="0.12" strokeWidth="4" />
      )}
      <ellipse cx="150" cy={hem + 8} rx={flare} ry="6" fill="#000" opacity="0.1" />
      {item.pattern && item.pattern !== 'solid' && <path d={d} fill="none" stroke={shade(item.color, -0.32)} strokeWidth="1" opacity="0.28" />}
    </g>
  )
}

function Onepiece({ item, g, uid }) {
  const { sh, wh, hh } = g
  const fill = fillOf(item, uid)
  const gown = item.subtype === 'gown'
  const hem = gown ? 538 : 470
  const flare = gown ? hh + 46 : hh + 24
  const d = `M ${150 - sh - 2} 142 Q ${150 - sh} 122 ${150 - sh + 13} 123 L ${150 - 10} 128 L ${150 + 10} 128 L ${150 + sh - 13} 123 Q ${150 + sh} 122 ${150 + sh + 2} 142 L ${150 + wh + 4} 264 Q ${150 + flare} ${hem - 80} ${150 + flare} ${hem} Q 150 ${hem + 16} ${150 - flare} ${hem} Q ${150 - flare} ${hem - 80} ${150 - wh - 4} 264 Z`
  const ratio = gown ? 0.14 : 0.45
  return (
    <g>
      <Sleeve g={g} ratio={ratio} width={g.armW + 4} item={item} side={-1} />
      <Sleeve g={g} ratio={ratio} width={g.armW + 4} item={item} side={1} />
      <path d={d} fill={fill} />
      <path d={d} fill={`url(#${uid}-sheen)`} opacity="0.78" />
      <ellipse cx="150" cy="131" rx={Math.min(20, sh * 0.4)} ry="7" fill="#000" opacity="0.12" />
      {/* 收腰 */}
      <path d={`M ${150 - wh - 3} 262 Q 150 276 ${150 + wh + 3} 262`} fill="none" stroke={shade(item.color, -0.26)} strokeWidth="5" opacity="0.55" />
      <path d={`M ${150 - wh * 0.5} 272 Q ${150 - flare * 0.42} ${hem - 80} ${150 - flare * 0.5} ${hem}`} fill="none" stroke="#000" strokeOpacity="0.09" strokeWidth="6" strokeLinecap="round" />
      <path d={`M ${150 + wh * 0.5} 272 Q ${150 + flare * 0.42} ${hem - 80} ${150 + flare * 0.52} ${hem}`} fill="none" stroke="#000" strokeOpacity="0.13" strokeWidth="6" strokeLinecap="round" />
      <path d={`M ${150 - wh * 0.15} 274 Q ${150 - flare * 0.1} ${hem - 80} ${150 - flare * 0.12} ${hem}`} fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="4" strokeLinecap="round" />
      {gown && <path d={`M ${150 - 2} 300 L ${150 - 6} ${hem + 6}`} stroke="#000" strokeOpacity="0.14" strokeWidth="4" />}
      <ellipse cx="150" cy={hem + 8} rx={flare} ry="7" fill="#000" opacity="0.12" />
      {item.pattern && item.pattern !== 'solid' && <path d={d} fill="none" stroke={shade(item.color, -0.32)} strokeWidth="1" opacity="0.28" />}
    </g>
  )
}

function Outer({ item, g, uid }) {
  const { sh, wh } = g
  const fill = fillOf(item, uid)
  const long = item.subtype === 'trench' || item.subtype === 'coat'
  const hem = long ? 442 : item.subtype === 'cardigan' ? 332 : 342
  const panel = (s) =>
    `M ${150 + s * (sh + 4)} 144 Q ${150 + s * (sh - 4)} 120 ${150 + s * (sh - 12)} 121 L ${150 + s * 16} 126 L ${150 + s * 8} 208 L ${150 + s * 11} ${hem} L ${150 + s * (wh + 14)} ${hem} L ${150 + s * (wh + 9)} 280 L ${150 + s * (sh + 7)} 190 Z`
  return (
    <g>
      <Sleeve g={g} ratio={0.95} width={g.armW + 8} item={item} side={-1} />
      <Sleeve g={g} ratio={0.95} width={g.armW + 8} item={item} side={1} />
      <path d={panel(-1)} fill={fill} />
      <path d={panel(1)} fill={fill} />
      {/* 门襟内侧投影（压在上衣上） */}
      <path d={`M ${150 - 12} 206 L ${150 - 12} ${hem - 4}`} stroke="#000" strokeOpacity="0.12" strokeWidth="9" />
      <path d={`M ${150 + 12} 206 L ${150 + 12} ${hem - 4}`} stroke="#000" strokeOpacity="0.16" strokeWidth="9" />
      <path d={panel(-1)} fill={`url(#${uid}-sheen)`} opacity="0.8" />
      <path d={panel(1)} fill={`url(#${uid}-sheen)`} opacity="0.8" />
      {item.subtype !== 'cardigan' && (
        <>
          <path d={`M ${150 - 16} 126 L ${150 - 8} 208 L ${150 - 22} 162 Z`} fill={shade(item.color, 0.28)} opacity="0.55" />
          <path d={`M ${150 + 16} 126 L ${150 + 8} 208 L ${150 + 22} 162 Z`} fill={shade(item.color, 0.2)} opacity="0.5" />
        </>
      )}
      {long && <rect x={150 - wh - 12} y="268" width={2 * wh + 24} height="11" rx="3" fill={shade(item.color, -0.3)} opacity="0.65" />}
      {long && <ellipse cx="150" cy={hem + 6} rx={wh + 20} ry="6" fill="#000" opacity="0.12" />}
      {item.pattern && item.pattern !== 'solid' && (
        <>
          <path d={panel(-1)} fill="none" stroke={shade(item.color, -0.32)} strokeWidth="1" opacity="0.28" />
          <path d={panel(1)} fill="none" stroke={shade(item.color, -0.32)} strokeWidth="1" opacity="0.28" />
        </>
      )}
    </g>
  )
}

function Shoes({ item, g, uid }) {
  const { legC } = g
  const fill = fillOf(item, uid)
  const one = (s) => {
    const cx = 150 + s * legC
    if (item.subtype === 'heels')
      return (
        <g key={s}>
          <ellipse cx={cx + 2} cy={573} rx="18" ry="4.5" fill="#000" opacity="0.22" />
          <path d={`M ${cx - 11} 546 L ${cx + 6} 546 Q ${cx + 9} 562 ${cx + 17} 566 L ${cx + 15} 573 L ${cx - 12} 573 Z`} fill={fill} />
          <path d={`M ${cx - 8} 548 L ${cx + 4} 548 Q ${cx + 5} 556 ${cx + 12} 562`} stroke="#fff" strokeOpacity="0.3" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d={`M ${cx + 9} 572 L ${cx + 12} 592`} stroke={shade(item.color, -0.1)} strokeWidth="4" strokeLinecap="round" />
        </g>
      )
    if (item.subtype === 'sneakers')
      return (
        <g key={s}>
          <ellipse cx={cx + 2} cy={576} rx="19" ry="4.5" fill="#000" opacity="0.2" />
          <path d={`M ${cx - 12} 548 Q ${cx} 540 ${cx + 8} 548 L ${cx + 17} 558 Q ${cx + 20} 568 ${cx + 12} 570 L ${cx - 12} 570 Z`} fill={fill} />
          <path d={`M ${cx - 9} 548 Q ${cx - 2} 546 ${cx + 4} 552`} stroke="#fff" strokeOpacity="0.35" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          <rect x={cx - 12} y="568" width="31" height="7" rx="3" fill={shade(item.color, 0.55)} opacity="0.9" />
        </g>
      )
    if (item.subtype === 'loafer')
      return (
        <g key={s}>
          <ellipse cx={cx + 2} cy={574} rx="16" ry="4" fill="#000" opacity="0.2" />
          <path d={`M ${cx - 11} 549 Q ${cx - 2} 545 ${cx + 5} 553 L ${cx + 15} 563 Q ${cx + 18} 571 ${cx + 10} 573 L ${cx - 11} 573 Z`} fill={fill} />
          <path d={`M ${cx - 7} 552 Q ${cx} 550 ${cx + 3} 556`} stroke="#fff" strokeOpacity="0.28" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </g>
      )
    return (
      <g key={s}>
        <ellipse cx={cx + 2} cy={575} rx="16" ry="4.5" fill="#000" opacity="0.22" />
        <path d={`M ${cx - 11} 498 L ${cx + 10} 498 L ${cx + 10} 554 L ${cx + 17} 564 Q ${cx + 19} 573 ${cx + 12} 574 L ${cx - 11} 574 Z`} fill={fill} />
        <path d={`M ${cx - 5} 504 L ${cx - 5} 550`} stroke="#fff" strokeOpacity="0.24" strokeWidth="3" strokeLinecap="round" />
        <rect x={cx - 12} y="571" width="30" height="6" rx="3" fill={shade(item.color, -0.32)} opacity="0.75" />
      </g>
    )
  }
  return (
    <g>
      {one(-1)}
      {one(1)}
    </g>
  )
}

function Hat({ item, g, uid }) {
  const fill = fillOf(item, uid)
  if (item.subtype === 'cap')
    return (
      <g>
        <path d="M 120 64 Q 120 28 150 28 Q 180 28 180 64 Z" fill={fill} />
        <path d="M 120 64 Q 120 28 150 28 Q 180 28 180 64 Z" fill={`url(#${uid}-sheen)`} opacity="0.85" />
        <path d="M 118 62 Q 150 72 182 62 L 186 70 Q 150 82 114 70 Z" fill={shade(item.color, -0.2)} />
        <path d="M 118 62 Q 150 72 182 62" fill="none" stroke="#fff" strokeOpacity="0.2" strokeWidth="2" />
        <circle cx="150" cy="27" r="4" fill={shade(item.color, 0.22)} />
      </g>
    )
  if (item.subtype === 'wide')
    return (
      <g>
        <ellipse cx="150" cy="62" rx="58" ry="12" fill={shade(item.color, -0.14)} />
        <ellipse cx="150" cy="60" rx="56" ry="10" fill={fill} />
        <path d="M 126 62 Q 128 26 150 26 Q 172 26 174 62 Z" fill={fill} />
        <path d="M 126 62 Q 128 26 150 26 Q 172 26 174 62 Z" fill={`url(#${uid}-sheen)`} opacity="0.85" />
        <rect x="125" y="52" width="50" height="9" rx="4" fill={shade(item.color, -0.26)} opacity="0.7" />
      </g>
    )
  return (
    <g>
      <path d="M 114 60 Q 112 26 152 24 Q 188 24 186 54 Q 176 68 146 66 Q 126 66 114 60 Z" fill={fill} />
      <path d="M 114 60 Q 112 26 152 24 Q 188 24 186 54 Q 176 68 146 66 Q 126 66 114 60 Z" fill={`url(#${uid}-sheen)`} opacity="0.85" />
      <path d="M 122 50 Q 136 32 160 32" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="4" strokeLinecap="round" />
      <circle cx="156" cy="23" r="4" fill={shade(item.color, -0.22)} />
    </g>
  )
}

function Bag({ item, g, uid }) {
  const { sh, hh } = g
  const fill = fillOf(item, uid)
  if (item.subtype === 'tote') {
    const x = 150 + sh - 2
    const y = 332
    return (
      <g>
        <ellipse cx={x + 22} cy={y + 46} rx="24" ry="5" fill="#000" opacity="0.12" />
        <path d={`M ${x + 10} ${y} Q ${x + 21} ${y - 28} ${x + 32} ${y}`} fill="none" stroke={shade(item.color, -0.22)} strokeWidth="4" />
        <rect x={x} y={y} width="42" height="44" rx="5" fill={fill} />
        <rect x={x} y={y} width="42" height="44" rx="5" fill={`url(#${uid}-sheen)`} opacity="0.8" />
        <path d={`M ${x + 5} ${y + 12} L ${x + 37} ${y + 12}`} stroke="#fff" strokeOpacity="0.22" strokeWidth="2" />
      </g>
    )
  }
  const bx = 150 + hh + 2
  const by = 320
  return (
    <g>
      <path d={`M ${150 - sh + 8} 148 L ${bx + 8} ${by + 6}`} stroke={shade(item.color, -0.18)} strokeWidth="5" strokeLinecap="round" />
      <path d={`M ${150 - sh + 8} 148 L ${bx + 8} ${by + 6}`} stroke="#fff" strokeOpacity="0.2" strokeWidth="1.6" strokeLinecap="round" transform="translate(-1.5 -1)" />
      <ellipse cx={bx + 23} cy={by + 44} rx="26" ry="5" fill="#000" opacity="0.14" />
      <rect x={bx} y={by} width="46" height="42" rx="8" fill={fill} />
      <rect x={bx} y={by} width="46" height="42" rx="8" fill={`url(#${uid}-sheen)`} opacity="0.8" />
      <rect x={bx + 4} y={by + 4} width="38" height="16" rx="6" fill={shade(item.color, 0.22)} opacity="0.7" />
      <circle cx={bx + 23} cy={by + 22} r="3.4" fill={shade(item.color, -0.3)} opacity="0.8" />
    </g>
  )
}

function Accessory({ item, g, uid }) {
  const fill = fillOf(item, uid)
  if (item.subtype === 'scarf')
    return (
      <g>
        <path d="M 130 122 Q 150 138 170 122 L 172 136 Q 150 154 128 136 Z" fill={fill} />
        <path d="M 130 122 Q 150 138 170 122 L 172 136 Q 150 154 128 136 Z" fill={`url(#${uid}-sheen)`} opacity="0.7" />
        <path d="M 156 142 L 170 202 L 154 206 L 146 146 Z" fill={fill} />
        <path d="M 160 146 L 166 196" stroke="#fff" strokeOpacity="0.2" strokeWidth="3" />
      </g>
    )
  if (item.subtype === 'glasses')
    return (
      <g>
        <rect x="128" y="73" width="19" height="14" rx="5" fill={item.color} opacity="0.88" />
        <rect x="153" y="73" width="19" height="14" rx="5" fill={item.color} opacity="0.88" />
        <path d="M 147 79 L 153 79" stroke={item.color} strokeWidth="2.5" />
        <path d="M 128 77 L 121 75 M 172 77 L 179 75" stroke={item.color} strokeWidth="2" />
        <ellipse cx="134" cy="78" rx="4" ry="2" fill="#fff" opacity="0.4" />
        <ellipse cx="159" cy="78" rx="4" ry="2" fill="#fff" opacity="0.4" />
      </g>
    )
  return (
    <g>
      <path d="M 134 130 Q 150 160 166 130" fill="none" stroke={item.color} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M 136 132 Q 150 156 164 132" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1" strokeLinecap="round" />
      <circle cx="150" cy="156" r="5" fill={shade(item.color, 0.18)} />
      <circle cx="148.6" cy="154.6" r="1.8" fill="#fff" opacity="0.55" />
    </g>
  )
}
