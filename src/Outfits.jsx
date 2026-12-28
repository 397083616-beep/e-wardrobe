import Stage from './Stage'
import { getScene } from './recommend'
import { BODY_TYPES, calcBodyType, catName } from './data'
import Icon from './icons'

export default function Outfits({ outfits, garments, avatar, onRemove, onApply }) {
  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>我的方案</h1>
          <p>
            已收藏 <b>{outfits.length}</b> 套搭配，随时回看效果图
          </p>
        </div>
      </div>

      {outfits.length === 0 ? (
        <div className="empty">
          <div className="empty-ico">
            <Icon name="bookmark" size={26} />
          </div>
          <b>还没有收藏的搭配方案</b>
          <p>去「搭配」页选一个场景，让 AI 给你搭一套，然后点「保存方案」</p>
        </div>
      ) : (
        <div className="outfit-list">
          {outfits.map((o) => {
            const items = {}
            Object.entries(o.slots || {}).forEach(([k, id]) => {
              const g = garments.find((x) => x.id === id)
              if (g) items[k] = g
            })
            const scene = getScene(o.scene)
            const body = BODY_TYPES[calcBodyType(avatar)]?.name
            return (
              <div key={o.id} className="outfit-card">
                <div className="outfit-stage">
                  <Stage sceneKey={o.scene} avatar={avatar} items={items} caption={o.name} />
                </div>
                <div className="outfit-info">
                  <div className="outfit-title">{o.name}</div>
                  <div className="muted small">
                    {scene.name} · {new Date(o.createdAt).toLocaleDateString('zh-CN')} · 体型 {body}
                  </div>
                  <div className="outfit-items">
                    {Object.values(items).map((g) => (
                      <span key={g.id} className="pill pill-sm">
                        {catName(g.category)} · {g.name}
                      </span>
                    ))}
                  </div>
                  <div className="detail-actions">
                    <button className="btn btn-primary btn-sm" onClick={() => onApply(o)}>
                      再试一次
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={() => onRemove(o.id)}>
                      删除
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
