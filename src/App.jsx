import { useEffect, useMemo, useRef, useState } from 'react'
import { loadState, saveState, freshState, clearState, uid } from './lib'
import { SUBTYPES } from './data'
import Wardrobe from './Wardrobe'
import Stylist from './Stylist'
import AvatarPage from './AvatarPage'
import Outfits from './Outfits'
import AddGarment from './AddGarment'
import Icon from './icons'

const TABS = [
  { key: 'wardrobe', label: '衣橱', icon: 'hanger' },
  { key: 'stylist', label: '搭配', icon: 'sparkle' },
  { key: 'avatar', label: '形象', icon: 'user' },
  { key: 'outfits', label: '方案', icon: 'bookmark' },
]

const SUBTYPE_RULES = [
  [/连衣裙|长裙|礼服|吊带裙|茶歇裙|小黑裙/, 'dress'],
  [/半身裙|半裙|A字裙|百褶裙/, 'aline'],
  [/西裤|直筒裤|阔腿裤/, 'trousers'],
  [/牛仔裤/, 'jeans'],
  [/短裤/, 'shorts'],
  [/西装/, 'blazer'],
  [/风衣/, 'trench'],
  [/开衫/, 'cardigan'],
  [/大衣|羽绒/, 'coat'],
  [/高跟鞋|尖头|细跟/, 'heels'],
  [/运动鞋|小白鞋|老爹鞋/, 'sneakers'],
  [/乐福鞋/, 'loafer'],
  [/靴/, 'boots'],
  [/棒球帽|鸭舌帽/, 'cap'],
  [/草编|宽檐|渔夫帽/, 'wide'],
  [/贝雷帽/, 'beret'],
  [/托特/, 'tote'],
  [/斜挎|小方包|链条/, 'crossbody'],
  [/项链/, 'necklace'],
  [/丝巾|围巾/, 'scarf'],
  [/墨镜/, 'glasses'],
  [/衬衫/, 'shirt'],
  [/针织|毛衣/, 'knit'],
  [/卫衣/, 'hoodie'],
  [/T恤|短袖/, 'tee'],
]

function guessSubtype(name, category) {
  const hit = SUBTYPE_RULES.find(([re]) => re.test(name || ''))
  return hit ? hit[1] : SUBTYPES[category]?.[0]?.key || 'tee'
}

export default function App() {
  const [state, setState] = useState(loadState)
  const [tab, setTab] = useState('wardrobe')
  const [addOpen, setAddOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [toastMsg, setToastMsg] = useState('')
  const [trial, setTrial] = useState({ scene: 'commute', slots: {}, alts: [], altIdx: 0 })
  const timer = useRef(null)

  const toast = (msg) => {
    setToastMsg(msg)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToastMsg(''), 2400)
  }

  useEffect(() => {
    if (!saveState(state)) toast('本地存储空间不足，建议少上传几张图片')
  }, [state])

  const update = (fn) => setState((s) => fn(s))

  const addGarment = (g) =>
    update((s) => ({
      ...s,
      garments: [g, ...s.garments.filter((x) => x.id !== g.id)],
    }))

  const deleteGarment = (id) => {
    update((s) => ({ ...s, garments: s.garments.filter((g) => g.id !== id) }))
    setTrial((t) => {
      const slots = { ...t.slots }
      Object.keys(slots).forEach((k) => {
        if (slots[k] === id) delete slots[k]
      })
      return { ...t, slots }
    })
  }

  const setAvatar = (patch) => update((s) => ({ ...s, avatar: { ...s.avatar, ...patch } }))

  const saveOutfit = (o) => {
    update((s) => ({ ...s, outfits: [o, ...s.outfits].slice(0, 30) }))
    toast('方案已保存到「我的方案」')
  }

  const removeOutfit = (id) => update((s) => ({ ...s, outfits: s.outfits.filter((o) => o.id !== id) }))

  const applyOutfit = (o) => {
    setTrial({ scene: o.scene, slots: { ...o.slots }, alts: [], altIdx: 0 })
    setTab('stylist')
    toast('已载入这套方案，可继续调整')
  }

  const tryOnItem = (item) => {
    setTrial((t) => {
      const slots = { ...t.slots }
      if (item.category === 'onepiece') {
        delete slots.top
        delete slots.pants
        delete slots.skirt
      } else if (['top', 'pants', 'skirt'].includes(item.category)) {
        delete slots.onepiece
      }
      if (item.category === 'pants') delete slots.skirt
      if (item.category === 'skirt') delete slots.pants
      slots[item.category] = item.id
      return { ...t, slots, alts: [], altIdx: 0 }
    })
    setTab('stylist')
    toast(`已穿上「${item.name}」，看看效果`)
  }

  const addCatalog = (p) => {
    const subtype = p.subtype || guessSubtype(p.name, p.category)
    addGarment({
      id: uid('g'),
      name: p.name,
      category: p.category,
      subtype,
      color: p.color,
      colorName: p.colorName,
      pattern: 'solid',
      formality: { heels: 5, blazer: 4, gown: 5, trousers: 4 }[subtype] || 3,
      warmth: 1,
      tags: p.tags || [],
      style: 'smart',
      photo: null,
      source: p.platform || 'taobao',
      price: p.price || 0,
      buyUrl: p.url || '',
      note: '来自搭配推荐',
      createdAt: Date.now(),
    })
    toast(`「${p.name}」已加入衣橱`)
  }

  const resetDemo = () => {
    if (!window.confirm('恢复为初始示例数据？你添加的衣服、照片和方案会被清空。')) return
    clearState()
    setState(freshState())
    setTrial({ scene: 'commute', slots: {}, alts: [], altIdx: 0 })
    toast('已恢复示例数据')
  }

  const switchTab = (k) => {
    setTab(k)
    const scroller = document.querySelector('.screen')
    if (scroller) scroller.scrollTo({ top: 0 })
  }

  const trialItems = useMemo(() => {
    const m = {}
    Object.entries(trial.slots || {}).forEach(([k, id]) => {
      const g = state.garments.find((x) => x.id === id)
      if (g) m[k] = g
    })
    return m
  }, [trial.slots, state.garments])

  return (
    <div className="app">
      <main className="screen">
        {tab === 'wardrobe' && (
          <Wardrobe
            garments={state.garments}
            onAdd={() => setAddOpen(true)}
            onDelete={deleteGarment}
            onTryOn={tryOnItem}
            onEdit={(g) => setEditing(g)}
          />
        )}
        {tab === 'stylist' && (
          <Stylist state={state} trial={trial} setTrial={setTrial} toast={toast} onSaveOutfit={saveOutfit} onAddCatalog={addCatalog} />
        )}
        {tab === 'avatar' && (
          <AvatarPage avatar={state.avatar} setAvatar={setAvatar} onReset={resetDemo} previewItems={trialItems} toast={toast} />
        )}
        {tab === 'outfits' && (
          <Outfits outfits={state.outfits} garments={state.garments} avatar={state.avatar} onRemove={removeOutfit} onApply={applyOutfit} />
        )}
      </main>

      <nav className="tabbar">
        {TABS.map((t) => (
          <button key={t.key} className={`tab ${tab === t.key ? 'on' : ''}`} onClick={() => switchTab(t.key)}>
            <span className="tab-ico">
              <Icon name={t.icon} size={22} />
            </span>
            <span className="tab-label">{t.label}</span>
            {t.key === 'wardrobe' && state.garments.length > 0 && <i className="tab-dot">{state.garments.length}</i>}
          </button>
        ))}
      </nav>

      <AddGarment
        open={addOpen || !!editing}
        initial={editing}
        onClose={() => {
          setAddOpen(false)
          setEditing(null)
        }}
        onSave={(g) => {
          addGarment(g)
          toast(editing ? '修改已保存' : `「${g.name}」已存入衣橱`)
        }}
      />

      <div className={`toast ${toastMsg ? 'show' : ''}`}>{toastMsg}</div>
    </div>
  )
}
