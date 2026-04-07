// src/lib/youtube.ts
// Parses ANY YouTube URL format into a clean video ID + embed URL + thumbnail URL.
// Handles: youtu.be/ID, youtube.com/watch?v=ID, youtube.com/embed/ID,
//          youtube.com/shorts/ID, youtube.com/v/ID, m.youtube.com/watch?v=ID
//          and bare IDs (11-char alphanumeric strings).

export function parseYouTubeUrl(input: string): string | null {
  if (!input?.trim()) return null
  const s = input.trim()

  // Already a bare video ID (11 alphanumeric chars)
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s

  try {
    // Handle URLs that may be missing a protocol
    const url = new URL(s.startsWith('http') ? s : `https://${s}`)
    const host = url.hostname.replace(/^(www\.|m\.)/, '')

    if (host === 'youtu.be') {
      // https://youtu.be/VIDEO_ID?si=...
      return url.pathname.slice(1).split('/')[0] || null
    }

    if (host === 'youtube.com') {
      // /watch?v=VIDEO_ID
      const v = url.searchParams.get('v')
      if (v) return v

      // /embed/VIDEO_ID  or  /shorts/VIDEO_ID  or  /v/VIDEO_ID
      const parts = url.pathname.split('/').filter(Boolean)
      if (['embed', 'shorts', 'v', 'e'].includes(parts[0]) && parts[1]) {
        return parts[1]
      }
    }
  } catch {
    // Not a valid URL — try a regex scan as last resort
  }

  // Last resort: scan for an 11-char video-ID pattern in the string
  const match = s.match(/(?:v=|\/embed\/|\/shorts\/|youtu\.be\/)([A-Za-z0-9_-]{11})/)
  return match?.[1] ?? null
}

export function youTubeEmbedUrl(idOrUrl: string): string {
  const id = parseYouTubeUrl(idOrUrl) ?? idOrUrl
  return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`
}

export function youTubeThumbnail(idOrUrl: string): string {
  const id = parseYouTubeUrl(idOrUrl) ?? idOrUrl
  // maxresdefault is best quality; fall back to hqdefault in the component if it 404s
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`
}