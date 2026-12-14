# The Portfolio Console — End-to-End Documentation

This document covers the complete architecture, visual specification, coordinate system, interaction model, and setup for **The Portfolio Console** revamp in `d:\portfolio\frontend`.

---

## 1. Overview & Architecture

The portfolio is built as a lightweight, responsive Next.js (App Router) single-page experience styled in interactive retro-futurism with skeuomorphic mechanical keycaps and a terminal display.

### Key Files
- [`frontend/src/app/layout.tsx`](file:///d:/portfolio/frontend/src/app/layout.tsx): Root HTML shell, `Inter` sans-serif font, `#111113` near-black background, and metadata.
- [`frontend/src/app/console.css`](file:///d:/portfolio/frontend/src/app/console.css): Container-query (`cqw`) scaling, terminal screen typography, blinking amber caret, 3D keycap faces/sidewalls, spring hover/press states, idle wave keyframes, and `prefers-reduced-motion` rules.
- [`frontend/src/app/page.tsx`](file:///d:/portfolio/frontend/src/app/page.tsx): Full page layout, editable local display name, terminal typing engine, 11 interactive keycaps, credibility strip, contact section, and accessible modal dialogs.
- [`frontend/public/device-reference.png`](file:///d:/portfolio/frontend/public/device-reference.png): Static `1536 × 1024` device artwork used as the base layer.

---

## 2. Page Structure & Content

1. **Header**:
   - Left: lowercase `debbie.` wordmark with an orange dot (`#EC6426`).
   - Center: `Work`, `About`, `Process`, and `Services` buttons (mirroring the keycap modal destinations).
   - Right: `Let's Talk` anchor link scrolling smoothly to `#contact`.
   - Responsive: Wraps navigation onto a second row on narrow screens without horizontal overflow.
2. **Introduction**:
   - Status: `Available for work`
   - Heading: `Hi, I'm Debbie` (`Debbie` highlighted in pink `#E4A5CA`; clicking it allows editing the display name locally via `localStorage` key `portfolio-console-display-name`).
   - Subtitle: `A vibe coder with a curious mind building digital experiences.`
3. **Device Console**:
   - Centered beneath the introduction (`max-width: 1120px` inside a `1320px` page container).
   - Uses `aspect-ratio: 1536 / 1024` and `container-type: inline-size` so the artwork, terminal screen, and keycaps scale together without drifting.
4. **Credibility Strip**:
   - Repeated horizontal strip: `Trusted by 30 brands ✦ 50 apps built`.
5. **Contact Section (`#contact`)**:
   - Heading: `Good design starts with hello.`
   - Copy: `Have a project in mind, a half-formed idea, or just want to say hi?`
   - Link: `hello@debbie.example ↗`

---

## 3. Terminal Screen & Typing Engine

- **Placement**: `left: 21.8%`, `top: 17.9%`, `width: 56.9%`, `height: 15.3%`, rotated `-3deg` and skewed horizontally `5deg`.
- **Typography**: `Courier New, Courier, monospace`.
  - Metadata: `DEBBIE / CREATIVE INDEX` (left) and `TYPING` / `READY` (right) in amber (`#F8A91F`).
  - Title: `3.35cqw`, `line-height: 1.1`, bold warm cream (`#FDE3CF`) with subtle glow.
  - Supporting line: muted grey (`#9ca3af`), appears immediately.
- **Typing Behavior**:
  - Initial load: `350ms` cursor pause, then types `Debbie's portfolio` at `110ms` per character with a narrow blinking amber caret.
  - Hover/focus on a keycap: cancels any active typing timer immediately (no interleaved text), ignores redundant requests for the same title, and types the key's destination title.
  - Leaving keys: restores the welcome title after a `350ms` delay unless a key remains focused or a modal is open.
  - Accessibility: Full `aria-label` on the heading; `prefers-reduced-motion` displays text immediately and disables caret blinking.

---

## 4. Keycap Coordinate & Palette Reference

All coordinates are measured against the `1536 × 1024` reference image before rotation (`-3.2deg`) and horizontal skew (`4.8deg`):

```
Left   = (Centre X - Width / 2) / 1536 * 100%
Top    = (Centre Y - Height / 2) / 1024 * 100%
Width  = Width / 1536 * 100%
Height = Height / 1024 * 100%
```

| Key | Label | Centre (X, Y) | Size (W × H) | Face / Base | Ink | Destination |
| --- | --- | --- | --- | --- | --- | --- |
| `P` | `SELECTED WORK` | 379, 590 | 156 × 130 | `#EC6426` / `#AD4017` | `#66271B` | Selected Work |
| `O` | `ABOUT ME` | 580, 580 | 156 × 130 | `#F8A91F` / `#BC7512` | `#66271B` | About |
| `R` | `MY PROCESS` | 782, 570 | 156 × 130 | `#FDE3CF` / `#CAA58A` | `#66271B` | Process |
| `T` | `WHAT I DO` | 982, 559 | 156 × 130 | `#2E573A` / `#193A23` | `#FDE3CF` | Services |
| `F` | `EXPLORE` | 1184, 548 | 156 × 130 | `#72AC43` / `#487A26` | `#66271B` | Selected Work |
| `O` | `A LITTLE ABOUT ME` | 355, 783 | 98 × 108 | `#E4A5CA` / `#B76F9B` | `#66271B` | About |
| `L` | `THE PROCESS` | 479, 776 | 98 × 108 | `#66271B` / `#40150E` | `#FDE3CF` | Process |
| `I` | `MY APPROACH` | 602, 770 | 98 × 108 | `#EC6426` / `#AD4017` | `#66271B` | Services |
| `O` | `SAY HELLO` | 728, 763 | 98 × 108 | `#F8A91F` / `#BC7512` | `#66271B` | `#contact` |
| `✦` | `PORTFOLIO` | 852, 756 | 98 × 108 | `#E4A5CA` / `#B76F9B` | `#66271B` | Selected Work |
| `↵` | `LET'S TALK` | 1135, 745 | 374 × 112 | `#252525` / `#101010` | `#FFFFFF` | `#contact` |

---

## 5. Motion, Accessibility & Modals

- **Keycap Motion**:
  - Rest lift: `0.8cqw`
  - Hover/focus lift: `2.7cqw` (`400ms` spring `cubic-bezier(0.22, 1.5, 0.4, 1)`)
  - Press snap: `80ms` downward
  - Idle wave: `1.1s` per key, `85ms` stagger, repeating every `7s` (peaks `3.8cqw`, dips `0.2cqw`, rebounds `1.3cqw`, settles `0.8cqw`). Pauses when hovering/interacting, when a dialog is open, when the tab is hidden, or when a key has keyboard focus.
- **Modals**:
  - `Selected Work`, `About`, `Process`, and `Services` open in an accessible `role="dialog"` with `aria-modal="true"`, a `Close` button, `Escape`-to-close, click-outside-to-close, `Tab` focus trapping, and focus restoration to the triggering control.

---

## 6. Running & Remaining Placeholders

### Run Locally
```bash
cd d:\portfolio\frontend
npm run dev
```

### Production Build
```bash
cd d:\portfolio\frontend
npm run build
```

### Placeholders to Confirm Before Launch
1. **Device Artwork**: Replace `d:\portfolio\frontend\public\device-reference.png` with your original `1536 × 1024` PNG if needed.
2. **Contact Email**: Replace `hello@debbie.example` in `frontend/src/app/page.tsx` with your real email address.
3. **Credibility Strip**: Confirm `Trusted by 30 brands` and `50 apps built` before public use.
