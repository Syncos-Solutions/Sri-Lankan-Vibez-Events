'use client'
// src/components/admin/ItemList.tsx

import type { CardItem } from '@/types'

const TYPE_COLORS: Record<string, string> = {
  blog:            '#eb5a02',
  portrait:        '#9333ea',
  video:           '#dc2626',
  gallery:         '#2563eb',
  story:           '#7c3aed',
  doc:             '#059669',
  pinterest_video: '#e60023',
}

interface Props {
  items: CardItem[]
  onEdit: (item: CardItem) => void
  onDelete: (id: string) => void
}

export default function ItemList({ items, onEdit, onDelete }: Props) {
  if (items.length === 0) {
    return <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '20px 0' }}>No cards yet — click "+ Add Card"</p>
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {items.map((item, idx) => (
        <div
          key={item.id}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 8, padding: '10px 12px',
          }}
        >
          {/* Order number */}
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.2)', width: 18, flexShrink: 0, textAlign: 'center' }}>{idx + 1}</span>

          {/* Type badge */}
          <span style={{
            fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em',
            padding: '2px 7px', borderRadius: 4, flexShrink: 0,
            background: `${TYPE_COLORS[item.type]}22`,
            color: TYPE_COLORS[item.type] ?? '#888',
            border: `1px solid ${TYPE_COLORS[item.type] ?? '#888'}44`,
          }}>{item.type.replace('_', ' ')}</span>

          {/* Title */}
          <span style={{ flex: 1, fontSize: 13, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {item.title}
          </span>

          {/* Actions */}
          <button
            onClick={() => onEdit(item)}
            style={{ background: 'none', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: 11, padding: '3px 8px', borderRadius: 5, fontFamily: 'var(--font-dm-sans)', flexShrink: 0 }}
            onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.4)')}
          >Edit</button>
          <button
            onClick={() => { if (confirm('Delete this card?')) onDelete(item.id) }}
            style={{ background: 'none', border: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.3)', cursor: 'pointer', fontSize: 11, padding: '3px 8px', borderRadius: 5, fontFamily: 'var(--font-dm-sans)', flexShrink: 0 }}
            onMouseEnter={e => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.4)' }}
            onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.3)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)' }}
          >Delete</button>
        </div>
      ))}
    </div>
  )
}
