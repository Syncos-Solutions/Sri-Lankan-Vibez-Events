// src/app/page.tsx
import TimelineClient from '@/components/timeline/TimelineClient'
import { fetchTimeline } from '@/lib/data'
import type { TimelineMonth } from '@/types'

// Never cache — always fetch the latest data from Supabase on every request
export const dynamic = 'force-dynamic'
export const revalidate = 0

async function getData(): Promise<TimelineMonth[]> {
  try {
    const data = await fetchTimeline()
    return data
  } catch (err) {
    console.error('[getData] Supabase fetch failed:', err)
    return []
  }
}

export default async function HomePage() {
  const months = await getData()
  return <TimelineClient months={months} />
}