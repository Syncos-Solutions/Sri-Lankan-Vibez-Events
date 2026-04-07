'use client'
// src/components/timeline/TimelineColumn.tsx
// FIX 6: columns scroll vertically on mobile (touch-action: pan-y)

import type { TimelineColumn as TCol, CardItem } from '@/types'
import CardRenderer from './CardRenderer'

interface Props {
  column: TCol
  isDark: boolean
  onItemClick: (item: CardItem) => void
}

export default function TimelineColumn({ column, isDark, onItemClick }: Props) {
  return (
    <div
      className="flex-shrink-0 flex flex-col gap-4"
      style={{
        width: 260,
        // FIX 6: always allow vertical scroll inside a column
        overflowY: 'auto',
        maxHeight: '100%',
        scrollbarWidth: 'none',
        // Vertical touch scrolling inside columns
        touchAction: 'pan-y',
        WebkitOverflowScrolling: 'touch',
      } as React.CSSProperties}
    >
      {column.items.map(item => (
        <CardRenderer
          key={item.id}
          item={item}
          isDark={isDark}
          onClick={() => onItemClick(item)}
        />
      ))}
    </div>
  )
}
