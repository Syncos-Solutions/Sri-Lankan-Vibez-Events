'use client'
// src/components/timeline/CardRenderer.tsx
// Smart sizing: videos + portrait images detect their own dimensions and
// set the card height accordingly. Portrait content gets tall naturally;
// landscape content stays compact. Everything is clamped to [180, 480] px.

import { useRef, useState, useEffect, useCallback } from 'react'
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

// Card column is always 260 px wide.
const CARD_W = 260

/**
 * Given the natural (or video) width and height of a media asset,
 * return the ideal container height for a 260 px wide card.
 * Clamped to [minH, maxH] so nothing looks broken.
 */
function idealHeight(
  naturalW: number,
  naturalH: number,
  minH = 180,
  maxH = 480,
): number {
  if (!naturalW || !naturalH) return 220
  const raw = CARD_W * (naturalH / naturalW)
  return Math.min(maxH, Math.max(minH, Math.round(raw)))
}

export default function CardRenderer({ item, isDark, onClick }: Props) {
  const badge = BADGE[item.type]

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
        >
          {badge.label}
        </span>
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

/* ── Blog — fixed landscape height, no auto-resize needed ── */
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

/* ── Portrait image — reads naturalWidth/naturalHeight and sizes itself ──
   Default 290 px while the image loads (which is the typical portrait ratio).
   Once the browser decodes dimensions it smoothly transitions to the real height.
── */
function PortraitFace({ item }: { item: CardItem }) {
  const [h, setH]         = useState(290)
  const [ready, setReady] = useState(false)

  const onLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const el = e.currentTarget
    const computed = idealHeight(el.naturalWidth, el.naturalHeight, 200, 480)
    setH(computed)
    setReady(true)
  }, [])

  return (
    <>
      {item.img && (
        <div
          className="relative w-full overflow-hidden"
          style={{ height: h, transition: ready ? 'height 0.3s ease' : 'none' }}
        >
          <SafeImage
            src={item.img}
            alt={item.title}
            fill
            className="object-cover"
            sizes="260px"
            onLoad={onLoad}
          />
        </div>
      )}
      <div className="p-3" style={{ borderTop: '1px solid rgba(128,128,128,0.15)' }}>
        <p className="card-title-text text-sm font-semibold">{item.title}</p>
      </div>
    </>
  )
}

/* ── YouTube Video — fixed thumbnail, no resize needed ── */
function VideoFace({ item }: { item: CardItem }) {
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

/* ── Gallery — fixed 2×2 grid ── */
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
                : <div className="w-full h-full" style={{ background: '#eb5a02' }} />}
            </div>
          </div>
        </div>
        <div className="absolute top-2 left-2 right-2 flex gap-1">
          {slides.map((_, i) => (
            <div key={i} className="flex-1 rounded-full"
              style={{ height: 3, background: i === cur ? '#eb5a02' : 'rgba(255,255,255,0.35)', transition: 'background 0.3s' }} />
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

/* ── Pinterest / UploadThing auto-play video ─────────────────────────────────
   Strategy:
   1. Render the <video> hidden at height 0 while metadata loads.
   2. On `loadedmetadata`, read videoWidth × videoHeight, compute ideal
      card height, then reveal with a smooth transition.
   3. If the video is already cached (readyState >= HAVE_METADATA),
      the effect fires immediately so there's no flash.

   Result:
     • 9:16 portrait (1080×1920) → ~462 px tall  (clamped to 460)
     • 1:1 square    (1080×1080) → 260 px
     • 16:9 landscape(1920×1080) → ~146 px        (clamped to 180)
────────────────────────────────────────────────────────────────────────────── */
function PinterestVideoFace({ item }: { item: CardItem }) {
  const videoRef          = useRef<HTMLVideoElement>(null)
  const [h, setH]         = useState(0)       // 0 = hidden until measured
  const [ready, setReady] = useState(false)

  const measure = useCallback(() => {
    const v = videoRef.current
    if (!v || !v.videoWidth) return
    setH(idealHeight(v.videoWidth, v.videoHeight, 180, 460))
    setReady(true)
  }, [])

  // Fires when the browser has read width/height from the stream header
  const onMeta = useCallback(() => {
    measure()
  }, [measure])

  // Handle already-cached videos where metadata is available before mount
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    if (v.readyState >= 1) {
      measure()
    }
  }, [measure])

  return (
    <>
      {/* Outer wrapper: invisible (height 0) while measuring, then transitions in */}
      <div
        className="relative w-full overflow-hidden"
        style={{
          height: ready ? h : 0,
          minHeight: ready ? h : 0,
          transition: ready ? 'height 0.35s ease, min-height 0.35s ease' : 'none',
          background: '#0a0a0a',
        }}
      >
        <video
          ref={videoRef}
          src={item.video_url}
          onLoadedMetadata={onMeta}
          className="w-full h-full"
          style={{ objectFit: 'cover', display: 'block' }}
          autoPlay
          loop={item.video_loop !== false}
          muted
          playsInline
        />

        {ready && (
          <div
            className="absolute bottom-2 left-2 flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px]"
            style={{ background: 'rgba(0,0,0,0.60)', color: 'rgba(255,255,255,0.75)' }}
          >
            <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
            </svg>
            Auto-play
          </div>
        )}
      </div>

      {/* Show a skeleton while video dimensions load */}
      {!ready && (
        <div
          className="w-full"
          style={{
            height: 220,
            background: 'linear-gradient(90deg, #1a1a1a 25%, #252525 50%, #1a1a1a 75%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.4s infinite',
          }}
        />
      )}

      <CardText title={item.title} body={item.body} />
    </>
  )
}