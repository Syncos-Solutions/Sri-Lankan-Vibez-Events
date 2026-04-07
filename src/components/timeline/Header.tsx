'use client'
// src/components/timeline/Header.tsx

import { useState, useEffect } from 'react'
import type { MotionValue } from 'framer-motion'
import type { TimelineMonth } from '@/types'

interface Props {
  isDark: boolean
  onToggleTheme: () => void
  months: TimelineMonth[]
  getMonthOffsets: () => { month: string; x: number }[]
  scrollTo: (x: number) => void
  springX: MotionValue<number>
}

export default function Header({ isDark, onToggleTheme, months, getMonthOffsets, scrollTo, springX }: Props) {
  const [activeMonth, setActiveMonth] = useState(months[0]?.name ?? '')

  useEffect(() => {
    return springX.on('change', v => {
      const offsets = getMonthOffsets()
      for (let i = offsets.length - 1; i >= 0; i--) {
        if (v >= offsets[i].x - 60) { setActiveMonth(offsets[i].month); break }
      }
    })
  }, [springX, getMonthOffsets])

  function jumpTo(monthName: string) {
    const offsets = getMonthOffsets()
    const found = offsets.find(o => o.month === monthName)
    if (found) scrollTo(Math.max(0, found.x - 28))
    setActiveMonth(monthName)
  }

  const bg     = isDark ? '#000000' : '#ffffff'
  // FIX 4: text always visible — black on white, white on black
  const text   = isDark ? '#ffffff' : '#000000'
  const muted  = isDark ? 'rgba(255,255,255,0.40)' : 'rgba(0,0,0,0.42)'
  const border = isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.12)'

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between header-border"
      style={{ height: 90, padding: '0 20px', background: bg, transition: 'background 0.3s' }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 flex-shrink-0 min-w-0">
        <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0 text-white"
             style={{ background: '#eb5a02', fontFamily: 'var(--font-playfair)' }}>SV</div>
        <div className="min-w-0">
          <div className="font-bold leading-tight" style={{ fontFamily: 'var(--font-playfair)', fontSize: 18, color: text, whiteSpace: 'nowrap' }}>
            Sri Lankan <span style={{ color: '#eb5a02' }}>Vibez</span>
          </div>
          <div className="hidden sm:block" style={{ fontSize: 10, color: muted, letterSpacing: '0.08em', marginTop: 1 }}>
            Where every moment tells a story
          </div>
        </div>
      </div>

      {/* Month pills */}
      <nav className="hidden md:flex items-center gap-1 overflow-x-auto flex-1 mx-6" style={{ scrollbarWidth: 'none', maxWidth: 560 }}>
        {months.map(m => {
          const active = activeMonth === m.name
          return (
            <button key={m.id} onClick={() => jumpTo(m.name)}
              className="flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
              style={{
                background: active ? '#eb5a02' : 'transparent',
                color: active ? '#fff' : muted,
                border: `1px solid ${active ? '#eb5a02' : border}`,
                cursor: 'pointer',
              }}>
              {m.name.slice(0, 3)}
            </button>
          )
        })}
      </nav>

      {/* Theme toggle */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <span style={{ fontSize: 12, color: muted }}>{isDark ? '🌙' : '☀️'}</span>
        <button onClick={onToggleTheme} aria-label="Toggle light/dark"
          style={{ position: 'relative', width: 44, height: 24, borderRadius: 12, background: isDark ? 'rgba(235,90,2,0.15)' : 'rgba(235,90,2,0.12)', border: `1px solid ${border}`, cursor: 'pointer', flexShrink: 0 }}>
          <span style={{
            position: 'absolute', top: 3, left: 3, width: 18, height: 18, borderRadius: '50%',
            background: '#eb5a02', display: 'block',
            transform: isDark ? 'translateX(0)' : 'translateX(20px)',
            transition: 'transform 0.3s ease',
          }} />
        </button>
      </div>
    </header>
  )
}
