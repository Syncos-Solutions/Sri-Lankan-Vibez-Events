'use client'
// src/components/timeline/TimelineClient.tsx
// FIX 1: popups work (drag vs click)
// FIX 4: theme backgrounds correct
// FIX 6: mobile — horizontal scroll on stage, vertical scroll inside columns
// FIX 7: empty state shown when no months exist yet
// FIX 8: auto-refresh from Supabase so admin changes appear without manual reload

import { useRef, useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import type { TimelineMonth, CardItem } from '@/types'
import Header from './Header'
import MonthRail from './MonthRail'
import TimelineColumn from './TimelineColumn'
import ModalRouter from '../modals/ModalRouter'

interface Props { months: TimelineMonth[] }

const HEADER_H  = 90
const RAIL_H    = 46
const TOTAL_TOP = HEADER_H + RAIL_H
const COL_W     = 260
const COL_GAP   = 20
const PAD_L     = 28

// How often to poll for new data (ms). 30 seconds is polite.
const POLL_INTERVAL = 30_000

export default function TimelineClient({ months: initialMonths }: Props) {
  const router    = useRouter()
  const trackRef  = useRef<HTMLDivElement>(null)
  const stageRef  = useRef<HTMLDivElement>(null)
  const maxRef    = useRef(0)

  const [months,     setMonths]     = useState<TimelineMonth[]>(initialMonths)
  const [isDark,     setIsDark]     = useState(true)
  const [isDragging, setIsDragging] = useState(false)
  const [activeItem, setActiveItem] = useState<CardItem | null>(null)

  // Spring scroll
  const rawX    = useMotionValue(0)
  const springX = useSpring(rawX, { stiffness: 200, damping: 35, mass: 0.8 })

  const clamp    = useCallback((v: number) => Math.max(0, Math.min(v, maxRef.current)), [])
  const scrollBy = useCallback((delta: number) => rawX.set(clamp(rawX.get() + delta)), [rawX, clamp])
  const scrollTo = useCallback((x: number) => rawX.set(clamp(x)), [rawX, clamp])

  // ── Poll for updates from Supabase ──────────────────────────────────────────
  // We call router.refresh() which re-runs the server component (page.tsx) and
  // passes fresh months down. Then we sync our local state.
  useEffect(() => {
    const id = setInterval(() => {
      router.refresh()
    }, POLL_INTERVAL)
    return () => clearInterval(id)
  }, [router])

  // When Next.js re-renders the server component it passes new props here.
  useEffect(() => {
    setMonths(initialMonths)
  }, [initialMonths])

  // Measure track width
  useEffect(() => {
    function measure() {
      if (!trackRef.current || !stageRef.current) return
      maxRef.current = Math.max(0, trackRef.current.scrollWidth - stageRef.current.clientWidth)
    }
    const t = setTimeout(measure, 150)
    window.addEventListener('resize', measure)
    return () => { clearTimeout(t); window.removeEventListener('resize', measure) }
  }, [months])

  // Apply spring to track translateX
  useEffect(() => {
    return springX.on('change', v => {
      if (trackRef.current) trackRef.current.style.transform = `translateX(${-v}px)`
    })
  }, [springX])

  // Wheel → horizontal
  useEffect(() => {
    function onWheel(e: WheelEvent) {
      e.preventDefault()
      scrollBy(e.deltaY + e.deltaX)
    }
    const el = stageRef.current
    if (!el) return
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [scrollBy])

  // FIX 6: Touch — detect horizontal vs vertical intent
  const touchRef = useRef({ x: 0, y: 0, decided: false, horizontal: false })
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    touchRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, decided: false, horizontal: false }
  }, [])
  const onTouchMove = useCallback((e: React.TouchEvent) => {
    const t = touchRef.current
    const dx = Math.abs(e.touches[0].clientX - t.x)
    const dy = Math.abs(e.touches[0].clientY - t.y)
    if (!t.decided && (dx > 5 || dy > 5)) {
      t.horizontal = dx > dy
      t.decided = true
    }
    if (t.decided && t.horizontal) {
      const moveDx = t.x - e.touches[0].clientX
      scrollBy(moveDx * 1.5)
      t.x = e.touches[0].clientX
      t.y = e.touches[0].clientY
    }
  }, [scrollBy])

  // Mouse drag
  const dragRef = useRef({ active: false, startX: 0, startScroll: 0 })
  const onMouseDown = useCallback((e: React.MouseEvent) => {
    dragRef.current = { active: true, startX: e.clientX, startScroll: rawX.get() }
    setIsDragging(true)
  }, [rawX])
  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragRef.current.active) return
    rawX.set(clamp(dragRef.current.startScroll - (e.clientX - dragRef.current.startX)))
  }, [rawX, clamp])
  const onMouseUp = useCallback(() => {
    dragRef.current.active = false
    setIsDragging(false)
  }, [])

  // FIX 4: apply theme to <html>
  useEffect(() => {
    document.documentElement.classList.toggle('light', !isDark)
    document.documentElement.style.background = isDark ? '#000000' : '#ffffff'
  }, [isDark])

  // Month nav offsets computed from column counts
  const getMonthOffsets = useCallback(() => {
    let x = PAD_L
    return months.map(m => {
      const start = x
      x += m.columns.length * (COL_W + COL_GAP)
      return { month: m.name, x: start }
    })
  }, [months])

  const bg = isDark ? '#000000' : '#ffffff'

  // ── Empty state ─────────────────────────────────────────────────────────────
  if (months.length === 0) {
    return (
      <div style={{ minHeight: '100vh', background: bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, transition: 'background 0.3s' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#eb5a02', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 22, color: '#fff', fontFamily: 'var(--font-playfair)' }}>SV</div>
        <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: 28, fontWeight: 700, color: isDark ? '#fff' : '#000', textAlign: 'center', margin: 0 }}>
          Sri Lankan <span style={{ color: '#eb5a02' }}>Vibez</span>
        </h1>
        <p style={{ fontSize: 14, color: isDark ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.45)', textAlign: 'center', maxWidth: 360, lineHeight: 1.6, margin: 0 }}>
          No content yet. Head to the{' '}
          <a href="/admin/events" style={{ color: '#eb5a02', textDecoration: 'none', fontWeight: 600 }}>admin panel</a>
          {' '}to add months, columns and cards.
        </p>
        <button
          onClick={() => setIsDark(d => !d)}
          style={{ marginTop: 8, fontSize: 12, padding: '6px 16px', borderRadius: 20, border: `1px solid ${isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.15)'}`, background: 'transparent', color: isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)', cursor: 'pointer' }}
        >
          {isDark ? '☀️ Light mode' : '🌙 Dark mode'}
        </button>
      </div>
    )
  }

  return (
    <div style={{ background: bg, transition: 'background 0.3s' }}>
      <Header
        isDark={isDark}
        onToggleTheme={() => setIsDark(d => !d)}
        months={months}
        getMonthOffsets={getMonthOffsets}
        scrollTo={scrollTo}
        springX={springX}
      />

      <MonthRail months={months} springX={springX} topOffset={HEADER_H} isDark={isDark} />

      {/* Scroll stage */}
      <div
        ref={stageRef}
        className="fixed left-0 right-0 overflow-hidden no-select"
        style={{
          top: TOTAL_TOP,
          bottom: 0,
          cursor: isDragging ? 'grabbing' : 'grab',
          background: bg,
          transition: 'background 0.3s',
          touchAction: 'pan-y',
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        <div
          ref={trackRef}
          className="absolute top-0 left-0 flex items-start h-full will-change-transform"
          style={{ paddingLeft: PAD_L, paddingRight: PAD_L, paddingTop: 24, paddingBottom: 60, gap: COL_GAP }}
        >
          {months.map(month =>
            month.columns.map(col => (
              <TimelineColumn
                key={col.id}
                column={col}
                isDark={isDark}
                onItemClick={setActiveItem}
              />
            ))
          )}
        </div>
      </div>

      <ScrollHint isDark={isDark} />

      {activeItem && (
        <ModalRouter item={activeItem} onClose={() => setActiveItem(null)} isDark={isDark} />
      )}
    </div>
  )
}

function ScrollHint({ isDark }: { isDark: boolean }) {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const hide = () => setVisible(false)
    window.addEventListener('wheel',     hide, { once: true, passive: true })
    window.addEventListener('touchmove', hide, { once: true, passive: true })
    const t = setTimeout(hide, 6000)
    return () => { window.removeEventListener('wheel', hide); window.removeEventListener('touchmove', hide); clearTimeout(t) }
  }, [])
  if (!visible) return null
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium"
      style={{
        background: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)',
        border: `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)'}`,
        color: isDark ? 'rgba(255,255,255,0.50)' : 'rgba(0,0,0,0.50)',
      }}
    >
      <span>Scroll or drag to explore</span>
      <motion.span animate={{ x: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.1 }}>→</motion.span>
    </motion.div>
  )
}