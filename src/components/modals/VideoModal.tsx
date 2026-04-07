'use client'
// src/components/modals/VideoModal.tsx
import { youTubeEmbedUrl } from '@/lib/youtube'
import type { CardItem } from '@/types'

export default function VideoModal({ item }: { item: CardItem }) {
  // item.yt_id is always a clean 11-char ID (set by ItemForm's parser)
  // but we run it through the helper anyway for safety
  const embedUrl = youTubeEmbedUrl(item.yt_id ?? '')

  return (
    <div className="p-5">
      <div
        className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider mb-3"
        style={{ background: 'rgba(220,38,38,0.15)', color: '#f87171' }}
      >
        YouTube
      </div>
      <h2
        className="modal-title-text mb-4"
        style={{ fontFamily: 'var(--font-playfair)', fontSize: 22, fontWeight: 700, lineHeight: 1.3 }}
      >
        {item.title}
      </h2>
      <div className="overflow-hidden rounded-xl" style={{ aspectRatio: '16/9' }}>
        <iframe
          src={embedUrl}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title={item.title}
          style={{ border: 'none' }}
        />
      </div>
      {item.body && <p className="modal-body-text mt-4 text-sm leading-relaxed">{item.body}</p>}
    </div>
  )
}