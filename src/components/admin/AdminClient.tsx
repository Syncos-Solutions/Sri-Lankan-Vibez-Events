'use client'
// src/components/admin/AdminClient.tsx
// All writes go through /api/admin (server-side, uses service_role key).
// Reads still use the anon Supabase client (SELECT is publicly allowed by RLS).

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import type { TimelineMonth, CardItem } from '@/types'
import AdminLogin from './AdminLogin'
import MonthSelector from './MonthSelector'
import ColumnManager from './ColumnManager'
import ItemForm from './ItemForm'
import ItemList from './ItemList'

const STORAGE_KEY = 'slv_admin_data_v3'
const ADMIN_PASS  = process.env.NEXT_PUBLIC_ADMIN_SECRET ?? 'admin123'

type DBStatus = 'idle' | 'checking' | 'ok' | 'error'

// ── API helper: all writes go through /api/admin ─────────────────────────────
async function api(action: string, payload: object): Promise<any> {
  const res = await fetch('/api/admin', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-admin-password': ADMIN_PASS,
    },
    body: JSON.stringify({ action, payload }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? `API error ${res.status}`)
  return data
}

export default function AdminClient() {
  const router = useRouter()

  const [authed,       setAuthed]       = useState(false)
  const [months,       setMonths]       = useState<TimelineMonth[]>([])
  const [activeMonth,  setActiveMonth]  = useState<string | null>(null)
  const [activeColId,  setActiveColId]  = useState<string | null>(null)
  const [showItemForm, setShowItemForm] = useState(false)
  const [editItem,     setEditItem]     = useState<CardItem | null>(null)
  const [saved,        setSaved]        = useState(false)
  const [dbStatus,     setDbStatus]     = useState<DBStatus>('idle')
  const [dbLog,        setDbLog]        = useState<string[]>([])
  const [syncing,      setSyncing]      = useState(false)

  function log(msg: string) {
    setDbLog(prev => [...prev.slice(-30), `${new Date().toLocaleTimeString()} ${msg}`])
  }

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      setMonths(raw ? JSON.parse(raw) : [])
    } catch { setMonths([]) }
  }, [])

  function persist(next: TimelineMonth[]) {
    setMonths(next)
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch {}
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function refreshPublicPage() { router.refresh() }

  const checkDB = useCallback(async () => {
    setDbStatus('checking')
    log('Checking connection…')
    try {
      const res = await fetch('/api/admin', { headers: { 'x-admin-password': ADMIN_PASS } })
      const data = await res.json()
      if (!data.ok) throw new Error(data.error)
      setDbStatus('ok')
      log('✓ Connected')
    } catch (e: any) {
      setDbStatus('error')
      log('✗ ' + (e?.message ?? 'Failed'))
    }
  }, [])

  async function loadFromSupabase() {
    log('Loading from Supabase…')
    try {
      const { data: mRows, error: mErr } = await supabase.from('months').select('*').order('order_index')
      if (mErr) throw mErr
      const { data: cRows, error: cErr } = await supabase.from('columns').select('*').order('order_index')
      if (cErr) throw cErr
      const { data: iRows, error: iErr } = await supabase.from('items').select('*').order('order_index')
      if (iErr) throw iErr
      if (!mRows?.length) { log('No data in DB.'); return }

      const loaded: TimelineMonth[] = mRows.map(m => ({
        id: m.id, name: m.name, year: m.year, order_index: m.order_index,
        columns: (cRows ?? []).filter(c => c.month_id === m.id).map(col => ({
          id: col.id, month_id: m.id, title: col.title, order_index: col.order_index,
          items: (iRows ?? []).filter(i => i.column_id === col.id).map(i => ({
            id: i.id, column_id: col.id, type: i.type, title: i.title, order_index: i.order_index,
            img: i.img || undefined, body: i.body || undefined, yt_id: i.yt_id || undefined,
            thumb: i.thumb || undefined, imgs: i.imgs || undefined, slides: i.slides || undefined,
            summary: i.summary || undefined, link_url: i.link_url || undefined,
            url_display: i.url_display || undefined, video_url: i.video_url || undefined,
            video_loop: i.video_loop ?? true,
          }))
        }))
      }))
      persist(loaded)
      log(`✓ Loaded ${mRows.length} months, ${cRows?.length ?? 0} columns, ${iRows?.length ?? 0} items`)
    } catch (e: any) {
      log('✗ Load error: ' + e?.message)
    }
  }

  async function syncAll() {
    setSyncing(true)
    log('Starting full sync…')
    try {
      const { results } = await api('full_sync', { months })
      for (const r of results ?? []) log(`  ✓ ${r}`)
      log('✓ Full sync complete!')
      await loadFromSupabase()
      refreshPublicPage()
    } catch (e: any) {
      log('✗ Sync error: ' + e?.message)
    }
    setSyncing(false)
  }

  // ── Month CRUD ─────────────────────────────────────────────────────────────
  function addMonth(name: string, year: number) {
    if (months.some(m => m.name === name && m.year === year)) return
    const tempId = `m_${Date.now()}`
    const newMonth: TimelineMonth = { id: tempId, name, year, order_index: months.length, columns: [] }
    const next = [...months, newMonth]
    persist(next)

    api('upsert_month', { name, year, order_index: newMonth.order_index })
      .then(({ id }: { id: string }) => {
        setMonths(prev => prev.map(m => m.id === tempId ? { ...m, id } : m))
        log(`✓ Month "${name} ${year}" saved`)
        refreshPublicPage()
      })
      .catch((e: any) => log('✗ Add month: ' + e?.message))
  }

  function deleteMonth(id: string) {
    if (!confirm('Delete this month and ALL its columns and cards?')) return
    persist(months.filter(m => m.id !== id))
    if (activeMonth === id) { setActiveMonth(null); setActiveColId(null) }
    if (!id.startsWith('m_')) {
      api('delete_month', { id })
        .then(() => { log('✓ Month deleted'); refreshPublicPage() })
        .catch((e: any) => log('✗ Delete month: ' + e?.message))
    }
  }

  // ── Column CRUD ────────────────────────────────────────────────────────────
  function addColumn(title: string) {
    if (!activeMonth) return
    const month = months.find(m => m.id === activeMonth)
    if (!month) return
    const tempId = `c_${Date.now()}`
    const newCol = { id: tempId, month_id: activeMonth, title, order_index: month.columns.length, items: [] }
    persist(months.map(m => m.id !== activeMonth ? m : { ...m, columns: [...m.columns, newCol] }))

    if (month.id.startsWith('m_')) {
      log(`ℹ Month not in DB yet — run Full Sync to save column "${title}"`)
      return
    }
    api('insert_column', { month_id: month.id, title, order_index: newCol.order_index })
      .then(({ id }: { id: string }) => {
        setMonths(prev => prev.map(m => ({ ...m, columns: m.columns.map(c => c.id === tempId ? { ...c, id } : c) })))
        log(`✓ Column "${title}" saved`)
        refreshPublicPage()
      })
      .catch((e: any) => log('✗ Add column: ' + e?.message))
  }

  function deleteColumn(colId: string) {
    if (!confirm('Delete this column and all its cards?')) return
    persist(months.map(m => ({ ...m, columns: m.columns.filter(c => c.id !== colId) })))
    if (activeColId === colId) setActiveColId(null)
    if (!colId.startsWith('c_')) {
      api('delete_column', { id: colId })
        .then(() => { log('✓ Column deleted'); refreshPublicPage() })
        .catch((e: any) => log('✗ Delete column: ' + e?.message))
    }
  }

  function renameColumn(colId: string, title: string) {
    persist(months.map(m => ({ ...m, columns: m.columns.map(c => c.id === colId ? { ...c, title } : c) })))
    if (!colId.startsWith('c_')) {
      api('rename_column', { id: colId, title })
        .then(() => { log(`✓ Renamed to "${title}"`); refreshPublicPage() })
        .catch((e: any) => log('✗ Rename: ' + e?.message))
    } else {
      log(`ℹ Rename saved locally — run Full Sync to persist`)
    }
  }

  // ── Item CRUD ──────────────────────────────────────────────────────────────
  function saveItem(item: Omit<CardItem, 'id' | 'column_id' | 'order_index'>) {
    if (!activeColId || !activeMonth) return

    if (editItem) {
      const updated: CardItem = { ...editItem, ...item }
      persist(months.map(m => ({
        ...m, columns: m.columns.map(col => ({
          ...col, items: col.items.map(i => i.id === editItem.id ? updated : i)
        }))
      })))
      setEditItem(null)
      if (!editItem.id.startsWith('i_')) {
        const col = months.flatMap(m => m.columns).find(c => c.items.some(i => i.id === editItem.id))
        const idx = col?.items.findIndex(i => i.id === editItem.id) ?? 0
        api('update_item', { item: updated, order_index: idx })
          .then(() => { log(`✓ Updated "${item.title}"`); refreshPublicPage() })
          .catch((e: any) => log('✗ Update: ' + e?.message))
      } else {
        log(`ℹ Local-only item — run Full Sync to persist`)
      }
    } else {
      const col = months.find(m => m.id === activeMonth)?.columns.find(c => c.id === activeColId)
      const newIdx = col?.items.length ?? 0
      const newItem: CardItem = { ...item, id: `i_${Date.now()}`, column_id: activeColId, order_index: newIdx }
      persist(months.map(m => ({
        ...m, columns: m.columns.map(c => c.id !== activeColId ? c : { ...c, items: [...c.items, newItem] })
      })))
      if (activeColId.startsWith('c_')) {
        log(`ℹ Column not in DB yet — run Full Sync to save "${item.title}"`)
      } else {
        api('insert_item', { item: newItem, column_id: activeColId, order_index: newIdx })
          .then(({ id }: { id: string }) => {
            setMonths(prev => prev.map(m => ({
              ...m, columns: m.columns.map(c => ({
                ...c, items: c.items.map(i => i.id === newItem.id ? { ...i, id } : i)
              }))
            })))
            log(`✓ Saved "${item.title}"`)
            refreshPublicPage()
          })
          .catch((e: any) => log('✗ Save item: ' + e?.message))
      }
    }
    setShowItemForm(false)
  }

  function deleteItem(itemId: string) {
    persist(months.map(m => ({
      ...m, columns: m.columns.map(col => ({ ...col, items: col.items.filter(i => i.id !== itemId) }))
    })))
    if (!itemId.startsWith('i_')) {
      api('delete_item', { id: itemId })
        .then(() => { log('✓ Item deleted'); refreshPublicPage() })
        .catch((e: any) => log('✗ Delete item: ' + e?.message))
    }
  }

  const curMonth  = months.find(m => m.id === activeMonth) ?? null
  const curColumn = curMonth?.columns.find(c => c.id === activeColId) ?? null

  if (!authed) return <AdminLogin onAuth={() => setAuthed(true)} />

  return (
    <div style={{ fontFamily: 'var(--font-dm-sans)', background: '#000', minHeight: '100vh' }}>
      <div style={{ borderBottom: '2px solid #eb5a02', padding: '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, background: '#000', zIndex: 50 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#eb5a02', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, color: '#fff' }}>SV</div>
          <span style={{ fontFamily: 'var(--font-playfair)', fontSize: 18, fontWeight: 700, color: '#fff' }}>
            Sri Lankan <span style={{ color: '#eb5a02' }}>Vibez</span>
            <span style={{ fontFamily: 'var(--font-dm-sans)', fontSize: 12, fontWeight: 400, color: 'rgba(255,255,255,0.4)', marginLeft: 8 }}>Admin</span>
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {saved && <span style={{ fontSize: 12, color: '#4ade80' }}>✓ Saved</span>}
          <a href="/" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', textDecoration: 'none', border: '1px solid rgba(255,255,255,0.15)', padding: '5px 12px', borderRadius: 6 }}>View Site ↗</a>
          <button onClick={() => setAuthed(false)} style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', background: 'none', border: '1px solid rgba(255,255,255,0.15)', padding: '5px 12px', borderRadius: 6, cursor: 'pointer' }}>Log out</button>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 20px' }}>
        <div style={{ background: '#0f0f0f', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 12, padding: 18, marginBottom: 20 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#eb5a02', marginBottom: 12 }}>Database</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: dbLog.length ? 10 : 0 }}>
            <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: dbStatus === 'ok' ? 'rgba(5,150,105,0.15)' : dbStatus === 'error' ? 'rgba(220,38,38,0.15)' : 'rgba(255,200,0,0.12)', color: dbStatus === 'ok' ? '#34d399' : dbStatus === 'error' ? '#f87171' : '#f59e0b', border: `1px solid ${dbStatus === 'ok' ? 'rgba(5,150,105,0.3)' : dbStatus === 'error' ? 'rgba(220,38,38,0.3)' : 'rgba(255,200,0,0.25)'}` }}>
              {dbStatus === 'idle' ? 'Not checked' : dbStatus === 'checking' ? 'Checking…' : dbStatus === 'ok' ? '✓ Connected' : '✗ Error'}
            </span>
            <Btn onClick={checkDB}>Check DB</Btn>
            <Btn onClick={loadFromSupabase}>↓ Load from Supabase</Btn>
            <Btn onClick={syncAll} disabled={syncing}>{syncing ? 'Syncing…' : '↑ Full Sync'}</Btn>
            <Btn onClick={() => setDbLog([])}>Clear log</Btn>
          </div>
          {dbLog.length > 0 && (
            <div style={{ fontFamily: 'monospace', fontSize: 11, lineHeight: 1.8, maxHeight: 120, overflowY: 'auto', background: '#000', borderRadius: 6, padding: '8px 12px' }}>
              {dbLog.map((l, i) => (
                <div key={i} style={{ color: l.includes('✗') ? '#f87171' : l.includes('✓') ? '#4ade80' : l.includes('ℹ') ? '#60a5fa' : 'rgba(255,255,255,0.45)' }}>{l}</div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gap: 20, gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          <AdminCard title="1 · Months">
            <MonthSelector months={months} activeId={activeMonth}
              onSelect={id => { setActiveMonth(id); setActiveColId(null); setShowItemForm(false) }}
              onAdd={addMonth} onDelete={deleteMonth} />
          </AdminCard>

          <AdminCard title={curMonth ? `2 · Columns — ${curMonth.name} ${curMonth.year}` : '2 · Columns'}>
            {curMonth
              ? <ColumnManager columns={curMonth.columns} activeId={activeColId}
                  onSelect={id => { setActiveColId(id); setShowItemForm(false) }}
                  onAdd={addColumn} onDelete={deleteColumn} onRename={renameColumn} />
              : <EmptyHint text="← Select a month first" />}
          </AdminCard>

          <AdminCard
            title={curColumn ? `3 · Cards — "${curColumn.title}"` : '3 · Cards'}
            action={curColumn
              ? <button onClick={() => { setEditItem(null); setShowItemForm(s => !s) }}
                  style={{ fontSize: 12, background: '#eb5a02', color: '#fff', border: 'none', padding: '5px 14px', borderRadius: 6, cursor: 'pointer', fontWeight: 600 }}>
                  {showItemForm ? '✕ Cancel' : '+ Add Card'}
                </button>
              : undefined}
          >
            {curColumn ? (
              <>
                {showItemForm && (
                  <div style={{ marginBottom: 16 }}>
                    <ItemForm initial={editItem ?? undefined} onSave={saveItem}
                      onCancel={() => { setShowItemForm(false); setEditItem(null) }} />
                  </div>
                )}
                <ItemList items={curColumn.items}
                  onEdit={item => { setEditItem(item); setShowItemForm(true) }}
                  onDelete={deleteItem} />
              </>
            ) : <EmptyHint text="← Select a column first" />}
          </AdminCard>
        </div>
      </div>
    </div>
  )
}

function AdminCard({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div style={{ background: '#0f0f0f', border: '1px solid rgba(255,255,255,0.10)', borderRadius: 14, overflow: 'hidden' }}>
      <div style={{ padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{title}</div>
        {action}
      </div>
      <div style={{ padding: 18, maxHeight: '65vh', overflowY: 'auto', scrollbarWidth: 'thin', scrollbarColor: '#eb5a02 transparent' }}>
        {children}
      </div>
    </div>
  )
}

function EmptyHint({ text }: { text: string }) {
  return <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.25)', textAlign: 'center', padding: '20px 0' }}>{text}</div>
}

function Btn({ onClick, children, disabled }: { onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled}
      style={{ fontSize: 11, color: disabled ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.55)', background: 'none', border: '1px solid rgba(255,255,255,0.12)', padding: '4px 12px', borderRadius: 20, cursor: disabled ? 'not-allowed' : 'pointer', fontFamily: 'var(--font-dm-sans)' }}>
      {children}
    </button>
  )
}