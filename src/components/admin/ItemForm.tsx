'use client'
// src/components/admin/ItemForm.tsx

import { useState } from 'react'
import { parseYouTubeUrl, youTubeThumbnail } from '@/lib/youtube'
import type { CardItem, CardType } from '@/types'

const TYPES: { value: CardType; label: string; emoji: string }[] = [
  { value: 'blog',            label: 'Landscape Blog',   emoji: '🖼' },
  { value: 'portrait',        label: 'Portrait Image',   emoji: '📷' },
  { value: 'video',           label: 'YouTube Video',    emoji: '▶' },
  { value: 'gallery',         label: 'Gallery',          emoji: '🗂' },
  { value: 'story',           label: 'Stories',          emoji: '✨' },
  { value: 'doc',             label: 'Document/Wiki',    emoji: '📄' },
  { value: 'pinterest_video', label: 'Auto-Play Video',  emoji: '🎬' },
]

interface Props {
  initial?: CardItem
  onSave: (item: Omit<CardItem, 'id' | 'column_id' | 'order_index'>) => void
  onCancel: () => void
}

export default function ItemForm({ initial, onSave, onCancel }: Props) {
  const [type, setType]   = useState<CardType>(initial?.type ?? 'blog')
  const [title, setTitle] = useState(initial?.title ?? '')

  // ── common fields ──────────────────────────────────────────────────────────
  const [img, setImg]         = useState(initial?.img ?? '')
  const [body, setBody]       = useState(initial?.body ?? '')

  // ── YouTube: store the raw URL/ID the user types; parse on save ───────────
  // When editing, rebuild a "display" value from the stored yt_id
  const [ytRaw, setYtRaw] = useState(() => {
    if (!initial?.yt_id) return ''
    // Show it back as a full URL so the user knows what's stored
    return `https://youtu.be/${initial.yt_id}`
  })
  const [ytError, setYtError] = useState('')

  // ── gallery ───────────────────────────────────────────────────────────────
  const [imgs, setImgs]       = useState((initial?.imgs ?? []).join('\n'))

  // ── doc ───────────────────────────────────────────────────────────────────
  const [summary, setSummary] = useState(initial?.summary ?? '')
  const [linkUrl, setLinkUrl] = useState(initial?.link_url ?? '')

  // ── pinterest_video ───────────────────────────────────────────────────────
  const [videoUrl, setVideoUrl]   = useState(initial?.video_url ?? '')
  const [videoLoop, setVideoLoop] = useState(initial?.video_loop !== false)

  // ── story slides ──────────────────────────────────────────────────────────
  const [s1img, setS1img] = useState(initial?.slides?.[0]?.img ?? '')
  const [s1txt, setS1txt] = useState(initial?.slides?.[0]?.text ?? '')
  const [s2img, setS2img] = useState(initial?.slides?.[1]?.img ?? '')
  const [s2txt, setS2txt] = useState(initial?.slides?.[1]?.text ?? '')
  const [s3img, setS3img] = useState(initial?.slides?.[2]?.img ?? '')
  const [s3txt, setS3txt] = useState(initial?.slides?.[2]?.text ?? '')

  // ── save handler ──────────────────────────────────────────────────────────
  function handleSave() {
    if (!title.trim()) { alert('Title is required'); return }
    const base = { type, title: title.trim() }

    switch (type) {
      case 'blog':
      case 'portrait':
        onSave({ ...base, img: img.trim(), body: body.trim() || undefined })
        break

      case 'video': {
        // Parse YouTube URL — accept any format
        setYtError('')
        const parsed = parseYouTubeUrl(ytRaw.trim())
        if (!parsed) {
          setYtError('Could not find a YouTube video ID in that URL. Try pasting the full link.')
          return
        }
        onSave({
          ...base,
          yt_id: parsed,
          // Store thumbnail derived from the parsed ID; user can override later
          thumb: youTubeThumbnail(parsed),
          body: body.trim() || undefined,
        })
        break
      }

      case 'gallery':
        onSave({
          ...base,
          imgs: imgs.split('\n').map(s => s.trim()).filter(Boolean),
          body: body.trim() || undefined,
        })
        break

      case 'story':
        onSave({
          ...base,
          slides: [
            { img: s1img.trim(), text: s1txt.trim() },
            { img: s2img.trim(), text: s2txt.trim() },
            { img: s3img.trim(), text: s3txt.trim() },
          ].filter(s => s.img),
        })
        break

      case 'doc':
        onSave({
          ...base,
          summary: summary.trim() || undefined,
          link_url: linkUrl.trim() || undefined,
          url_display: linkUrl.trim()
            .replace(/^https?:\/\//, '')
            .replace(/\/$/, '') || undefined,
        })
        break

      case 'pinterest_video':
        onSave({
          ...base,
          video_url: videoUrl.trim(),
          video_loop: videoLoop,
          body: body.trim() || undefined,
        })
        break
    }
  }

  // ── live YouTube preview ───────────────────────────────────────────────────
  const parsedYtId = parseYouTubeUrl(ytRaw)
  const ytThumbPreview = parsedYtId ? youTubeThumbnail(parsedYtId) : null

  return (
    <div style={{ background: '#1a1a1a', border: '1px solid rgba(235,90,2,0.25)', borderRadius: 12, padding: 20 }}>
      <p style={{ fontSize: 12, fontWeight: 600, color: '#eb5a02', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 14 }}>
        {initial ? 'Edit Card' : 'New Card'}
      </p>

      {/* ── Type selector ── */}
      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>Card Type</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {TYPES.map(t => (
            <button
              key={t.value}
              onClick={() => setType(t.value)}
              style={{
                padding: '6px 12px', borderRadius: 6, fontSize: 12, fontWeight: 500,
                cursor: 'pointer', fontFamily: 'var(--font-dm-sans)',
                background: type === t.value ? 'rgba(235,90,2,0.15)' : 'rgba(255,255,255,0.04)',
                color: type === t.value ? '#eb5a02' : 'rgba(255,255,255,0.5)',
                border: `1px solid ${type === t.value ? 'rgba(235,90,2,0.5)' : 'rgba(255,255,255,0.08)'}`,
              }}
            >{t.emoji} {t.label}</button>
          ))}
        </div>
      </div>

      {/* ── Title (always) ── */}
      <Field label="Title" value={title} onChange={setTitle} placeholder="Card title" />

      {/* ── Blog / Portrait ── */}
      {(type === 'blog' || type === 'portrait') && (
        <>
          <Field
            label="Image URL — paste any link (Unsplash, Supabase, UploadThing, Pinterest…)"
            value={img}
            onChange={setImg}
            placeholder="https://…"
          />
          <Field label="Description / Body text" value={body} onChange={setBody} multiline />
        </>
      )}

      {/* ── YouTube Video ── */}
      {type === 'video' && (
        <>
          <div style={{ marginBottom: 10 }}>
            <label style={labelStyle}>YouTube URL — paste the full link from YouTube</label>
            <input
              value={ytRaw}
              onChange={e => { setYtRaw(e.target.value); setYtError('') }}
              placeholder="https://youtu.be/xxx  or  https://www.youtube.com/watch?v=xxx"
              style={inputStyle}
            />
            {ytError && (
              <p style={{ fontSize: 11, color: '#f87171', marginTop: 4, marginBottom: 6 }}>{ytError}</p>
            )}
            {/* Live preview once a valid ID is detected */}
            {parsedYtId && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, padding: '8px 10px', borderRadius: 7, background: 'rgba(5,150,105,0.08)', border: '1px solid rgba(5,150,105,0.2)' }}>
                <span style={{ fontSize: 11, color: '#34d399' }}>✓ Detected ID:</span>
                <code style={{ fontSize: 11, color: '#a7f3d0', fontFamily: 'monospace' }}>{parsedYtId}</code>
                {ytThumbPreview && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={ytThumbPreview} alt="thumb" style={{ width: 60, height: 34, objectFit: 'cover', borderRadius: 4, marginLeft: 'auto' }} />
                )}
              </div>
            )}
          </div>
          <Field label="Description (optional)" value={body} onChange={setBody} multiline />
        </>
      )}

      {/* ── Gallery ── */}
      {type === 'gallery' && (
        <>
          <Field
            label="Image URLs — one per line, 2–6 images (any source)"
            value={imgs}
            onChange={setImgs}
            multiline
            placeholder={'https://images.unsplash.com/…\nhttps://i.pinimg.com/…\nhttps://…supabase.co/…'}
          />
          <Field label="Caption (optional)" value={body} onChange={setBody} />
        </>
      )}

      {/* ── Story slides ── */}
      {type === 'story' && (
        <>
          {([
            [s1img, setS1img, s1txt, setS1txt, '1'],
            [s2img, setS2img, s2txt, setS2txt, '2'],
            [s3img, setS3img, s3txt, setS3txt, '3'],
          ] as const).map(([imgV, setImgV, txtV, setTxtV, n]) => (
            <div key={n} style={{ marginBottom: 12, paddingBottom: 12, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Slide {n}</p>
              <Field label="Portrait Image URL (any source)" value={imgV as string} onChange={setImgV as (v: string) => void} placeholder="https://… (portrait/square crop works best)" />
              <Field label="Caption text" value={txtV as string} onChange={setTxtV as (v: string) => void} />
            </div>
          ))}
        </>
      )}

      {/* ── Doc / Wiki ── */}
      {type === 'doc' && (
        <>
          <Field label="Summary" value={summary} onChange={setSummary} multiline />
          <Field label="URL (Wikipedia, blog, any link)" value={linkUrl} onChange={setLinkUrl} placeholder="https://en.wikipedia.org/wiki/…" />
        </>
      )}

      {/* ── Pinterest / Auto-play video ── */}
      {type === 'pinterest_video' && (
        <>
          <div style={{ marginBottom: 10 }}>
            <label style={labelStyle}>Direct video file URL (.mp4)</label>
            <input
              value={videoUrl}
              onChange={e => setVideoUrl(e.target.value)}
              placeholder="https://videos.pexels.com/…mp4  or  Supabase storage .mp4 link"
              style={inputStyle}
            />
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', marginTop: 4 }}>
              ⚠ Must be a direct .mp4 file link, not a Pinterest/YouTube page URL. Use Supabase Storage or Pexels for free video hosting.
            </p>
          </div>
          <Field label="Description (optional)" value={body} onChange={setBody} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <input type="checkbox" id="vloop" checked={videoLoop} onChange={e => setVideoLoop(e.target.checked)} />
            <label htmlFor="vloop" style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', cursor: 'pointer' }}>Loop video</label>
          </div>
        </>
      )}

      {/* ── Actions ── */}
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <button
          onClick={handleSave}
          style={{ flex: 1, background: '#eb5a02', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 0', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-dm-sans)' }}
        >
          {initial ? 'Save Changes' : 'Add Card'}
        </button>
        <button
          onClick={onCancel}
          style={{ background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.6)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, padding: '10px 16px', fontSize: 14, cursor: 'pointer', fontFamily: 'var(--font-dm-sans)' }}
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

// ── Field helper ─────────────────────────────────────────────────────────────

function Field({ label, value, onChange, placeholder, multiline }: {
  label: string; value: string; onChange: (v: string) => void
  placeholder?: string; multiline?: boolean
}) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      {multiline
        ? <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
        : <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={inputStyle} />
      }
    </div>
  )
}

const inputStyle: React.CSSProperties = {
  width: '100%', background: '#111', border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 7, padding: '8px 10px', fontSize: 13, color: '#fff',
  outline: 'none', fontFamily: 'var(--font-dm-sans)',
  marginBottom: 10, display: 'block',
}

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 11, fontWeight: 600,
  color: 'rgba(255,255,255,0.4)', marginBottom: 5,
  textTransform: 'uppercase', letterSpacing: '0.06em',
}