'use client'
// src/components/admin/ColumnManager.tsx

import { useState } from 'react'
import type { TimelineColumn } from '@/types'

interface Props {
  columns: TimelineColumn[]
  activeId: string | null
  onSelect: (id: string) => void
  onAdd: (title: string) => void
  onDelete: (id: string) => void
  onRename: (id: string, title: string) => void
}

export default function ColumnManager({ columns, activeId, onSelect, onAdd, onDelete, onRename }: Props) {
  const [newTitle, setNewTitle]   = useState('')
  const [editing, setEditing]     = useState<string | null>(null)
  const [editVal, setEditVal]     = useState('')

  function startEdit(col: TimelineColumn) {
    setEditing(col.id); setEditVal(col.title)
  }
  function commitEdit(id: string) {
    if (editVal.trim()) onRename(id, editVal.trim())
    setEditing(null)
  }

  return (
    <div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
        {columns.length === 0 && <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '12px 0' }}>No columns yet</p>}
        {columns.map(col => (
          <div
            key={col.id}
            onClick={() => onSelect(col.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '9px 12px', borderRadius: 8, cursor: 'pointer',
              background: activeId === col.id ? 'rgba(235,90,2,0.12)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${activeId === col.id ? 'rgba(235,90,2,0.4)' : 'rgba(255,255,255,0.06)'}`,
            }}
          >
            {editing === col.id ? (
              <input
                autoFocus
                value={editVal}
                onChange={e => setEditVal(e.target.value)}
                onBlur={() => commitEdit(col.id)}
                onKeyDown={e => { if (e.key === 'Enter') commitEdit(col.id); if (e.key === 'Escape') setEditing(null) }}
                onClick={e => e.stopPropagation()}
                style={{ flex: 1, background: '#1a1a1a', border: '1px solid rgba(235,90,2,0.5)', borderRadius: 5, padding: '4px 8px', fontSize: 13, color: '#fff', outline: 'none', fontFamily: 'var(--font-dm-sans)' }}
              />
            ) : (
              <span style={{ flex: 1, fontSize: 13, fontWeight: 500, color: activeId === col.id ? '#eb5a02' : '#fff' }}>
                {col.title}
                <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', marginLeft: 6 }}>{col.items.length} cards</span>
              </span>
            )}
            <button onClick={e => { e.stopPropagation(); startEdit(col) }} style={iconBtn}>✏</button>
            <button onClick={e => { e.stopPropagation(); onDelete(col.id) }} style={iconBtn}
              onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.25)')}
            >✕</button>
          </div>
        ))}
      </div>

      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 14 }}>
        <p style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Add column</p>
        <div style={{ display: 'flex', gap: 8 }}>
          <input
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            placeholder="Column title…"
            onKeyDown={e => { if (e.key === 'Enter' && newTitle.trim()) { onAdd(newTitle.trim()); setNewTitle('') }}}
            style={{ flex: 1, background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 7, padding: '8px 10px', fontSize: 13, color: '#fff', outline: 'none', fontFamily: 'var(--font-dm-sans)' }}
          />
          <button
            onClick={() => { if (newTitle.trim()) { onAdd(newTitle.trim()); setNewTitle('') }}}
            style={{ background: '#eb5a02', color: '#fff', border: 'none', borderRadius: 7, padding: '8px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-dm-sans)', flexShrink: 0 }}
          >Add</button>
        </div>
      </div>
    </div>
  )
}

const iconBtn: React.CSSProperties = {
  background: 'none', border: 'none', color: 'rgba(255,255,255,0.25)',
  cursor: 'pointer', fontSize: 13, padding: '2px 5px', borderRadius: 4,
  transition: 'color 0.15s',
}
