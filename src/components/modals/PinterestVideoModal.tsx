'use client'
// src/components/modals/PinterestVideoModal.tsx
import type { CardItem } from '@/types'

export default function PinterestVideoModal({ item }: { item: CardItem }) {
  return (
    <div className="p-5">
      <div className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider mb-3"
           style={{ background: 'rgba(230,0,35,0.15)', color: '#fb7185' }}>Video Loop</div>
      <h2 className="modal-title-text mb-4" style={{ fontFamily: 'var(--font-playfair)', fontSize: 22, fontWeight: 700, lineHeight: 1.3 }}>
        {item.title}
      </h2>
      <div className="overflow-hidden rounded-xl">
        <video src={item.video_url} className="w-full" style={{ maxHeight: 420, objectFit: 'cover' }}
          autoPlay loop={item.video_loop !== false} muted playsInline controls />
      </div>
      {item.body && <p className="modal-body-text mt-4 text-sm leading-relaxed">{item.body}</p>}
    </div>
  )
}
