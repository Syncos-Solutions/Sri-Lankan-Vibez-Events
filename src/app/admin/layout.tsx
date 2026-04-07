// src/app/admin/layout.tsx
import type { Metadata } from 'next'
import '../globals.css'

export const metadata: Metadata = {
  title: 'Admin — Sri Lankan Vibez',
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      {/* Admin always uses its own scroll, not the timeline's overflow:hidden */}
      <body style={{ overflow: 'auto', height: 'auto' }}>
        {children}
      </body>
    </html>
  )
}
