'use client'
// src/components/modals/PortraitModal.tsx
import SafeImage from '@/components/ui/SafeImage'
import type { CardItem } from '@/types'

export default function PortraitModal({ item }: { item: CardItem }) {
  return (
    <>
      {item.img && (
        <div className="relative w-full" style={{ minHeight: 440 }}>
          <SafeImage src={item.img} alt={item.title} fill className="object-contain rounded-t-2xl" sizes="520px" />
        </div>
      )}
      <div className="p-5">
        <h2 className="modal-title-text mb-2" style={{ fontFamily: 'var(--font-playfair)', fontSize: 22, fontWeight: 700 }}>
          {item.title}
        </h2>
        {item.body && <p className="modal-body-text text-sm">{item.body}</p>}
      </div>
    </>
  )
}