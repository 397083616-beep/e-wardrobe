// 场景效果图背景（矢量，可随人物一起导出 PNG）
const BOKEH = [
  [40, 90, 16, 0.35], [96, 60, 8, 0.5], [300, 80, 20, 0.3], [250, 40, 7, 0.45],
  [330, 190, 12, 0.28], [30, 230, 10, 0.3], [150, 30, 5, 0.5], [70, 330, 14, 0.22],
  [320, 300, 8, 0.35], [200, 120, 6, 0.3],
]
const STARS = [
  [24, 40], [70, 18], [120, 62], [190, 30], [240, 70], [300, 24], [336, 96], [56, 130],
  [150, 150], [268, 140], [18, 200], [332, 240], [90, 250], [220, 200],
]

function Confetti({ colors, uid }) {
  const dots = []
  for (let i = 0; i < 26; i++) {
    const x = (i * 53 + 17) % 340 + 8
    const y = (i * 97 + 31) % 380 + 10
    const c = colors[i % colors.length]
    dots.push(<rect key={i} x={x} y={y} width={i % 3 === 0 ? 5 : 3} height={i % 3 === 0 ? 9 : 3} rx="1" fill={c} opacity="0.55" transform={`rotate(${(i * 37) % 90} ${x} ${y})`} />)
  }
  return <g>{dots}</g>
}

function Lights() {
  return (
    <g>
      <path d="M0 46 Q90 96 180 50 Q270 6 360 56" fill="none" stroke="#3a2a1c" strokeWidth="1.5" opacity="0.6" />
      {[10, 40, 70, 100, 130, 160, 190, 220, 250, 280, 310, 340].map((x, i) => {
        const t = x / 360
        const y = 46 + Math.sin(t * Math.PI * 2 + 0.4) * 26 + 30
        return (
          <g key={i}>
            <circle cx={x} cy={y + 4} r="11" fill="#ffcf7a" opacity="0.18" />
            <circle cx={x} cy={y} r="5" fill="#ffd98a" />
            <rect x={x - 2} y={y - 10} width="4" height="6" fill="#3a2a1c" />
          </g>
        )
      })}
    </g>
  )
}

export default function SceneBackdrop({ scene, uid }) {
  const u = uid

  if (scene === 'annual')
    return (
      <g>
        <defs>
          <radialGradient id={`${u}-bg`} cx="0.5" cy="0.42" r="0.75">
            <stop offset="0" stopColor="#3a1c5c" />
            <stop offset="1" stopColor="#0a0714" />
          </radialGradient>
          <linearGradient id={`${u}-beam`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe6a8" stopOpacity="0.75" />
            <stop offset="1" stopColor="#ffe6a8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${u}-floor`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3b2159" />
            <stop offset="1" stopColor="#0d0818" />
          </linearGradient>
        </defs>
        <rect width="360" height="640" fill={`url(#${u}-bg)`} />
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <rect key={i} x={i * 40} y="0" width="16" height="552" fill="#5a2e8a" opacity={i % 2 ? 0.18 : 0.08} />
        ))}
        <path d="M30 0 L130 552 L250 552 L190 0 Z" fill={`url(#${u}-beam)`} opacity="0.4" />
        <path d="M340 0 L240 552 L120 552 L180 0 Z" fill={`url(#${u}-beam)`} opacity="0.26" />
        <rect y="552" width="360" height="88" fill={`url(#${u}-floor)`} />
        <ellipse cx="180" cy="566" rx="160" ry="22" fill="#ffd98a" opacity="0.12" />
        {BOKEH.map((b, i) => (
          <circle key={i} cx={b[0]} cy={b[1]} r={b[2]} fill="#ffd98a" opacity={b[3]} />
        ))}
        <Confetti colors={['#ffd98a', '#ff7a9c', '#b98cff', '#fff3c4']} uid={u} />
        <rect x="0" y="0" width="360" height="5" fill="#e0b463" opacity="0.7" />
      </g>
    )

  if (scene === 'dinner')
    return (
      <g>
        <defs>
          <radialGradient id={`${u}-bg`} cx="0.5" cy="0.35" r="0.8">
            <stop offset="0" stopColor="#5a3420" />
            <stop offset="1" stopColor="#180c07" />
          </radialGradient>
        </defs>
        <rect width="360" height="640" fill={`url(#${u}-bg)`} />
        {/* 墙面木饰 */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <rect key={i} x={i * 54} y="0" width="46" height="552" fill="#3a2114" opacity="0.35" />
        ))}
        <Lights />
        {/* 远处窗户 / 夜景 */}
        <rect x="118" y="120" width="124" height="150" rx="8" fill="#1b2740" opacity="0.85" />
        <rect x="124" y="126" width="112" height="138" rx="5" fill="#24365a" opacity="0.8" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={136 + i * 20} cy={160 + (i % 3) * 28} r="3" fill="#ffd98a" opacity="0.7" />
        ))}
        <rect x="66" y="180" width="34" height="90" rx="4" fill="#20150e" opacity="0.7" />
        <rect x="260" y="180" width="34" height="90" rx="4" fill="#20150e" opacity="0.7" />
        {/* 餐桌 */}
        <rect y="552" width="360" height="88" fill="#1c0f09" />
        <ellipse cx="180" cy="560" rx="170" ry="26" fill="#7a4a2b" opacity="0.55" />
        <rect x="0" y="548" width="360" height="14" rx="4" fill="#8a5631" opacity="0.85" />
        {/* 餐具剪影 */}
        <ellipse cx="70" cy="560" rx="34" ry="9" fill="#f4e6d2" opacity="0.85" />
        <ellipse cx="70" cy="557" rx="22" ry="6" fill="#e8c9a4" opacity="0.9" />
        <ellipse cx="292" cy="560" rx="34" ry="9" fill="#f4e6d2" opacity="0.85" />
        <ellipse cx="292" cy="557" rx="22" ry="6" fill="#d9a86f" opacity="0.9" />
        <path d="M318 536 l0 22 M314 536 l0 8 M322 536 l0 8" stroke="#ffd98a" strokeWidth="2.4" opacity="0.8" />
        {BOKEH.map((b, i) => (
          <circle key={i} cx={b[0]} cy={b[1] + 40} r={b[2]} fill="#ffc46b" opacity={b[3] * 0.7} />
        ))}
      </g>
    )

  if (scene === 'europe')
    return (
      <g>
        <defs>
          <linearGradient id={`${u}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8fc3ee" />
            <stop offset="0.55" stopColor="#d9ebfa" />
            <stop offset="1" stopColor="#ffe7cf" />
          </linearGradient>
        </defs>
        <rect width="360" height="640" fill={`url(#${u}-bg)`} />
        <circle cx="300" cy="110" r="42" fill="#fff3c4" opacity="0.9" />
        <circle cx="300" cy="110" r="70" fill="#fff3c4" opacity="0.22" />
        {/* 云 */}
        {[[60, 110, 1], [220, 70, 0.8], [140, 170, 0.7]].map(([x, y, k], i) => (
          <g key={i} opacity="0.85">
            <ellipse cx={x} cy={y} rx={44 * k} ry={13 * k} fill="#fff" />
            <ellipse cx={x - 20 * k} cy={y + 4 * k} rx={24 * k} ry={10 * k} fill="#fff" />
            <ellipse cx={x + 22 * k} cy={y + 3 * k} rx={28 * k} ry={11 * k} fill="#fff" />
          </g>
        ))}
        {/* 埃菲尔铁塔剪影 */}
        <g fill="#6d5c86" opacity="0.92">
          <path d="M262 556 Q272 430 286 340 Q284 300 278 270 L282 270 Q288 300 292 340 Q306 430 316 556 L300 556 Q296 480 288 430 Q280 480 278 556 Z" />
          <rect x="272" y="392" width="34" height="7" rx="2" />
          <rect x="266" y="452" width="46" height="7" rx="2" />
          <path d="M276 268 L284 236 L292 268 Z" />
        </g>
        {/* 街景建筑 */}
        <g fill="#7f6f96" opacity="0.85">
          <path d="M0 556 V430 H54 V400 L70 380 L86 400 V556 Z" />
          <path d="M86 556 V470 H130 V450 H160 V556 Z" />
          <path d="M196 556 V420 H220 V380 H256 V556 Z" />
        </g>
        {/* 路灯 */}
        <g stroke="#2f2740" strokeWidth="3" fill="none" opacity="0.85">
          <path d="M40 556 V300 Q40 280 58 280" />
          <circle cx="62" cy="282" r="8" fill="#ffe9a8" stroke="none" />
        </g>
        {/* 地面 */}
        <rect y="556" width="360" height="84" fill="#c2a488" />
        <rect y="556" width="360" height="10" fill="#a98c70" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <ellipse key={i} cx={i * 52 + 12} cy={600 + (i % 2) * 18} rx="22" ry="5" fill="#b09677" opacity="0.7" />
        ))}
        {/* 飞鸟 */}
        <g stroke="#5a4a70" strokeWidth="2" fill="none" opacity="0.6">
          <path d="M90 90 q8 -8 16 0 q8 -8 16 0" />
          <path d="M140 120 q6 -6 12 0 q6 -6 12 0" />
        </g>
      </g>
    )

  if (scene === 'wedding')
    return (
      <g>
        <defs>
          <linearGradient id={`${u}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff7f4" />
            <stop offset="0.6" stopColor="#fde4e6" />
            <stop offset="1" stopColor="#f7cfd6" />
          </linearGradient>
        </defs>
        <rect width="360" height="640" fill={`url(#${u}-bg)`} />
        {/* 花艺拱门 */}
        <g fill="none" stroke="#ffffff" strokeWidth="14" opacity="0.95">
          <path d="M62 556 V250 Q62 120 180 120 Q298 120 298 250 V556" />
        </g>
        <g fill="none" stroke="#f7c9d2" strokeWidth="5" opacity="0.9">
          <path d="M62 556 V250 Q62 120 180 120 Q298 120 298 250 V556" />
        </g>
        {/* 拱门花朵 */}
        {[
          [72, 300, 13, '#f4a6b8'], [70, 250, 16, '#f8c4cf'], [84, 205, 14, '#ec8fa6'], [110, 165, 16, '#f8c4cf'],
          [150, 140, 15, '#f4a6b8'], [188, 132, 17, '#fff2f4'], [226, 146, 14, '#ec8fa6'], [258, 172, 16, '#f8c4cf'],
          [282, 212, 13, '#f4a6b8'], [292, 258, 15, '#ec8fa6'], [290, 305, 12, '#f8c4cf'],
          [70, 360, 11, '#ec8fa6'], [290, 362, 12, '#f4a6b8'], [66, 420, 10, '#f8c4cf'], [294, 424, 11, '#ec8fa6'],
        ].map(([x, y, r, c], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={c} />
            <circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.4} fill="#fff" opacity="0.35" />
          </g>
        ))}
        {/* 走道 */}
        <path d="M96 640 L264 640 L226 556 L134 556 Z" fill="#fff6f4" opacity="0.9" />
        <rect y="556" width="360" height="84" fill="#f2d3d8" />
        <path d="M96 640 L264 640 L226 556 L134 556 Z" fill="#fffaf9" />
        {/* 宾客椅剪影 */}
        {[0, 1, 2].map((i) => (
          <g key={i} fill="#e3b6c0" opacity="0.85">
            <rect x={10 + i * 26} y={540 + i * 14} width="18" height="26" rx="3" />
            <rect x={332 - i * 26} y={540 + i * 14} width="18" height="26" rx="3" />
          </g>
        ))}
        {/* 飘落花瓣 */}
        {[[40, 150], [120, 420], [250, 460], [320, 280], [28, 500], [200, 500], [86, 330], [300, 520]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="5" ry="3" fill="#f4a6b8" opacity="0.55" transform={`rotate(${i * 33} ${x} ${y})`} />
        ))}
      </g>
    )

  if (scene === 'sport')
    return (
      <g>
        <defs>
          <linearGradient id={`${u}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7fc4f0" />
            <stop offset="0.7" stopColor="#d7effc" />
            <stop offset="1" stopColor="#eaf7e4" />
          </linearGradient>
        </defs>
        <rect width="360" height="640" fill={`url(#${u}-bg)`} />
        <circle cx="292" cy="92" r="36" fill="#fff3b0" />
        <circle cx="292" cy="92" r="60" fill="#fff3b0" opacity="0.25" />
        {[[60, 110, 1], [180, 70, 0.75]].map(([x, y, k], i) => (
          <g key={i} opacity="0.9">
            <ellipse cx={x} cy={y} rx={40 * k} ry={12 * k} fill="#fff" />
            <ellipse cx={x + 18 * k} cy={y + 4 * k} rx={24 * k} ry={9 * k} fill="#fff" />
          </g>
        ))}
        {/* 树 */}
        {[[38, 1], [322, 0.9], [90, 0.7]].map(([x, k], i) => (
          <g key={i} transform={`translate(${x} 556) scale(${k})`}>
            <rect x="-7" y="-70" width="14" height="70" fill="#6b4a2f" />
            <circle cx="0" cy="-100" r="46" fill="#5aa65a" />
            <circle cx="-26" cy="-74" r="30" fill="#68b466" />
            <circle cx="28" cy="-78" r="32" fill="#4f9a52" />
          </g>
        ))}
        {/* 草地 + 跑道 */}
        <rect y="556" width="360" height="84" fill="#86c46e" />
        <path d="M0 580 Q180 548 360 580 L360 640 L0 640 Z" fill="#d97b5a" />
        <path d="M0 596 Q180 566 360 596" fill="none" stroke="#fff" strokeWidth="3" opacity="0.7" />
        <path d="M0 616 Q180 586 360 616" fill="none" stroke="#fff" strokeWidth="3" opacity="0.5" />
        {/* 远处的栏架 */}
        <g stroke="#ffffff" strokeWidth="3" opacity="0.7">
          <path d="M150 556 V520 M210 556 V520" />
        </g>
      </g>
    )

  if (scene === 'beach')
    return (
      <g>
        <defs>
          <linearGradient id={`${u}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffd08a" />
            <stop offset="0.42" stopColor="#ff9e7a" />
            <stop offset="0.62" stopColor="#c06d94" />
            <stop offset="1" stopColor="#3b3470" />
          </linearGradient>
          <linearGradient id={`${u}-sea`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffb37a" />
            <stop offset="1" stopColor="#3f4a8a" />
          </linearGradient>
        </defs>
        <rect width="360" height="640" fill={`url(#${u}-bg)`} />
        <circle cx="180" cy="330" r="66" fill="#fff0b8" opacity="0.95" />
        <circle cx="180" cy="330" r="110" fill="#ffe0a0" opacity="0.28" />
        <rect y="332" width="360" height="160" fill={`url(#${u}-sea)`} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <path key={i} d={`M${20 + i * 14} ${356 + i * 22} q22 -8 44 0 q22 8 44 0 q22 -8 44 0 q22 8 44 0 q22 -8 44 0`} fill="none" stroke="#fff" strokeWidth="1.6" opacity={0.35 - i * 0.04} />
        ))}
        {/* 沙滩 */}
        <path d="M0 492 Q180 468 360 492 L360 640 L0 640 Z" fill="#f2d6a8" />
        <path d="M0 492 Q180 468 360 492" fill="none" stroke="#fff9ec" strokeWidth="6" opacity="0.85" />
        {/* 椰子树 */}
        <g transform="translate(312 496)">
          <path d="M0 0 Q6 -70 22 -128" fill="none" stroke="#4a3226" strokeWidth="9" strokeLinecap="round" />
          <g fill="#3f7a4f">
            <path d="M22 -128 Q72 -150 96 -108 Q64 -118 22 -128 Z" />
            <path d="M22 -128 Q70 -112 76 -72 Q50 -100 22 -128 Z" />
            <path d="M22 -128 Q-26 -150 -44 -108 Q-12 -116 22 -128 Z" />
            <path d="M22 -128 Q-22 -110 -24 -72 Q0 -102 22 -128 Z" />
            <path d="M22 -128 Q18 -170 46 -190 Q30 -160 22 -128 Z" />
          </g>
        </g>
      </g>
    )

  // 默认：日常通勤
  return (
    <g>
      <defs>
        <linearGradient id={`${u}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7d6f2" />
          <stop offset="0.6" stopColor="#e8eef5" />
          <stop offset="1" stopColor="#fdf0e2" />
        </linearGradient>
      </defs>
      <rect width="360" height="640" fill={`url(#${u}-bg)`} />
      <circle cx="286" cy="96" r="34" fill="#fff6d0" />
      <circle cx="286" cy="96" r="58" fill="#fff6d0" opacity="0.3" />
      {/* 城市天际线 */}
      {[
        [0, 380, 54, 176, '#8fa6bd'], [52, 330, 44, 226, '#7e96b0'], [94, 400, 40, 156, '#9bb0c6'],
        [132, 356, 50, 200, '#8aa1b9'], [180, 420, 46, 136, '#a4b7cb'], [224, 372, 40, 184, '#8fa6bd'],
        [262, 330, 46, 226, '#7e96b0'], [306, 390, 54, 166, '#96acc2'],
      ].map(([x, y, w, h, c], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill={c} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((r) =>
            [0, 1, 2].map((k) => (
              <rect key={`${r}-${k}`} x={x + 8 + k * 14} y={y + 14 + r * 22} width="8" height="12" fill="#ffe9b0" opacity={(i + r + k) % 3 === 0 ? 0.85 : 0.35} />
            ))
          )}
        </g>
      ))}
      {/* 行道树 */}
      <g transform="translate(44 556)">
        <rect x="-6" y="-64" width="12" height="64" fill="#6b4a2f" />
        <circle cx="0" cy="-92" r="42" fill="#6cb36a" />
        <circle cx="-24" cy="-70" r="26" fill="#7cc07a" />
      </g>
      {/* 地面 */}
      <rect y="556" width="360" height="84" fill="#c9c3bb" />
      <rect y="556" width="360" height="8" fill="#b3ada5" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect key={i} x={i * 48 + 6} y="602" width="30" height="6" rx="3" fill="#ffffff" opacity="0.55" />
      ))}
    </g>
  )
}
