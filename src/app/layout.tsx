// src/app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Sri Lankan Vibez — Events Timeline',
  description: 'Explore the moments, stories, and beauty of Sri Lanka through an immersive timeline.',
  openGraph: {
    title: 'Sri Lankan Vibez',
    description: 'An immersive events timeline',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  )
}
