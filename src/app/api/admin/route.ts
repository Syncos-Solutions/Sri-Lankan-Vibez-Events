// src/app/api/admin/route.ts
// ALL Supabase write operations (insert, update, delete) go through this
// server-side route using the service_role key.
// The anon key is read-only (enforced by RLS).
// The admin password is checked here before any write is allowed.

import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase'

const ADMIN_PASS = process.env.ADMIN_SECRET ?? process.env.NEXT_PUBLIC_ADMIN_SECRET ?? 'admin123'

function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}

function checkAuth(req: NextRequest): boolean {
  const pass = req.headers.get('x-admin-password')
  return pass === ADMIN_PASS
}

export async function POST(req: NextRequest) {
  if (!checkAuth(req)) return unauthorized()

  const body = await req.json()
  const { action, payload } = body
  const db = createAdminClient()

  try {
    switch (action) {

      // ── MONTHS ────────────────────────────────────────────────────────────
      case 'upsert_month': {
        const { name, year, order_index } = payload
        const { data, error } = await db
          .from('months')
          .upsert({ name, year, order_index }, { onConflict: 'name,year' })
          .select('id')
          .single()
        if (error) throw error
        return NextResponse.json({ id: data.id })
      }

      case 'delete_month': {
        const { id } = payload
        // Cascade: delete columns and items first (in case FK cascade isn't set)
        const { data: cols } = await db.from('columns').select('id').eq('month_id', id)
        for (const col of cols ?? []) {
          await db.from('items').delete().eq('column_id', col.id)
        }
        await db.from('columns').delete().eq('month_id', id)
        const { error } = await db.from('months').delete().eq('id', id)
        if (error) throw error
        return NextResponse.json({ ok: true })
      }

      // ── COLUMNS ───────────────────────────────────────────────────────────
      case 'insert_column': {
        const { month_id, title, order_index } = payload
        const { data, error } = await db
          .from('columns')
          .insert({ month_id, title, order_index })
          .select('id')
          .single()
        if (error) {
          // Duplicate title — fetch existing
          if (error.code === '23505') {
            const { data: existing, error: e2 } = await db
              .from('columns')
              .select('id')
              .eq('month_id', month_id)
              .eq('title', title)
              .single()
            if (e2) throw e2
            return NextResponse.json({ id: existing.id })
          }
          throw error
        }
        return NextResponse.json({ id: data.id })
      }

      case 'rename_column': {
        const { id, title } = payload
        const { error } = await db.from('columns').update({ title }).eq('id', id)
        if (error) throw error
        return NextResponse.json({ ok: true })
      }

      case 'delete_column': {
        const { id } = payload
        await db.from('items').delete().eq('column_id', id)
        const { error } = await db.from('columns').delete().eq('id', id)
        if (error) throw error
        return NextResponse.json({ ok: true })
      }

      // ── ITEMS ─────────────────────────────────────────────────────────────
      case 'insert_item': {
        const { item, column_id, order_index } = payload
        const { data, error } = await db
          .from('items')
          .insert(itemPayload(item, column_id, order_index))
          .select('id')
          .single()
        if (error) throw error
        return NextResponse.json({ id: data.id })
      }

      case 'update_item': {
        const { item, order_index } = payload
        const { error } = await db
          .from('items')
          .update(itemPayload(item, item.column_id, order_index))
          .eq('id', item.id)
        if (error) throw error
        return NextResponse.json({ ok: true })
      }

      case 'delete_item': {
        const { id } = payload
        const { error } = await db.from('items').delete().eq('id', id)
        if (error) throw error
        return NextResponse.json({ ok: true })
      }

      // ── FULL SYNC ─────────────────────────────────────────────────────────
      case 'full_sync': {
        const { months } = payload as { months: any[] }
        const results: string[] = []

        for (const month of months) {
          const { data: mData, error: mErr } = await db
            .from('months')
            .upsert({ name: month.name, year: month.year, order_index: month.order_index }, { onConflict: 'name,year' })
            .select('id')
            .single()
          if (mErr) throw new Error(`Month "${month.name}": ${mErr.message}`)
          const realMonthId = mData.id

          for (const col of month.columns) {
            let realColId: string
            if (!col.id.startsWith('c_')) {
              const { data: cData, error: cErr } = await db
                .from('columns')
                .update({ month_id: realMonthId, title: col.title, order_index: col.order_index })
                .eq('id', col.id)
                .select('id')
                .single()
              if (cErr) throw new Error(`Column update: ${cErr.message}`)
              realColId = cData.id
            } else {
              const { data: cData, error: cErr } = await db
                .from('columns')
                .insert({ month_id: realMonthId, title: col.title, order_index: col.order_index })
                .select('id')
                .single()
              if (cErr) {
                if (cErr.code === '23505') {
                  const { data: ex } = await db.from('columns').select('id').eq('month_id', realMonthId).eq('title', col.title).single()
                  realColId = ex!.id
                } else throw new Error(`Column insert: ${cErr.message}`)
              } else {
                realColId = cData.id
              }
            }

            await db.from('items').delete().eq('column_id', realColId)
            if (col.items.length > 0) {
              const payloads = col.items.map((item: any, idx: number) => itemPayload(item, realColId, idx))
              const { error: insErr } = await db.from('items').insert(payloads)
              if (insErr) throw new Error(`Items insert: ${insErr.message}`)
            }
            results.push(`${col.title}: ${col.items.length} items`)
          }
        }

        return NextResponse.json({ ok: true, results })
      }

      default:
        return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 })
    }
  } catch (e: any) {
    console.error('[admin API]', e?.message)
    return NextResponse.json({ error: e?.message ?? 'Server error' }, { status: 500 })
  }
}

// ── Read endpoint (uses anon key, just for connection check) ─────────────────
export async function GET(req: NextRequest) {
  if (!checkAuth(req)) return unauthorized()
  const db = createAdminClient()
  const { error } = await db.from('months').select('id').limit(1)
  if (error) return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}

// ── Helper ───────────────────────────────────────────────────────────────────
function itemPayload(item: any, colId: string, idx: number) {
  return {
    column_id:   colId,
    type:        item.type,
    title:       item.title,
    order_index: idx,
    img:         item.img         ?? null,
    body:        item.body        ?? null,
    yt_id:       item.yt_id       ?? null,
    thumb:       item.thumb       ?? null,
    imgs:        item.imgs        ?? null,
    slides:      item.slides      ?? null,
    summary:     item.summary     ?? null,
    link_url:    item.link_url    ?? null,
    url_display: item.url_display ?? null,
    video_url:   item.video_url   ?? null,
    video_loop:  item.video_loop  ?? true,
  }
}