'use client'
// src/components/timeline/MonthRail.tsx

import { useEffect, useRef } from 'react'
import type { MotionValue } from 'framer-motion'
import type { TimelineMonth } from '@/types'

const COL_W   = 260
const COL_GAP = 20
const PAD_L   = 28

interface Props {
  months: TimelineMonth[]
  springX: MotionValue<number>
  topOffset: number
  isDark: boolean
}

export default function MonthRail({ months, springX, topOffset, isDark }: Props) {
  const innerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    return springX.on('change', v => {
      if (innerRef.current) innerRef.current.style.transform = `translateX(${-v}px)`
    })
  }, [springX])

  const bg = isDark ? '#000000' : '#ffffff'
  // FIX 4: orange divider line between months always visible
  const divider = '#eb5a02'
  const borderB = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.10)'

  return (
    <div className="fixed left-0 right-0 z-40 overflow-hidden"
         style={{ top: topOffset, height: 46, background: bg, borderBottom: `1px solid ${borderB}`, transition: 'background 0.3s' }}>
      <div ref={innerRef} className="absolute top-0 left-0 flex h-full will-change-transform"
           style={{ paddingLeft: PAD_L }}>
        {months.map(m => {
          const w = m.columns.length * (COL_W + COL_GAP)
          return (
            <div key={m.id} className="flex items-center flex-shrink-0"
                 style={{ width: w, borderRight: `2px solid ${divider}`, paddingLeft: 4 }}>
              <span style={{ fontFamily: 'var(--font-playfair)', fontSize: 14, fontWeight: 700, color: '#eb5a02', whiteSpace: 'nowrap' }}>
                {m.name}{' '}
                <span style={{ fontWeight: 400, fontSize: 11, color: 'rgba(235,90,2,0.5)' }}>{m.year}</span>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
