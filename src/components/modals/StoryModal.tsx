'use client'
// src/components/modals/StoryModal.tsx

import { useState, useEffect, useRef, useCallback } from 'react'
import SafeImage from '@/components/ui/SafeImage'
import type { CardItem } from '@/types'

const SLIDE_MS = 7000

interface Props { item: CardItem; onClose: () => void }

export default function StoryModal({ item, onClose }: Props) {
  const slides    = item.slides ?? []
  const [cur, setCur]       = useState(0)
  const [paused, setPaused] = useState(false)
  const timerRef  = useRef<ReturnType<typeof setTimeout> | null>(null)
  const elapsed   = useRef(0)
  const startedAt = useRef(Date.now())
  const barRefs   = useRef<(HTMLDivElement | null)[]>([])

  const goTo = useCallback((idx: number) => {
    if (idx >= slides.length) { onClose(); return }
    if (idx < 0) return
    elapsed.current = 0
    startedAt.current = Date.now()
    setCur(idx)
  }, [slides.length, onClose])

  const goNext = useCallback(() => goTo(cur + 1), [cur, goTo])
  const goPrev = useCallback(() => goTo(Math.max(0, cur - 1)), [cur, goTo])

  useEffect(() => {
    if (paused) return
    if (timerRef.current) clearTimeout(timerRef.current)
    const remaining = SLIDE_MS - elapsed.current
    timerRef.current = setTimeout(goNext, remaining)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [cur, paused, goNext])

  useEffect(() => {
    barRefs.current.forEach((el, i) => {
      if (!el) return
      if (i < cur) { el.style.animation = 'none'; el.style.width = '100%'; return }
      if (i > cur) { el.style.animation = 'none'; el.style.width = '0%'; return }
      el.style.animation = 'none'
      void el.offsetWidth
      el.style.width = '0%'
      el.style.animation = `story-progress ${SLIDE_MS}ms linear forwards`
      el.style.animationPlayState = paused ? 'paused' : 'running'
    })
  }, [cur, paused])

  function onHoldStart() {
    elapsed.current = Date.now() - startedAt.current
    if (timerRef.current) clearTimeout(timerRef.current)
    setPaused(true)
  }
  function onHoldEnd() {
    startedAt.current = Date.now() - elapsed.current
    setPaused(false)
  }

  if (!slides.length) return null

  return (
    <div
      className="relative overflow-hidden"
      style={{ borderRadius: 18, height: 'min(88vh, 720px)', minHeight: 420, userSelect: 'none', background: '#000' }}
    >
      {/* Slide images */}
      {slides.map((slide, i) => (
        <div key={i} className="absolute inset-0"
          style={{ opacity: i === cur ? 1 : 0, transition: 'opacity 0.45s ease', zIndex: i === cur ? 1 : 0 }}
        >
          <SafeImage src={slide.img} alt={slide.text} fill className="object-cover" sizes="400px" priority={i === 0} />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.05) 45%, transparent 100%)' }} />
        </div>
      ))}

      {/* Progress bars */}
      <div className="absolute top-3 left-3 right-3 flex gap-1.5 z-20">
        {slides.map((_, i) => (
          <div key={i} className="flex-1 rounded-full overflow-hidden" style={{ height: 3, background: 'rgba(255,255,255,0.30)' }}>
            <div ref={el => { barRefs.current[i] = el }} style={{ height: '100%', background: '#ffffff', width: i < cur ? '100%' : '0%', borderRadius: 2 }} />
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="absolute top-9 left-3 right-10 z-20 flex items-center gap-2">
        <div className="w-8 h-8 rounded-full overflow-hidden relative flex-shrink-0" style={{ border: '2px solid #eb5a02' }}>
          <SafeImage src={slides[0].img} alt="" fill className="object-cover" sizes="32px" />
        </div>
        <div>
          <p className="text-white text-xs font-semibold leading-none">{item.title}</p>
          <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.50)' }}>{cur + 1} / {slides.length}</p>
        </div>
      </div>

      {/* Caption */}
      <div className="absolute bottom-6 left-5 right-5 z-20">
        <p className="text-white font-semibold leading-snug" style={{ fontSize: 17, textShadow: '0 1px 6px rgba(0,0,0,0.9)' }}>
          {slides[cur]?.text}
        </p>
      </div>

      {/* Tap zones */}
      <button className="absolute left-0 top-0 bottom-0 z-10" style={{ width: '38%', background: 'transparent', border: 'none', cursor: 'pointer' }}
        onClick={e => { e.stopPropagation(); goPrev() }}
        onPointerDown={onHoldStart} onPointerUp={onHoldEnd} onPointerLeave={onHoldEnd}
        aria-label="Previous story" />
      <button className="absolute right-0 top-0 bottom-0 z-10" style={{ width: '62%', background: 'transparent', border: 'none', cursor: 'pointer' }}
        onClick={e => { e.stopPropagation(); goNext() }}
        onPointerDown={onHoldStart} onPointerUp={onHoldEnd} onPointerLeave={onHoldEnd}
        aria-label="Next story" />
    </div>
  )
}