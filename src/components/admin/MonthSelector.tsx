'use client'
// src/components/admin/MonthSelector.tsx

import { useState } from 'react'
import type { TimelineMonth } from '@/types'

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December']

interface Props {
  months: TimelineMonth[]
  activeId: string | null
  onSelect: (id: string) => void
  onAdd: (name: string, year: number) => void
  onDelete: (id: string) => void
}

export default function MonthSelector({ months, activeId, onSelect, onAdd, onDelete }: Props) {
  const [name, setName]   = useState(MONTH_NAMES[new Date().getMonth()])
  const [year, setYear]   = useState(new Date().getFullYear())

  return (
    <div>
      {/* Existing months */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
        {months.length === 0 && <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '12px 0' }}>No months yet</p>}
        {months.map(m => (
          <div
            key={m.id}
            onClick={() => onSelect(m.id)}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '9px 12px', borderRadius: 8, cursor: 'pointer',
              background: activeId === m.id ? 'rgba(235,90,2,0.12)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${activeId === m.id ? 'rgba(235,90,2,0.4)' : 'rgba(255,255,255,0.06)'}`,
              transition: 'all 0.15s',
            }}
          >
            <div>
              <span style={{ fontSize: 13, fontWeight: 600, color: activeId === m.id ? '#eb5a02' : '#fff' }}>{m.name}</span>
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', marginLeft: 6 }}>{m.year}</span>
              <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)', marginLeft: 6 }}>{m.columns.length} col{m.columns.length !== 1 ? 's' : ''}</span>
            </div>
            <button
              onClick={e => { e.stopPropagation(); onDelete(m.id) }}
              style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.25)', cursor: 'pointer', fontSize: 14, padding: '2px 6px', borderRadius: 4 }}
              onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.25)')}
            >✕</button>
          </div>
        ))}
      </div>

      {/* Add month */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 14 }}>
        <p style={{ fontSize: 11, fontWeight: 600, color: 'rgba(255,255,255,0.35)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Add month</p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <select
            value={name}
            onChange={e => setName(e.target.value)}
            style={selectStyle}
          >
            {MONTH_NAMES.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <input
            type="number"
            value={year}
            onChange={e => setYear(Number(e.target.value))}
            style={{ ...inputStyle, width: 90 }}
          />
        </div>
        <button
          onClick={() => onAdd(name, year)}
          style={addBtnStyle}
        >+ Add Month</button>
      </div>
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  background: '#1a1a1a', border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 7, padding: '8px 10px', fontSize: 13,
  color: '#fff', outline: 'none', width: '100%',
  fontFamily: 'var(--font-dm-sans)',
}
const selectStyle: React.CSSProperties = { ...inputStyle, flex: 1, appearance: 'none', cursor: 'pointer' }
const addBtnStyle: React.CSSProperties = {
  width: '100%', background: 'rgba(235,90,2,0.15)',
  color: '#eb5a02', border: '1px solid rgba(235,90,2,0.3)',
  borderRadius: 7, padding: '8px 0', fontSize: 13, fontWeight: 600,
  fontFamily: 'var(--font-dm-sans)', cursor: 'pointer',
}
