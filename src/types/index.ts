// src/types/index.ts

export type CardType =
  | 'video'
  | 'blog'
  | 'portrait'
  | 'gallery'
  | 'story'
  | 'doc'
  | 'pinterest_video'

export interface StorySlide {
  img: string
  text: string
}

export interface CardItem {
  id: string
  column_id: string
  type: CardType
  title: string
  order_index: number
  // blog / portrait / video / pinterest_video
  img?: string
  body?: string        // renamed from "desc" (reserved word in PostgreSQL)
  // video
  yt_id?: string
  thumb?: string
  // gallery
  imgs?: string[]
  // story
  slides?: StorySlide[]
  // doc
  summary?: string
  link_url?: string    // renamed from "url"
  url_display?: string
  // pinterest video
  video_url?: string
  video_loop?: boolean
}

export interface TimelineColumn {
  id: string
  month_id: string
  title: string
  order_index: number
  items: CardItem[]
}

export interface TimelineMonth {
  id: string
  name: string
  year: number
  order_index: number
  columns: TimelineColumn[]
}

// Supabase raw rows
export interface MonthRow {
  id: string
  name: string
  year: number
  order_index: number
}

export interface ColumnRow {
  id: string
  month_id: string
  title: string
  order_index: number
}

export interface ItemRow {
  id: string
  column_id: string
  type: CardType
  title: string
  order_index: number
  img: string | null
  body: string | null       // was "desc"
  yt_id: string | null
  thumb: string | null
  imgs: string[] | null
  slides: StorySlide[] | null
  summary: string | null
  link_url: string | null   // was "url"
  url_display: string | null
  video_url: string | null
  video_loop: boolean | null
}
