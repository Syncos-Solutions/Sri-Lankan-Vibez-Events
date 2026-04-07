'use client'
// src/components/modals/DocModal.tsx
import type { CardItem } from '@/types'

export default function DocModal({ item }: { item: CardItem }) {
  return (
    <div className="p-5">
      <div className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider mb-3"
           style={{ background: 'rgba(5,150,105,0.15)', color: '#34d399' }}>Document</div>
      <h2 className="modal-title-text mb-2" style={{ fontFamily: 'var(--font-playfair)', fontSize: 22, fontWeight: 700, lineHeight: 1.3 }}>
        {item.title}
      </h2>
      {item.summary && <p className="modal-body-text text-sm mb-4">{item.summary}</p>}
      {item.link_url && (
        <>
          <a href={item.link_url} target="_blank" rel="noopener noreferrer"
             className="inline-flex items-center gap-1.5 text-xs font-medium mb-4 transition-opacity hover:opacity-80"
             style={{ color: '#eb5a02' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"/>
            </svg>
            {item.url_display ?? item.link_url}
          </a>
          <iframe src={item.link_url} className="w-full rounded-xl border-0" style={{ height: 420 }} title={item.title} sandbox="allow-scripts allow-same-origin" />
        </>
      )}
    </div>
  )
}
