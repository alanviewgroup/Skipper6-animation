# Skipper6 Animation

Interactive text animation built with **SvelteKit** and **GSAP** featuring stagger effects, hover-driven word transitions, and a custom cursor — all with a noir/Gotham aesthetic.

![Skipper6 Animation](static/screenshot.png)

## What It Does

- **Stagger Text Animation** — The word "STAGGER" reveals character-by-character from the center outward on page load using GSAP SplitText with `expo.out` easing
- **Hover-Driven Transitions** — Hovering over any image triggers a smooth text swap: STAGGER exits upward while a random word (e.g. MOTION, CREATE, RHYTHM) enters from below in red
- **Tight Transitions** — Old text exits and new text enters with overlapping timelines on separate DOM layers, creating near-instant swaps with no visual gap
- **Red-to-Red Swaps** — Moving between different images swaps the red word with a sequential exit-then-enter animation
- **Return to STAGGER** — On mouse leave, STAGGER returns from the top (its original position) with a 0.2s delay for the red text to clear first
- **Custom Cursor** — A 90px red circle with a directional arrow follows the mouse with lerp smoothing (factor 0.08), dynamically rotating based on movement direction
- **Image Grid** — 9 images in a flex row that scale from 45px to 150px on hover with smooth GSAP transitions
- **Noir Aesthetic** — Dark background, Thunder Bold LC font, `expo.out` for reveals, `power4.in` for exits, no bounce easing

## Tech Stack

- **SvelteKit** — Framework
- **GSAP 3.15** — Animation engine
- **GSAP SplitText** — Character-level text splitting and animation
- **Thunder Bold LC** — Custom display font

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.
