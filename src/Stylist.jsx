import { useEffect, useMemo, useRef, useState } from 'react'
import Stage from './Stage'
import Thumb from './Thumb'
import Sheet from './Sheet'
import { SCENES, catName, BODY_TYPES, calcBodyType, PLATFORMS } from './data'
import { getScene, recommend, analyzeOutfit, swapSlot } from './recommend'
import { exportSvgToPng, uid } from './lib'
import Icon from './icons'

const ROWS = [
  { key: 'top', label: '上衣', cats: ['top'] },
  { key: 'bottom', label: '下装', cats: ['pants', 'skirt'] },
  { key: 'onepiece', label: '连衣裙', cats: ['onepiece'] },
  { key: 'outer', label: '外套', cats: ['outer'] },
  { key: 'shoes', label: '鞋履', cats: ['shoes'] },
  { key: 'bag', label: '包袋', cats: ['bag'] },
  { key: 'hat', label: '帽子', cats: ['hat'] },
  { key: 'accessory', label: '配饰', cats: ['accessory'] },
]

export default function Stylist({ state, trial, setTrial, toast, onSaveOutfit, onAddCatalog }) {
  const { garments, avatar } = state
  const { scene: sceneKey, slots = {}, alts = [], altIdx = 0 } = trial
  const [pickSlot, setPickSlot] = useState(null)
  const stageRef = useRef(null)

  const items = useMemo(() => {
    const m = {}
    Object.entries(slots).forEach(([k, id]) => {
      const g = garments.find((x) => x.id === id)
      if (g) m[k] = g
    })
    return m
  }, [slots, garments])

  const scene = getScene(sceneKey)
  const analysis = useMemo(() => (Object.keys(items).length ? analyzeOutfit(items, sceneKey, avatar) : null), [items, sceneKey, avatar])
  const bodyKey = calcBodyType(avatar)

  const runAI = (key = sceneKey) => {
    const list = recommend(garments, key, avatar)
    if (!list.length) {
      toast('衣橱里还没有能搭配的单品，先去添加吧')
      return
    }
    setTrial({ scene: key, slots: list[0].slots, alts: list, altIdx: 0 })
  }

  useEffect(() => {
    if (!Object.keys(slots).length) runAI(sceneKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const nextAlt = () => {
    if (alts && alts.length > 1) {
      const i = (altIdx + 1) % alts.length
      setTrial({ ...trial, slots: alts[i].slots, altIdx: i })
    } else {
      runAI(sceneKey)
      toast('已重新计算搭配')
    }
  }

  const setSlot = (slot, g) => {
    const next = { ...slots }
    if (!g) {
      if (slot === 'bottom') {
        delete next.pants
        delete next.skirt
      } else delete next[slot]
      setTrial({ ...trial, slots: next, alts: [], altIdx: 0 })
      return
    }
    if (slot === 'bottom') {
      delete next.pants
      delete next.skirt
      delete next.onepiece
      next[g.category === 'pants' ? 'pants' : 'skirt'] = g.id
    } else if (slot === 'onepiece') {
      delete next.top
      delete next.pants
      delete next.skirt
      next.onepiece = g.id
    } else if (slot === 'top') {
      delete next.onepiece
      next.top = g.id
    } else {
      next[slot] = g.id
    }
    setTrial({ ...trial, slots: next, alts: [], altIdx: 0 })
  }

  const doExport = () => {
    exportSvgToPng(stageRef.current, `电子衣橱-${scene.name}.png`)
    toast('效果图已导出（浏览器下载）')
  }

  const doSave = () => {
    if (!Object.keys(items).length) {
      toast('先搭一套再保存吧')
      return
    }
    onSaveOutfit({
      id: uid('o'),
      name: `${scene.name}搭配`,
      scene: sceneKey,
      slots: { ...slots },
      score: analysis?.score || 0,
      createdAt: Date.now(),
    })
  }

  const rowItem = (key) => (key === 'bottom' ? items.pants || items.skirt : items[key])

  const pickRow = ROWS.find((r) => r.key === pickSlot)
  const recos = pickSlot ? swapSlot(garments, items, pickSlot, sceneKey, avatar) : []
  const recoIds = new Set(recos.map((r) => r.g.id))
  const others = pickRow ? garments.filter((g) => pickRow.cats.includes(g.category) && !recoIds.has(g.id)) : []
  const missing = analysis?.missing?.find((m) => m.slot === pickSlot)

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>虚拟试衣间</h1>
          <p>选一个场景，AI 按你的身材从衣橱里搭一套</p>
        </div>
      </div>

      <div className="chips scroll-x scene-row">
        {SCENES.map((s) => (
          <button key={s.key} className={`scene-chip ${s.key === sceneKey ? 'on' : ''}`} onClick={() => runAI(s.key)}>
            {s.name}
          </button>
        ))}
      </div>

      <div className="stage-wrap">
        <Stage
          ref={stageRef}
          sceneKey={sceneKey}
          avatar={avatar}
          items={items}
          hot={pickSlot}
          onPick={(slot) => setPickSlot(slot)}
          caption={analysis ? `搭配分 ${analysis.score} · 体型 ${BODY_TYPES[bodyKey]?.name || ''}` : scene.desc}
        />
        <div className="stage-actions">
          <button className="act" onClick={nextAlt}>
            <Icon name="refresh" size={15} /> 换一套
          </button>
          <button className="act" onClick={doExport}>
            <Icon name="download" size={15} /> 导出图
          </button>
          <button className="act act-main" onClick={doSave}>
            <Icon name="bookmark" size={15} /> 保存方案
          </button>
        </div>
      </div>

      {analysis && (
        <div className="score-card">
          <div
            className="score-ring"
            style={{ background: `conic-gradient(#6b7a3a ${(analysis.score || 0) * 3.6}deg, #eeeeee 0deg)` }}
          >
            <div className="score-inner">{analysis.score}</div>
          </div>
          <div className="score-text">
            <b>
              {scene.name} · {scene.desc}
            </b>
            <div className="muted small">
              体型诊断：{BODY_TYPES[analysis.bodyKey]?.name} · {BODY_TYPES[analysis.bodyKey]?.advice}
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-title">
          搭配清单 <span className="muted small">直接点人物身上的衣服，或点下面任意一项替换</span>
        </div>
        <div className="slot-list">
          {ROWS.map((r) => {
            const g = rowItem(r.key)
            return (
              <button key={r.key} className={`slot-row ${g ? '' : 'empty'}`} onClick={() => setPickSlot(r.key)}>
                <span className="slot-label">{r.label}</span>
                {g ? (
                  <>
                    <span className="slot-thumb">
                      <Thumb item={g} />
                    </span>
                    <span className="slot-name">{g.name}</span>
                    <span className="slot-more">更换 ›</span>
                  </>
                ) : (
                  <span className="slot-empty">未选择 · 点击挑选或购买 ›</span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {analysis && analysis.reasons.length > 0 && (
        <div className="card">
          <div className="card-title">为什么这么搭</div>
          <div className="reasons">
            {analysis.reasons.map((r, i) => (
              <div key={i} className={`reason ${r.good ? 'good' : 'bad'}`}>
                <span className="mark">
                  <Icon name={r.good ? 'check' : 'alert'} size={12} />
                </span>
                <span>{r.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {analysis && analysis.missing.length > 0 && (
        <div className="card">
          <div className="card-title">还差这几件，可以考虑入手</div>
          <div className="missing-list">
            {analysis.missing.map((m) => (
              <div key={m.slot} className="missing-row">
                <div className="missing-thumb">
                  <Thumb item={{ ...m.suggestion, id: 'm-' + m.suggestion.id, subtype: m.suggestion.subtype || 'tee', photo: null, pattern: 'solid' }} />
                </div>
                <div className="missing-info">
                  <b>{m.suggestion.name}</b>
                  <div className="muted small">
                    补{catName(m.slot === 'bottom' ? 'pants' : m.slot)} · ¥{m.suggestion.price} · {PLATFORMS[m.suggestion.platform]?.name}
                  </div>
                </div>
                <div className="missing-btns">
                  <button className="mini-btn" onClick={() => onAddCatalog(m.suggestion)}>
                    ＋衣橱
                  </button>
                  <a className="mini-btn primary" href={m.suggestion.url} target="_blank" rel="noreferrer">
                    去购买
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card tips">
        <div className="card-title">
          {scene.name}小贴士
        </div>
        {scene.tips.map((t, i) => (
          <div key={i} className="tip">
            · {t}
          </div>
        ))}
      </div>

      <Sheet
        open={!!pickSlot}
        onClose={() => setPickSlot(null)}
        title={`选择${pickRow ? pickRow.label : ''}`}
        footer={
          <button
            className="btn btn-ghost btn-block"
            onClick={() => {
              setSlot(pickSlot, null)
              setPickSlot(null)
            }}
          >
            这一项不穿
          </button>
        }
      >
        {missing && (
          <div className="missing-row card-inner">
            <div className="missing-thumb">
              <Thumb item={{ ...missing.suggestion, id: 'ms-' + missing.suggestion.id, subtype: missing.suggestion.subtype || 'tee', photo: null, pattern: 'solid' }} />
            </div>
            <div className="missing-info">
              <b>{missing.suggestion.name}</b>
              <div className="muted small">
                衣橱里缺少合适的{missing.label}，推荐入手 · ¥{missing.suggestion.price}
              </div>
            </div>
            <div className="missing-btns">
              <button
                className="mini-btn"
                onClick={() => {
                  onAddCatalog(missing.suggestion)
                  setPickSlot(null)
                }}
              >
                ＋衣橱
              </button>
              <a className="mini-btn primary" href={missing.suggestion.url} target="_blank" rel="noreferrer">
                去购买
              </a>
            </div>
          </div>
        )}

        {recos.length > 0 && (
          <>
            <div className="pick-sub">按当前场景和身材推荐</div>
            {recos.map(({ g, sc }) => (
              <button
                key={g.id}
                className="pick-row"
                onClick={() => {
                  setSlot(pickSlot, g)
                  setPickSlot(null)
                }}
              >
                <span className="slot-thumb">
                  <Thumb item={g} />
                </span>
                <span className="pick-info">
                  <b>{g.name}</b>
                  <em>
                    {g.colorName} · 正式度 {g.formality}/5 · {(g.tags || []).slice(0, 3).join(' / ')}
                  </em>
                </span>
                <span className="pick-score">{Math.max(0, Math.min(99, sc))}</span>
              </button>
            ))}
          </>
        )}

        {others.length > 0 && (
          <>
            <div className="pick-sub">全部{pickRow ? pickRow.label : ''}</div>
            {others.map((g) => (
              <button
                key={g.id}
                className="pick-row"
                onClick={() => {
                  setSlot(pickSlot, g)
                  setPickSlot(null)
                }}
              >
                <span className="slot-thumb">
                  <Thumb item={g} />
                </span>
                <span className="pick-info">
                  <b>{g.name}</b>
                  <em>
                    {g.colorName} · 正式度 {g.formality}/5
                  </em>
                </span>
                <span className="slot-more">选择 ›</span>
              </button>
            ))}
          </>
        )}

        {recos.length === 0 && others.length === 0 && !missing && (
          <div className="empty small-empty">
            <b>衣橱里还没有{catName(pickRow ? pickRow.cats[0] : 'top')}类单品</b>
            <p>回衣橱页拍照或粘贴链接添加一件吧</p>
          </div>
        )}
      </Sheet>
    </div>
  )
}
