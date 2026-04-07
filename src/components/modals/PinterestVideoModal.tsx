'use client'
// src/components/modals/PinterestVideoModal.tsx
// The modal video is displayed full-width (up to 680px modal max-width).
// We let the browser size the height via aspect-ratio CSS so the video
// is never cropped — portrait videos stay portrait, landscape stays landscape.

import { useRef, useState, useCallback, useEffect } from 'react'
import type { CardItem } from '@/types'

export default function PinterestVideoModal({ item }: { item: CardItem }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [aspectRatio, setAspectRatio] = useState<string | null>(null)
  const [isPortrait, setIsPortrait]   = useState(false)

  const measure = useCallback(() => {
    const v = videoRef.current
    if (!v || !v.videoWidth) return
    setAspectRatio(`${v.videoWidth} / ${v.videoHeight}`)
    setIsPortrait(v.videoHeight > v.videoWidth)
  }, [])

  const onMeta = useCallback(() => measure(), [measure])

  useEffect(() => {
    const v = videoRef.current
    if (v && v.readyState >= 1) measure()
  }, [measure])

  return (
    <div className="p-5">
      {/* Badge */}
      <div
        className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider mb-3"
        style={{ background: 'rgba(230,0,35,0.15)', color: '#fb7185' }}
      >
        {isPortrait ? 'Portrait Video' : 'Video Loop'}
      </div>

      <h2
        className="modal-title-text mb-4"
        style={{ fontFamily: 'var(--font-playfair)', fontSize: 22, fontWeight: 700, lineHeight: 1.3 }}
      >
        {item.title}
      </h2>

      {/* Video container — aspect-ratio CSS handles height automatically */}
      <div
        className="overflow-hidden rounded-xl w-full"
        style={{
          // Use detected ratio when ready; fallback to 9/16 (portrait) as default
          // so the container doesn't collapse before metadata loads.
          aspectRatio: aspectRatio ?? '9 / 16',
          // For portrait videos in a 680px-wide modal we want them to look right.
          // Cap width so a tall portrait video doesn't fill the full modal width.
          maxWidth: isPortrait ? 360 : '100%',
          margin: isPortrait ? '0 auto' : undefined,
          background: '#0a0a0a',
          transition: 'aspect-ratio 0.3s ease',
        }}
      >
        <video
          ref={videoRef}
          src={item.video_url}
          onLoadedMetadata={onMeta}
          className="w-full h-full"
          style={{ objectFit: 'contain', display: 'block', background: '#000' }}
          autoPlay
          loop={item.video_loop !== false}
          muted
          playsInline
          controls
        />
      </div>

      {item.body && (
        <p className="modal-body-text mt-4 text-sm leading-relaxed">{item.body}</p>
      )}
    </div>
  )
}