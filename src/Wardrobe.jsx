import { useEffect, useMemo, useRef, useState } from 'react'
import { CATEGORIES, PLATFORMS, STYLES, catName } from './data'
import Thumb from './Thumb'
import Sheet from './Sheet'
import Icon from './icons'

export default function Wardrobe({ garments, onAdd, onDelete, onTryOn, onEdit }) {
  const [active, setActive] = useState(CATEGORIES[0].key)
  const [q, setQ] = useState('')
  const [detailId, setDetailId] = useState(null)
  const tabsRef = useRef(null)

  const kw = q.trim().toLowerCase()

  // 让当前选中的分类 tab 始终横向可见
  useEffect(() => {
    const bar = tabsRef.current
    if (!bar) return
    const el = bar.querySelector('.cat-tab.on')
    if (el) bar.scrollTo({ left: Math.max(0, el.offsetLeft - 90), behavior: 'smooth' })
  }, [active])

  // 每个分类下的单品（按添加时间倒序）
  const byCat = useMemo(() => {
    const m = {}
    CATEGORIES.forEach((c) => (m[c.key] = []))
    garments.forEach((g) => {
      const hit =
        !kw ||
        (g.name || '').toLowerCase().includes(kw) ||
        (g.tags || []).some((t) => String(t).toLowerCase().includes(kw)) ||
        (g.colorName || '').includes(kw)
      if (hit && m[g.category]) m[g.category].push(g)
    })
    Object.keys(m).forEach((k) => m[k].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)))
    return m
  }, [garments, kw])

  const totalShown = useMemo(() => Object.values(byCat).reduce((n, arr) => n + arr.length, 0), [byCat])
  const sections = useMemo(() => (kw ? CATEGORIES.filter((c) => byCat[c.key].length) : CATEGORIES), [kw, byCat])

  // 点分类 tab → 滚到对应大标题
  const goCat = (key) => {
    setActive(key)
    const el = document.getElementById('cat-' + key)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // 滚动时高亮当前分类
  useEffect(() => {
    const scroller = document.querySelector('.screen')
    if (!scroller) return
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const line = scroller.getBoundingClientRect().top + 96
        let cur = CATEGORIES[0].key
        CATEGORIES.forEach((c) => {
          const el = document.getElementById('cat-' + c.key)
          if (el && el.getBoundingClientRect().top <= line) cur = c.key
        })
        setActive(cur)
      })
    }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      scroller.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const detail = detailId ? garments.find((g) => g.id === detailId) : null

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>我的衣橱</h1>
          <p>
            共 <b>{garments.length}</b> 件 · 拍照或粘贴购物链接就能收进来
          </p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={onAdd}>
          添加
        </button>
      </div>

      <div className="search-row">
        <input className="input search" placeholder="搜名称 / 颜色 / 标签，如：白色、通勤" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="cat-tabs" ref={tabsRef}>
        {CATEGORIES.map((c) => (
          <button key={c.key} className={`cat-tab ${active === c.key ? 'on' : ''}`} onClick={() => goCat(c.key)}>
            {c.name}
          </button>
        ))}
      </div>

      {totalShown === 0 ? (
        <div className="empty">
          <div className="empty-ico">
            <Icon name="hanger" size={26} />
          </div>
          <b>{q ? '没搜到相关单品' : '衣橱还空着'}</b>
          <p>点右上角「添加」，拍照或粘贴淘宝 / 拼多多链接</p>
        </div>
      ) : (
        sections.map((c) => {
          const list = byCat[c.key]
          return (
            <section key={c.key} id={'cat-' + c.key} className="cat-section">
              <div className="cat-head">
                <h3>{c.name}</h3>
                <span className="cat-count">{list.length} 件</span>
              </div>

              {list.length ? (
                <div className="grid-2">
                  {list.map((g) => (
                    <button key={g.id} className="g-card" onClick={() => setDetailId(g.id)}>
                      <div className="g-thumb">
                        <Thumb item={g} />
                      </div>
                      <div className="g-info">
                        <div className="g-name">{g.name}</div>
                        <div className="g-meta">
                          {g.colorName} · {catName(g.category)}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <button className="cat-empty" onClick={onAdd}>
                  这一类还空着，点这里添加 →
                </button>
              )}
            </section>
          )
        })
      )}

      <Sheet
        full
        open={!!detail}
        onClose={() => setDetailId(null)}
        title={detail ? detail.name : ''}
        footer={
          detail && (
            <div className="detail-actions">
              <button
                className="btn btn-primary"
                onClick={() => {
                  onTryOn(detail)
                  setDetailId(null)
                }}
              >
                试穿看看
              </button>
              {detail.buyUrl ? (
                <a className="btn btn-ghost" href={detail.buyUrl} target="_blank" rel="noreferrer">
                  去购买
                </a>
              ) : (
                <button className="btn btn-ghost" onClick={() => { onEdit(detail); setDetailId(null) }}>
                  编辑
                </button>
              )}
              <button
                className="btn btn-danger"
                onClick={() => {
                  if (window.confirm(`确定从衣橱删除「${detail.name}」吗？`)) {
                    onDelete(detail.id)
                    setDetailId(null)
                  }
                }}
              >
                删除
              </button>
            </div>
          )
        }
      >
        {detail && (
          <div className="detail">
            <div className="detail-preview">
              <Thumb item={detail} />
            </div>

            <div className="detail-name">{detail.name}</div>

            <div className="detail-tags">
              <span className="pill">{catName(detail.category)}</span>
              <span className="pill">{detail.colorName}</span>
              <span className="pill">正式度 {detail.formality}/5</span>
              <span className="pill">{['', '薄款', '适中', '厚款'][detail.warmth] || '适中'}</span>
              <span className="pill">{STYLES.find((s) => s.key === detail.style)?.name || '日常'}</span>
              {detail.price > 0 && <span className="pill">¥{detail.price}</span>}
            </div>

            {(detail.tags || []).length > 0 && (
              <div className="detail-tags">
                {detail.tags.map((t) => (
                  <span key={t} className="tag">
                    #{t}
                  </span>
                ))}
              </div>
            )}

            <div className="muted small">
              来源：{PLATFORMS[detail.source]?.name || '手动'}
              {detail.note ? ` · ${detail.note}` : ''}
            </div>

            <div className="card">
              <div className="card-title">这件怎么搭</div>
              <div className="muted small">
                点下方「试穿看看」，虚拟形象会立刻穿上它；再回搭配页换场景，就能看到完整效果图。
              </div>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}
