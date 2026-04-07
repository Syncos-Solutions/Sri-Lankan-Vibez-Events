// src/lib/data.ts
import { supabase } from './supabase'
import type { TimelineMonth, MonthRow, ColumnRow, ItemRow, CardItem } from '@/types'

export async function fetchTimeline(): Promise<TimelineMonth[]> {
  const { data: months, error: mErr } = await supabase
    .from('months')
    .select('*')
    .order('order_index')
  if (mErr) { console.error('fetchTimeline months error:', mErr.message); return [] }
  if (!months?.length) return []

  const { data: columns, error: cErr } = await supabase
    .from('columns')
    .select('*')
    .order('order_index')
  if (cErr) { console.error('fetchTimeline columns error:', cErr.message); return [] }

  const { data: items, error: iErr } = await supabase
    .from('items')
    .select('*')
    .order('order_index')
  if (iErr) { console.error('fetchTimeline items error:', iErr.message); return [] }

  return (months as MonthRow[]).map(month => ({
    ...month,
    columns: ((columns ?? []) as ColumnRow[])
      .filter(c => c.month_id === month.id)
      .map(col => ({
        ...col,
        items: ((items ?? []) as ItemRow[])
          .filter(i => i.column_id === col.id)
          .map(rowToItem),
      })),
  }))
}

export function rowToItem(row: ItemRow): CardItem {
  // The DB has both legacy columns (description, url) and new columns (body, link_url).
  // We prefer the new columns but fall back to the legacy ones so old rows still render.
  const body      = (row.body        ?? (row as any).description ?? undefined) || undefined
  const link_url  = (row.link_url    ?? (row as any).url         ?? undefined) || undefined

  return {
    id:          row.id,
    column_id:   row.column_id,
    type:        row.type,
    title:       row.title,
    order_index: row.order_index,
    img:         row.img         || undefined,
    body,
    yt_id:       row.yt_id       || undefined,
    thumb:       row.thumb       || undefined,
    imgs:        row.imgs        || undefined,
    slides:      row.slides      || undefined,
    summary:     row.summary     || undefined,
    link_url,
    url_display: row.url_display || undefined,
    video_url:   row.video_url   || undefined,
    video_loop:  row.video_loop  ?? true,
  }
}

// ── SEED DATA — only used as last-resort fallback if Supabase is unreachable ──
// Keep this empty so the live DB is always authoritative.
export const SEED_DATA: TimelineMonth[] = []