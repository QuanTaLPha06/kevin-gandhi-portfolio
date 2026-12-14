# The Portfolio Console

An interactive retro-futurist personal portfolio built with Next.js, featuring a graphite mechanical-switch console, skeuomorphic animated keycaps, and a live-typing terminal display.

## Features

- **Interactive Mechanical Console**: 11 colour-matched, perspective-aligned keycaps (`P O R T F`, `O L I O`, `✦ PORTFOLIO`, `↵ LET'S TALK`) anchored to a `1536 × 1024` coordinate system.
- **Terminal Display**: Monospace `Courier New` screen with character-by-character typing (`110ms/char`), blinking amber caret, hover/focus previews, and `prefers-reduced-motion` support.
- **Springy Keycap Motion**: `400ms` spring hover (`cubic-bezier(0.22, 1.5, 0.4, 1)`), `80ms` press snap, and a `1.1s` staggered (`85ms`) idle wave every `7s`.
- **Accessible Modals**: `Selected Work`, `About`, `Process`, and `Services` dialogs with `Escape`-to-close, click-outside-to-close, `Tab` focus trapping, and focus restoration.
- **Local Display Name**: Click the highlighted name in the hero to customize it locally (`localStorage`).

## Project Structure

- `frontend/` — Next.js 14 App Router application
  - `src/app/page.tsx` — Console UI, typing engine, keycaps, modals, and contact section
  - `src/app/console.css` — Container-query (`cqw`) scaling, 3D keycaps, and animations
  - `src/app/layout.tsx` — Root layout and metadata
  - `public/device-reference.png` — Console hardware artwork (`1536 × 1024`)
- [`PORTFOLIO_CONSOLE.md`](./PORTFOLIO_CONSOLE.md) — Full end-to-end technical specification and coordinate reference

## Getting Started

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site locally.

## Production Build

```bash
cd frontend
npm run build
npm start
```
