import { useEffect, useRef, useState } from 'react'
import Sheet from './Sheet'
import Thumb from './Thumb'
import { CATEGORIES, SUBTYPES, PATTERNS, STYLES, catName } from './data'
import { processImageFile, uid, colorNameOf } from './lib'
import { parseShoppingText } from './importSim'
import Icon from './icons'

const TAG_POOL = ['通勤', '休闲', '正式', '年会', '旅行', '约会', '运动', '健身', '度假', '气质', '温柔', '亮色', '百搭', '显瘦']

const EMPTY = {
  name: '',
  category: 'top',
  subtype: 'tee',
  color: '#1c1c22',
  colorName: '黑色',
  pattern: 'solid',
  formality: 2,
  warmth: 1,
  tags: [],
  style: 'casual',
  photo: null,
  source: 'camera',
  price: '',
  buyUrl: '',
  note: '',
}

export default function AddGarment({ open, onClose, onSave, initial }) {
  const [form, setForm] = useState(EMPTY)
  const [mode, setMode] = useState('photo')
  const [linkText, setLinkText] = useState('')
  const [parsing, setParsing] = useState(false)
  const [step, setStep] = useState('')
  const [busy, setBusy] = useState(false)
  const [parsed, setParsed] = useState(null)
  const fileRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setMode('photo')
    setLinkText('')
    setParsing(false)
    setStep('')
    setParsed(null)
    setForm(initial ? { ...EMPTY, ...initial, price: initial.price || '' } : { ...EMPTY })
  }, [open, initial])

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))

  const onPickFile = async (e) => {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      const { dataUrl, color, colorName } = await processImageFile(file)
      set({ photo: dataUrl, color: color || form.color, colorName: colorName || form.colorName, source: form.source === 'manual' ? 'camera' : form.source })
      if (!form.name) set({ name: autoName(form.category) })
    } catch {
      alert('图片读取失败，换一张试试')
    }
    setBusy(false)
  }

  const doParse = async () => {
    if (!linkText.trim()) {
      setStep('先把淘宝/拼多多/京东的商品链接或商品标题粘贴进来')
      return
    }
    setParsing(true)
    setParsed(null)
    try {
      const res = await parseShoppingText(linkText, setStep)
      setParsed(res)
      setForm((f) => ({
        ...f,
        name: res.name,
        category: res.category,
        subtype: res.subtype,
        color: res.color,
        colorName: res.colorName,
        formality: res.formality,
        tags: res.tags,
        price: res.price,
        buyUrl: res.buyUrl,
        source: res.platform,
        pattern: 'solid',
        note: res.note,
        photo: null,
      }))
      setStep('解析完成，确认一下信息就可以存入衣橱')
    } catch (e) {
      setStep('解析失败，请检查链接')
    }
    setParsing(false)
  }

  const save = () => {
    const name = form.name.trim() || autoName(form.category)
    onSave({
      ...form,
      id: (initial && initial.id) || uid('g'),
      name,
      price: Number(form.price) || 0,
      createdAt: (initial && initial.createdAt) || Date.now(),
    })
    onClose()
  }

  const subs = SUBTYPES[form.category] || []

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={initial ? '编辑衣物' : '添加到衣橱'}
      footer={
        <button className="btn btn-primary btn-block" onClick={save} disabled={busy || parsing}>
          {busy ? '处理图片中…' : initial ? '保存修改' : '存入衣橱'}
        </button>
      }
    >
      {!initial && (
        <div className="seg">
          <button className={mode === 'photo' ? 'on' : ''} onClick={() => setMode('photo')}>
            拍照 / 相册
          </button>
          <button className={mode === 'link' ? 'on' : ''} onClick={() => setMode('link')}>
            购物链接导入
          </button>
        </div>
      )}

      {mode === 'photo' && (
        <div className="photo-pick">
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPickFile} />
          <button className="photo-box" onClick={() => fileRef.current && fileRef.current.click()}>
            {form.photo ? (
              <img src={form.photo} alt="衣物照片" />
            ) : (
              <>
                <span className="photo-ico">
                  <Icon name="camera" size={26} />
                </span>
                <span>点击拍照或从相册选择</span>
                <em>上传后自动取主色、压缩存储</em>
              </>
            )}
          </button>
          {form.photo && (
            <button className="mini-btn" onClick={() => fileRef.current && fileRef.current.click()}>
              换一张
            </button>
          )}
        </div>
      )}

      {mode === 'link' && (
        <div className="link-box">
          <textarea
            className="input"
            rows={3}
            placeholder="粘贴淘宝 / 拼多多 / 京东分享链接，或直接粘贴商品标题，例如：法式碎花茶歇连衣裙"
            value={linkText}
            onChange={(e) => setLinkText(e.target.value)}
          />
          <button className="btn btn-ghost btn-block" onClick={doParse} disabled={parsing}>
            {parsing ? '正在解析…' : '解析商品信息'}
          </button>
          {step && <div className="parse-step">{step}</div>}
          {parsed && (
            <div className="parse-card">
              <div className="parse-thumb">
                <Thumb item={{ ...form, id: 'preview' }} />
              </div>
              <div>
                <b>{parsed.name}</b>
                <div className="muted">
                  {parsed.platformName} · {catName(parsed.category)} · {parsed.colorName} · ¥{parsed.price}
                </div>
                <div className="muted small">本地模拟识别，可继续在下方手动修正</div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="form-sec">
        <label className="field">
          <span>名称</span>
          <input className="input" value={form.name} placeholder="例如：燕麦色针织衫" onChange={(e) => set({ name: e.target.value })} />
        </label>

        <div className="field">
          <span>品类</span>
          <div className="chips">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                className={`chip ${form.category === c.key ? 'on' : ''}`}
                onClick={() => {
                  const list = SUBTYPES[c.key] || []
                  set({ category: c.key, subtype: list[0]?.key || '' })
                }}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {subs.length > 0 && (
          <div className="field">
            <span>款式</span>
            <div className="chips">
              {subs.map((s) => (
                <button key={s.key} className={`chip ${form.subtype === s.key ? 'on' : ''}`} onClick={() => set({ subtype: s.key })}>
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="field-row">
          <div className="field">
            <span>颜色</span>
            <div className="color-pick">
              <input
                type="color"
                value={form.color}
                onChange={(e) => set({ color: e.target.value, colorName: colorNameOf(e.target.value) })}
              />
              <span>{form.colorName}</span>
            </div>
          </div>
          <div className="field">
            <span>花纹</span>
            <div className="chips">
              {PATTERNS.map((p) => (
                <button key={p.key} className={`chip ${form.pattern === p.key ? 'on' : ''}`} onClick={() => set({ pattern: p.key })}>
                  {p.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="field">
          <span>
            正式度 <b className="accent">{form.formality}</b> / 5
            <em>（1 居家运动 · 3 日常通勤 · 5 礼服年会）</em>
          </span>
          <input type="range" min="1" max="5" step="1" value={form.formality} onChange={(e) => set({ formality: Number(e.target.value) })} />
        </div>

        <div className="field">
          <span>
            厚薄 <b className="accent">{['', '薄（夏）', '适中', '厚（冬）'][form.warmth]}</b>
          </span>
          <input type="range" min="1" max="3" step="1" value={form.warmth} onChange={(e) => set({ warmth: Number(e.target.value) })} />
        </div>

        <div className="field">
          <span>风格</span>
          <div className="chips">
            {STYLES.map((s) => (
              <button key={s.key} className={`chip ${form.style === s.key ? 'on' : ''}`} onClick={() => set({ style: s.key })}>
                {s.name}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <span>标签（推荐搭配时使用，可多选）</span>
          <div className="chips">
            {TAG_POOL.map((t) => {
              const on = form.tags.includes(t)
              return (
                <button
                  key={t}
                  className={`chip ${on ? 'on' : ''}`}
                  onClick={() => set({ tags: on ? form.tags.filter((x) => x !== t) : [...form.tags, t] })}
                >
                  {t}
                </button>
              )
            })}
          </div>
        </div>

        <div className="field-row">
          <label className="field">
            <span>价格（选填）</span>
            <input className="input" type="number" inputMode="decimal" placeholder="0" value={form.price} onChange={(e) => set({ price: e.target.value })} />
          </label>
          <label className="field">
            <span>购买链接（选填）</span>
            <input className="input" placeholder="https://" value={form.buyUrl} onChange={(e) => set({ buyUrl: e.target.value })} />
          </label>
        </div>
      </div>
    </Sheet>
  )
}

function autoName(cat) {
  const map = { top: '我的上衣', pants: '我的裤子', skirt: '我的半裙', onepiece: '我的连衣裙', outer: '我的外套', shoes: '我的鞋', hat: '我的帽子', bag: '我的包', accessory: '我的配饰' }
  return map[cat] || '未命名单品'
}
