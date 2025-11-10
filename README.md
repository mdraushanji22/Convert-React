# GSAP Full-Screen Scroll Slideshow (React)

A polished, full-bleed slideshow that feels like a modern editorial site. Built with React + Vite, animated with GSAP, optionally smoothed with Lenis, and sprinkled with tasteful sound FX.

Why this exists:
- You want a crisp full-screen layout with pinned content and parallax backgrounds.
- You need word-by-word featured text reveals that feel premium.
- You prefer click/section navigation but can flip a switch to enable scroll-driven snapping.

Jump to Quick Start below to run it immediately.

## Quick Start
- Install deps: `npm install`
- Run dev server: `npm run dev`
- Open the URL printed by Vite in your browser.

## Features
- **GSAP animations** with `ScrollTrigger` and `CustomEase` for smooth transitions
- **Sectioned slideshow** with background parallax, word-by-word featured text reveals, and progress indicator
- **Interactive navigation** via left/right columns (artists/categories)
- **Optional smooth scrolling** powered by `lenis`
- **Sound FX** (hover, click, text change) activated after first user interaction
- **Debug overlay** toggled with the `H` key

## Tech Stack
- React 19 + Vite 7
- GSAP 3 (`gsap`, `ScrollTrigger`, `CustomEase`)
- Lenis (smooth scroll)
- Tailwind CSS v4 (via `@tailwindcss/postcss`) + PostCSS + Autoprefixer
- ESLint, Vitest, Testing Library (available; tests not included by default)

## Getting Started
### Prerequisites
- Node.js 18+ and npm

### Install
```bash
npm install
```

### Development
```bash
npm run dev
```
Launches Vite dev server. Open the printed URL in your browser.

### Build
```bash
npm run build
```
Outputs production assets to `dist/`.

### Preview
```bash
npm run preview
```
Serves the production build locally.

