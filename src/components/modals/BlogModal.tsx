'use client'
// src/components/modals/BlogModal.tsx
import SafeImage from '@/components/ui/SafeImage'
import type { CardItem } from '@/types'

export default function BlogModal({ item }: { item: CardItem }) {
  return (
    <>
      {item.img && (
        <div className="relative w-full" style={{ height: 280 }}>
          <SafeImage src={item.img} alt={item.title} fill className="object-cover rounded-t-2xl" sizes="700px" />
          <div className="absolute inset-0 rounded-t-2xl" style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 55%)' }} />
        </div>
      )}
      <div className="p-6 pt-5">
        <div className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider mb-3"
             style={{ background: 'rgba(235,90,2,0.15)', color: '#eb5a02' }}>Blog Post</div>
        <h2 className="modal-title-text mb-3" style={{ fontFamily: 'var(--font-playfair)', fontSize: 24, fontWeight: 700, lineHeight: 1.3 }}>
          {item.title}
        </h2>
        <p className="modal-body-text text-sm leading-relaxed">{item.body}</p>
      </div>
    </>
  )
}