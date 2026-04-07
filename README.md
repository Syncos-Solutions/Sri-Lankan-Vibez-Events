# Sri Lankan Vibez — Events Timeline

A horizontal-scrolling events timeline built with **Next.js 14**, **Framer Motion**, **Tailwind CSS**, and **Supabase**.

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.local` and fill in your values:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
NEXT_PUBLIC_ADMIN_SECRET=your_admin_password
```
> The app ships with seed data so it works immediately without Supabase.

### 3. Run locally
```bash
npm run dev
```
| Route | Description |
|---|---|
| `http://localhost:3000` | Public timeline |
| `http://localhost:3000/admin/events` | Admin panel (password-gated) |

### 4. Build for production
```bash
npm run build
npm start
```

---

## Supabase Setup (optional)

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and paste + run `supabase-schema.sql`
3. Copy your **Project URL** and **anon key** into `.env.local`
4. In `src/app/page.tsx`, uncomment the `fetchTimeline()` call

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                  # Public timeline page (/)
│   ├── layout.tsx                # Root layout
│   ├── globals.css
│   └── admin/
│       ├── layout.tsx            # Admin layout (own scroll context)
│       └── events/page.tsx       # Admin panel (/admin/events)
├── components/
│   ├── timeline/
│   │   ├── TimelineClient.tsx    # Scroll hijack, drag, touch
│   │   ├── Header.tsx            # Logo, month pills, theme toggle
│   │   ├── MonthRail.tsx         # Scrolling month label bar
│   │   ├── TimelineColumn.tsx    # Single column of cards
│   │   └── CardRenderer.tsx      # All 7 card type faces
│   ├── modals/
│   │   ├── ModalRouter.tsx       # Picks correct modal by type
│   │   ├── ModalBackdrop.tsx     # Shared animated backdrop
│   │   ├── BlogModal.tsx
│   │   ├── PortraitModal.tsx
│   │   ├── VideoModal.tsx        # YouTube embed
│   │   ├── GalleryModal.tsx      # Image slider + thumbnails
│   │   ├── StoryModal.tsx        # Portrait stories + progress bars
│   │   ├── DocModal.tsx          # Wikipedia iframe
│   │   └── PinterestVideoModal.tsx
│   └── admin/
│       ├── AdminClient.tsx       # Main admin layout + state
│       ├── AdminLogin.tsx        # Password gate
│       ├── MonthSelector.tsx     # Add/select months
│       ├── ColumnManager.tsx     # Add/rename/delete columns
│       ├── ItemForm.tsx          # Dynamic form per card type
│       └── ItemList.tsx          # Edit/delete existing cards
├── lib/
│   ├── supabase.ts               # Supabase client
│   └── data.ts                   # fetchTimeline() + SEED_DATA
└── types/index.ts                # All TypeScript interfaces
```

---

## Card Types

| Type | Description |
|---|---|
| `blog` | Landscape image + full blog text |
| `portrait` | Tall portrait image lightbox |
| `video` | YouTube embed with autoplay |
| `gallery` | 2×2 grid → full slider with thumbnails |
| `story` | Full-portrait slides with 7s progress bars |
| `doc` | Wikipedia/URL iframe embed |
| `pinterest_video` | Auto-playing muted `.mp4` video loop |

---

## Scrolling

- **Mouse wheel** (vertical) → converted to horizontal scroll
- **Mouse drag** — click and drag the timeline left/right
- **Touch swipe** — left/right swipe on mobile
- **Month pills** in header → jump to that month instantly
- All powered by Framer Motion `useSpring` for buttery smooth animation

---

## Deployment

Deploy to [Vercel](https://vercel.com) in one click:
1. Push to GitHub
2. Import project in Vercel
3. Add the four environment variables in Vercel settings
4. Deploy

---

## Admin Panel

Navigate to `/admin/events`. The password is whatever you set in `NEXT_PUBLIC_ADMIN_SECRET`.

The 3-step flow:
1. **Select or create a Month** (e.g., "March 2025")
2. **Select or create a Column** within that month
3. **Add a Card** — choose the type and fill in the dynamic form

All changes persist to `localStorage` in dev mode. Connect Supabase for production persistence.
