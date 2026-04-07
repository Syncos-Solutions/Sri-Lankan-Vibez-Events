'use client'
// src/components/admin/AdminLogin.tsx

import { useState } from 'react'

const ADMIN_PASS = process.env.NEXT_PUBLIC_ADMIN_SECRET ?? 'admin123'

export default function AdminLogin({ onAuth }: { onAuth: () => void }) {
  const [pw, setPw]       = useState('')
  const [err, setErr]     = useState(false)
  const [loading, setLoading] = useState(false)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      if (pw === ADMIN_PASS) { onAuth() }
      else { setErr(true); setLoading(false) }
    }, 400)
  }

  return (
    <div style={{ minHeight: '100vh', background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 380, background: '#0f0f0f', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: 36 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#eb5a02', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 20, color: '#fff', margin: '0 auto 14px' }}>SV</div>
          <h1 style={{ fontFamily: 'var(--font-playfair)', fontSize: 22, fontWeight: 700, color: '#fff', marginBottom: 4 }}>Admin Panel</h1>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>Sri Lankan Vibez — Content Manager</p>
        </div>

        <form onSubmit={submit}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: 'rgba(255,255,255,0.6)', marginBottom: 6 }}>
            Password
          </label>
          <input
            type="password"
            value={pw}
            onChange={e => { setPw(e.target.value); setErr(false) }}
            placeholder="Enter admin password"
            autoFocus
            style={{
              width: '100%', background: '#1a1a1a', border: `1px solid ${err ? '#ef4444' : 'rgba(255,255,255,0.1)'}`,
              borderRadius: 8, padding: '10px 14px', fontSize: 14,
              color: '#fff', outline: 'none', marginBottom: 6,
              fontFamily: 'var(--font-dm-sans)',
            }}
          />
          {err && <p style={{ fontSize: 12, color: '#ef4444', marginBottom: 12 }}>Incorrect password</p>}
          <button
            type="submit"
            disabled={loading || !pw}
            style={{
              width: '100%', marginTop: 14,
              background: pw ? '#eb5a02' : 'rgba(235,90,2,0.3)',
              color: '#fff', border: 'none', borderRadius: 8,
              padding: '11px 0', fontSize: 14, fontWeight: 600,
              fontFamily: 'var(--font-dm-sans)',
              cursor: pw ? 'pointer' : 'not-allowed',
              transition: 'background 0.2s',
            }}
          >{loading ? 'Checking…' : 'Sign In'}</button>
        </form>
      </div>
    </div>
  )
}
