'use client'
// src/components/modals/GalleryModal.tsx
import { useState } from 'react'
import SafeImage from '@/components/ui/SafeImage'
import type { CardItem } from '@/types'

export default function GalleryModal({ item }: { item: CardItem }) {
  const imgs = item.imgs ?? []
  const [idx, setIdx] = useState(0)

  function prev() { setIdx(i => (i - 1 + imgs.length) % imgs.length) }
  function next() { setIdx(i => (i + 1) % imgs.length) }

  return (
    <div className="p-5">
      <div className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider mb-3"
           style={{ background: 'rgba(37,99,235,0.15)', color: '#60a5fa' }}>Gallery</div>
      <h2 className="modal-title-text mb-4" style={{ fontFamily: 'var(--font-playfair)', fontSize: 22, fontWeight: 700, lineHeight: 1.3 }}>
        {item.title}
      </h2>
      <div className="relative overflow-hidden rounded-xl" style={{ height: 360 }}>
        {imgs.map((src, i) => (
          <div key={i} className="absolute inset-0" style={{ opacity: i === idx ? 1 : 0, transition: 'opacity 0.4s' }}>
            <SafeImage src={src} alt={`Slide ${i + 1}`} fill className="object-cover" sizes="700px" />
          </div>
        ))}
        {imgs.length > 1 && (
          <>
            <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-xl font-bold"
              style={{ background: 'rgba(0,0,0,0.55)', color: '#fff', border: 'none', cursor: 'pointer' }}>‹</button>
            <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-xl font-bold"
              style={{ background: 'rgba(0,0,0,0.55)', color: '#fff', border: 'none', cursor: 'pointer' }}>›</button>
          </>
        )}
        <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full text-xs font-medium"
             style={{ background: 'rgba(0,0,0,0.6)', color: 'rgba(255,255,255,0.7)' }}>
          {idx + 1} / {imgs.length}
        </div>
      </div>
      <div className="flex justify-center gap-1.5 mt-3">
        {imgs.map((_, i) => (
          <button key={i} onClick={() => setIdx(i)} className="rounded-full transition-all"
            style={{ width: i === idx ? 20 : 7, height: 7, background: i === idx ? '#eb5a02' : 'rgba(128,128,128,0.4)', border: 'none', cursor: 'pointer' }} />
        ))}
      </div>
      <div className="flex gap-2 mt-4 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
        {imgs.map((src, i) => (
          <button key={i} onClick={() => setIdx(i)} className="flex-shrink-0 rounded-lg overflow-hidden transition-all"
            style={{ width: 70, height: 52, border: `2px solid ${i === idx ? '#eb5a02' : 'transparent'}`, opacity: i === idx ? 1 : 0.5, position: 'relative', cursor: 'pointer', background: 'none', padding: 0 }}>
            <SafeImage src={src} alt="" fill className="object-cover" sizes="70px" />
          </button>
        ))}
      </div>
      {item.body && <p className="modal-body-text mt-4 text-sm">{item.body}</p>}
    </div>
  )
}