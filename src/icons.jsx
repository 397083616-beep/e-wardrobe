// 单色线性图标（currentColor），统一黑白灰 / 橄榄绿配色
export default function Icon({ name, size = 22, className = '', strokeWidth = 1.7 }) {
  const p = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': 'true',
  }
  switch (name) {
    case 'hanger':
      return (
        <svg {...p}>
          <path d="M9.9 6.1a2.2 2.2 0 1 1 3.3 2v2" />
          <path d="M12 10.1 4.4 15a1.7 1.7 0 0 0 .9 3.1h13.4a1.7 1.7 0 0 0 .9-3.1L12 10.1Z" />
        </svg>
      )
    case 'sparkle':
      return (
        <svg {...p}>
          <path d="M11.4 3.6l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4L5.4 9.6l4.4-1.6 1.6-4.4Z" />
          <path d="M17.8 14.6l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />
        </svg>
      )
    case 'user':
      return (
        <svg {...p}>
          <circle cx="12" cy="8.2" r="3.6" />
          <path d="M4.8 20c0-3.4 3.2-5.4 7.2-5.4s7.2 2 7.2 5.4" />
        </svg>
      )
    case 'bookmark':
      return (
        <svg {...p}>
          <path d="M7 4.5h10a1 1 0 0 1 1 1V20l-6-3.6L6 20V5.5a1 1 0 0 1 1-1Z" />
        </svg>
      )
    case 'camera':
      return (
        <svg {...p}>
          <rect x="3.4" y="7" width="17.2" height="12.4" rx="3" />
          <circle cx="12" cy="13.2" r="3.3" />
          <path d="M9 7l1-2.4h4L15 7" />
        </svg>
      )
    case 'plus':
      return (
        <svg {...p}>
          <path d="M12 5.5v13M5.5 12h13" />
        </svg>
      )
    case 'close':
      return (
        <svg {...p}>
          <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
        </svg>
      )
    case 'back':
      return (
        <svg {...p}>
          <path d="M14.5 6l-6 6 6 6" />
        </svg>
      )
    case 'chevron':
      return (
        <svg {...p}>
          <path d="M9.5 6l6 6-6 6" />
        </svg>
      )
    case 'search':
      return (
        <svg {...p}>
          <circle cx="11" cy="11" r="6.2" />
          <path d="M15.6 15.6L20 20" />
        </svg>
      )
    case 'external':
      return (
        <svg {...p}>
          <path d="M14 5h5v5" />
          <path d="M19 5l-7.6 7.6" />
          <path d="M18 14v4.4a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 18.4V7.6A1.6 1.6 0 0 1 5.6 6H10" />
        </svg>
      )
    case 'check':
      return (
        <svg {...p}>
          <path d="M5 12.5l4.5 4.5L19 6.5" />
        </svg>
      )
    case 'alert':
      return (
        <svg {...p}>
          <path d="M12 6.5v7.2" />
          <circle cx="12" cy="17.8" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'download':
      return (
        <svg {...p}>
          <path d="M12 4v10.5" />
          <path d="M7.6 10.6L12 15l4.4-4.4" />
          <path d="M5 19.4h14" />
        </svg>
      )
    case 'refresh':
      return (
        <svg {...p}>
          <path d="M19.4 12a7.4 7.4 0 1 1-2.3-5.4" />
          <path d="M19.4 4.8V10h-5.1" />
        </svg>
      )
    case 'trash':
      return (
        <svg {...p}>
          <path d="M5 7h14" />
          <path d="M9.4 7V4.9h5.2V7" />
          <path d="M7 7l.8 12.1h8.4L17 7" />
        </svg>
      )
    case 'edit':
      return (
        <svg {...p}>
          <path d="M4.6 19.4h4l9.9-9.9-4-4-9.9 9.9v4Z" />
          <path d="M13.4 6.5l4 4" />
        </svg>
      )
    default:
      return null
  }
}
