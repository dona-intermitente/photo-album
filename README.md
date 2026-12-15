# Photo Album

A local-only digital scrapbook photo album built with Next.js. Create, organize, customize, and export photo albums directly in the browser without a backend, authentication, or cloud storage.

## Features

- **Viewport Guard & Splash Screen**: Detects minimum screen resolution and runs a 3-state splash sequence before launching the workspace.
- **Editable Album Cover**: Dedicated first page with customizable title, subtitle, cover photo, typography, and shared background color.
- **Automatic Photo Grid**: Upload up to 6 photos per page, automatically arranged in a Pinterest-style masonry grid.
- **Page Management**: Reorder pages via drag & drop, switch active pages, or delete pages from the management modal.
- **Global Styles**: Customize the static background and color theme, persisted across reloads.
- **Local Persistence**: All album data (cover, photos, pages, order, and styles) is stored locally in the browser using IndexedDB and `localStorage`.
- **PDF Export**: Export the entire album (one page per album page) as a downloadable PDF.
- **New Album Reset**: Clear local storage and start fresh from the floating dock.

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack) & React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4, Radix UI, Lucide Icons
- **State & Storage**: Zustand, `idb-keyval` (IndexedDB)
- **Interactions & Media**: `@dnd-kit/react` (drag & drop), `react-dropzone`, `react-masonry-css`, `embla-carousel-react`
- **PDF Generation**: `jspdf` & `html2canvas-pro`
- **Testing & Quality**: Playwright (E2E), ESLint, Prettier, Husky, Commitlint

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

- `npm run dev` — Start the development server
- `npm run build` — Create an optimized production build
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint
- `npm run test:e2e` — Run Playwright end-to-end tests
