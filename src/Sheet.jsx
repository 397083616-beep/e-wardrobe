// 弹层：默认底部弹出；full 为整屏详情页（避免被底部导航遮挡）
import Icon from './icons'

export default function Sheet({ open, onClose, title, children, footer, full = false }) {
  if (!open) return null
  return (
    <div className={`sheet-mask ${full ? 'is-full' : ''}`} onClick={onClose}>
      <div className={`sheet ${full ? 'full' : ''}`} onClick={(e) => e.stopPropagation()}>
        {!full && <div className="sheet-bar" />}
        <div className="sheet-head">
          {full ? (
            <button className="icon-btn" onClick={onClose} aria-label="返回">
              <Icon name="back" size={22} />
            </button>
          ) : null}
          <span className="sheet-title">{title}</span>
          {!full && (
            <button className="icon-btn" onClick={onClose} aria-label="关闭">
              <Icon name="close" size={18} />
            </button>
          )}
        </div>
        <div className="sheet-body">{children}</div>
        {footer && <div className="sheet-foot">{footer}</div>}
      </div>
    </div>
  )
}
