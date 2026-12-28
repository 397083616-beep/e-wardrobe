import { useRef, useState } from 'react'
import Figure from './Figure'
import { BODY_TYPES, calcBodyType } from './data'
import { processImageFile, sleep } from './lib'
import { hexToHsl } from './color'
import Icon from './icons'

const SKINS = ['#f7d9c4', '#f1c9a8', '#e0ac86', '#c68b62', '#9a6a45', '#6f4a30']
const HAIRS = [
  { key: 'long', name: '长直发' },
  { key: 'bob', name: '波波头' },
  { key: 'short', name: '短发' },
  { key: 'ponytail', name: '马尾' },
  { key: 'bun', name: '丸子头' },
]
const HAIR_COLORS = ['#2b1d16', '#5a3a24', '#8a5a2b', '#c9a227', '#d9b8a0', '#7a1f2b', '#3b3b44']
const SLIDERS = [
  { key: 'height', label: '身高', min: 150, max: 190, unit: 'cm' },
  { key: 'weight', label: '体重', min: 40, max: 90, unit: 'kg' },
  { key: 'shoulder', label: '肩宽', min: 34, max: 50, unit: 'cm' },
  { key: 'waist', label: '腰围', min: 56, max: 100, unit: 'cm' },
  { key: 'hip', label: '臀围', min: 76, max: 120, unit: 'cm' },
]

export default function AvatarPage({ avatar, setAvatar, onReset, previewItems, toast }) {
  const fileRef = useRef(null)
  const [gen, setGen] = useState({ running: false, step: '', pct: 0 })
  const [wear, setWear] = useState(true)
  const bodyKey = calcBodyType(avatar)
  const bt = BODY_TYPES[bodyKey]
  const bmi = (Number(avatar.weight) / Math.pow(Number(avatar.height) / 100, 2)).toFixed(1)

  const onPick = async (e) => {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    setGen({ running: true, step: '读取照片…', pct: 6 })
    let res
    try {
      res = await processImageFile(file, 640, 0.78)
    } catch {
      setGen({ running: false, step: '', pct: 0 })
      toast('照片读取失败，换一张试试')
      return
    }
    const steps = ['正在识别人脸关键点…', '估算肩宽 / 腰臀比例…', '生成 3D 体型网格…', '烘焙肤色与发型材质…']
    for (let i = 0; i < steps.length; i++) {
      setGen({ running: true, step: steps[i], pct: 20 + i * 20 })
      await sleep(620)
    }
    const patch = { photo: res.dataUrl }
    if (res.color) {
      const { h, s, l } = hexToHsl(res.color)
      if (h > 5 && h < 45 && s > 0.12 && l > 0.4) patch.skinTone = res.color
    }
    setAvatar(patch)
    setGen({ running: false, step: '3D 虚拟形象已生成', pct: 100 })
    toast('虚拟形象已生成，可继续微调体型参数')
  }

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>3D 虚拟形象</h1>
          <p>上传一张本人照片，生成专属虚拟试衣模特</p>
        </div>
      </div>

      <div className="avatar-card">
        <div className="avatar-stage">
          <Figure avatar={avatar} items={wear ? previewItems : {}} />
          <span className="avatar-badge">{bt.name}</span>
        </div>
        <div className="avatar-side">
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPick} />
          {avatar.photo ? (
            <img className="avatar-photo" src={avatar.photo} alt="本人照片" />
          ) : (
            <div className="avatar-photo empty-photo">
              <Icon name="user" size={26} />
            </div>
          )}
          <button className="btn btn-primary btn-sm btn-block" disabled={gen.running} onClick={() => fileRef.current && fileRef.current.click()}>
            {gen.running ? '生成中…' : avatar.photo ? '重新上传照片' : '上传本人照片'}
          </button>
          <div className="muted tiny">照片仅保存在本机浏览器</div>
        </div>
      </div>

      {(gen.running || gen.pct > 0) && (
        <div className="gen-box">
          <div className="gen-row">
            <span>{gen.step}</span>
            <b>{gen.pct}%</b>
          </div>
          <div className="gen-bar">
            <i style={{ width: gen.pct + '%' }} />
          </div>
          {!gen.running && (
            <div className="muted small">
              本地演示版：虚拟形象为 SVG 矢量拟人，接入 3D 重建 / 生成接口后，这里会换成真实的 3D 人物模型。
            </div>
          )}
        </div>
      )}

      <label className="switch-row">
        <input type="checkbox" checked={wear} onChange={(e) => setWear(e.target.checked)} />
        <span>穿着当前搭配预览</span>
      </label>

      <div className="card">
        <div className="card-title">
          体型参数 <span className="muted small">拖动即时看变化</span>
        </div>
        {SLIDERS.map((s) => (
          <div key={s.key} className="field">
            <span>
              {s.label}
              <b className="accent">
                {' '}
                {avatar[s.key]}
                {s.unit}
              </b>
            </span>
            <input type="range" min={s.min} max={s.max} step="1" value={avatar[s.key]} onChange={(e) => setAvatar({ [s.key]: Number(e.target.value) })} />
          </div>
        ))}
      </div>

      <div className="card body-card">
        <div className="card-title">体型诊断 · {bt.name}</div>
        <p className="body-advice">{bt.advice}</p>
        <div className="body-metrics">
          <span className="pill">BMI {bmi}</span>
          <span className="pill">肩臀差 {(avatar.shoulder - avatar.hip).toFixed(0)}cm</span>
          <span className="pill">腰臀比 {(avatar.waist / avatar.hip).toFixed(2)}</span>
        </div>
        {bt.preferColors.length > 0 && (
          <div className="swatches">
            {bt.preferColors.map((c) => (
              <i key={c} style={{ background: c }} />
            ))}
            <span className="muted small">推荐色系</span>
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-title">肤色</div>
        <div className="chips">
          {SKINS.map((c) => (
            <button key={c} className={`swatch ${avatar.skinTone === c ? 'on' : ''}`} style={{ background: c }} onClick={() => setAvatar({ skinTone: c })} aria-label="肤色" />
          ))}
        </div>
        <div className="card-title">发型</div>
        <div className="chips">
          {HAIRS.map((h) => (
            <button key={h.key} className={`chip ${avatar.hairStyle === h.key ? 'on' : ''}`} onClick={() => setAvatar({ hairStyle: h.key })}>
              {h.name}
            </button>
          ))}
        </div>
        <div className="card-title">发色</div>
        <div className="chips">
          {HAIR_COLORS.map((c) => (
            <button key={c} className={`swatch ${avatar.hairColor === c ? 'on' : ''}`} style={{ background: c }} onClick={() => setAvatar({ hairColor: c })} aria-label="发色" />
          ))}
        </div>
      </div>

      <button className="btn btn-ghost btn-block" onClick={onReset}>
        恢复示例数据（清空我添加的衣服和方案）
      </button>
    </div>
  )
}
