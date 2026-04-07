'use client'
// src/components/timeline/CardRenderer.tsx

import { useRef, useState, useEffect } from 'react'
import SafeImage from '@/components/ui/SafeImage'
import { youTubeThumbnail } from '@/lib/youtube'
import type { CardItem } from '@/types'

interface Props { item: CardItem; isDark: boolean; onClick: () => void }

const BADGE: Record<string, { label: string; bg: string }> = {
  video:           { label: 'Video',    bg: '#dc2626' },
  blog:            { label: 'Blog',     bg: '#eb5a02' },
  portrait:        { label: 'Portrait', bg: '#9333ea' },
  gallery:         { label: 'Gallery',  bg: '#2563eb' },
  story:           { label: 'Story',    bg: '#7c3aed' },
  doc:             { label: 'Wiki',     bg: '#059669' },
  pinterest_video: { label: 'Video',    bg: '#e60023' },
}

export default function CardRenderer({ item, isDark, onClick }: Props) {
  const badge = BADGE[item.type]

  // Distinguish click from drag
  const downPos = useRef({ x: 0, y: 0 })
  function handlePointerDown(e: React.PointerEvent) {
    downPos.current = { x: e.clientX, y: e.clientY }
  }
  function handlePointerUp(e: React.PointerEvent) {
    const dx = Math.abs(e.clientX - downPos.current.x)
    const dy = Math.abs(e.clientY - downPos.current.y)
    if (dx < 8 && dy < 8) onClick()
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onKeyDown={e => e.key === 'Enter' && onClick()}
      className="card-shell w-full text-left rounded-2xl overflow-hidden relative cursor-pointer select-none"
      style={{
        background: isDark ? '#181818' : '#ffffff',
        transition: 'transform 0.2s, border-color 0.2s, box-shadow 0.2s',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)' }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = '' }}
    >
      {badge && (
        <span
          className="absolute top-2.5 right-2.5 z-10 px-2 py-0.5 rounded-full text-white text-[10px] font-semibold tracking-wide uppercase"
          style={{ background: badge.bg }}
        >{badge.label}</span>
      )}
      <CardFace item={item} isDark={isDark} />
    </div>
  )
}

function CardFace({ item, isDark }: { item: CardItem; isDark: boolean }) {
  switch (item.type) {
    case 'blog':            return <BlogFace item={item} />
    case 'portrait':        return <PortraitFace item={item} />
    case 'video':           return <VideoFace item={item} />
    case 'gallery':         return <GalleryFace item={item} />
    case 'story':           return <StoryFace item={item} />
    case 'doc':             return <DocFace item={item} />
    case 'pinterest_video': return <PinterestVideoFace item={item} />
    default:                return null
  }
}

/* ── Shared text block ── */
function CardText({ title, body, lines = 3 }: { title: string; body?: string; lines?: number }) {
  return (
    <div className="p-3.5" style={{ borderTop: '1px solid rgba(128,128,128,0.15)' }}>
      <p className="card-title-text font-semibold text-sm leading-snug mb-1.5">{title}</p>
      {body && (
        <p
          className="card-desc-text text-xs leading-relaxed"
          style={{ display: '-webkit-box', WebkitLineClamp: lines, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >{body}</p>
      )}
    </div>
  )
}

/* ── Blog ── */
function BlogFace({ item }: { item: CardItem }) {
  return (
    <>
      {item.img && (
        <div className="relative w-full" style={{ height: 155 }}>
          <SafeImage src={item.img} alt={item.title} fill className="object-cover" sizes="260px" />
        </div>
      )}
      <CardText title={item.title} body={item.body} />
    </>
  )
}

/* ── Portrait ── */
function PortraitFace({ item }: { item: CardItem }) {
  return (
    <>
      {item.img && (
        <div className="relative w-full" style={{ height: 290 }}>
          <SafeImage src={item.img} alt={item.title} fill className="object-cover" sizes="260px" />
        </div>
      )}
      <div className="p-3" style={{ borderTop: '1px solid rgba(128,128,128,0.15)' }}>
        <p className="card-title-text text-sm font-semibold">{item.title}</p>
      </div>
    </>
  )
}

/* ── YouTube Video ── */
function VideoFace({ item }: { item: CardItem }) {
  // item.thumb is set by ItemForm when saving, but fall back to YouTube CDN
  const thumb = item.thumb || youTubeThumbnail(item.yt_id ?? '')
  return (
    <>
      <div className="relative w-full" style={{ height: 150 }}>
        {thumb ? (
          <SafeImage src={thumb} alt={item.title} fill className="object-cover" sizes="260px" />
        ) : (
          <div className="w-full h-full" style={{ background: '#1a1a1a' }} />
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
          <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <polygon points="4,2 14,8 4,14" fill="#111" />
            </svg>
          </div>
        </div>
      </div>
      <CardText title={item.title} body={item.body} />
    </>
  )
}

/* ── Gallery ── */
function GalleryFace({ item }: { item: CardItem }) {
  const imgs = item.imgs ?? []
  return (
    <>
      <div className="grid grid-cols-2 gap-px">
        {imgs.slice(0, 4).map((src, i) => (
          <div key={i} className="relative" style={{ height: 82 }}>
            <SafeImage src={src} alt="" fill className="object-cover" sizes="130px" />
          </div>
        ))}
      </div>
      <CardText title={item.title} body={item.body} />
    </>
  )
}

/* ── Story ── */
function StoryFace({ item }: { item: CardItem }) {
  const slides = item.slides ?? []
  const [cur, setCur] = useState(0)

  useEffect(() => {
    if (slides.length < 2) return
    const id = setInterval(() => setCur(c => (c + 1) % slides.length), 3000)
    return () => clearInterval(id)
  }, [slides.length])

  const preview = slides[cur]?.img ?? slides[0]?.img

  return (
    <>
      <div className="relative w-full overflow-hidden" style={{ height: 250 }}>
        {preview ? (
          <SafeImage
            key={preview}
            src={preview}
            alt={item.title}
            fill
            className="object-cover"
            sizes="260px"
            style={{ transition: 'opacity 0.5s' }}
          />
        ) : (
          <div className="w-full h-full" style={{ background: 'linear-gradient(135deg,#1a0a2e,#eb5a02)' }} />
        )}
        <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.28)' }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="rounded-full p-1" style={{ border: '2.5px solid #eb5a02' }}>
            <div className="w-12 h-12 rounded-full overflow-hidden relative">
              {preview
                ? <SafeImage src={preview} alt="" fill className="object-cover" sizes="48px" />
                : <div className="w-full h-full" style={{ background: '#eb5a02' }} />
              }
            </div>
          </div>
        </div>
        <div className="absolute top-2 left-2 right-2 flex gap-1">
          {slides.map((_, i) => (
            <div
              key={i}
              className="flex-1 rounded-full"
              style={{
                height: 3,
                background: i === cur ? '#eb5a02' : 'rgba(255,255,255,0.35)',
                transition: 'background 0.3s',
              }}
            />
          ))}
        </div>
      </div>
      <div className="p-3" style={{ borderTop: '1px solid rgba(128,128,128,0.15)' }}>
        <p className="card-title-text text-sm font-semibold">{item.title}</p>
        <p className="text-xs mt-0.5" style={{ color: '#eb5a02' }}>
          Tap to view {slides.length} {slides.length === 1 ? 'story' : 'stories'}
        </p>
      </div>
    </>
  )
}

/* ── Doc / Wiki ── */
function DocFace({ item }: { item: CardItem }) {
  return (
    <div className="p-4">
      <div className="text-3xl mb-3">📄</div>
      <p className="card-title-text text-sm font-semibold mb-2">{item.title}</p>
      <p
        className="card-desc-text text-xs leading-relaxed mb-3"
        style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
      >{item.summary}</p>
      {item.url_display && (
        <p className="text-[10px] font-medium" style={{ color: '#eb5a02' }}>{item.url_display}</p>
      )}
    </div>
  )
}

/* ── Pinterest auto-play video ── */
function PinterestVideoFace({ item }: { item: CardItem }) {
  return (
    <>
      <div className="relative w-full overflow-hidden" style={{ height: 200 }}>
        <video
          src={item.video_url}
          className="w-full h-full object-cover"
          autoPlay
          loop={item.video_loop !== false}
          muted
          playsInline
        />
        <div
          className="absolute bottom-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px]"
          style={{ background: 'rgba(0,0,0,0.55)', color: 'rgba(255,255,255,0.7)' }}
        >
          <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
          </svg>
          Auto-play
        </div>
      </div>
      <CardText title={item.title} body={item.body} />
    </>
  )
}