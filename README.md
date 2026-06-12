# MAXPERTISE — Elite AI Services Agency

A deliberately extravagant, black-and-gold landing page for **Maxpertise**,
a bespoke AI services agency. Pure static site — no build step.

## Run it

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

Or open `index.html` via any static host (GitHub Pages, Netlify, Vercel).

## What's inside

| Piece | How |
| --- | --- |
| Hero brand film (liquid gold / neural network) | Generated with **Higgsfield** (Google Veo 3.1 Lite, text-to-video) |
| Rotating chrome-and-gold sculpture film | Generated with **Higgsfield** (Nano Banana image → Veo 3.1 Lite image-to-video) |
| Interactive 3D gold artifact (drag it) | Three.js `MeshPhysicalMaterial` torus knot + particle field, scroll-linked rotation |
| Animated transitions | GSAP + ScrollTrigger: preloader gold-veil sweep, per-character title reveals, scrub word reveals, pinned cinematic "Craft" section, scroll-velocity marquee, parallax hero |
| Smooth scrolling | Lenis |
| Finishing touches | Custom magnetic cursor, film grain overlay, spotlight service cards, animated stat counters |

## Media hosting

Generated media is currently referenced from the Higgsfield CDN. To
self-host it (recommended for production), run:

```bash
bash scripts/fetch-assets.sh
```

This downloads everything into `assets/` and rewrites `index.html` to use
the local copies.

## Notes on the Higgsfield generation budget

The account had 10 free credits. Spent: 2 (sculpture image) + 4 (hero
video) + 4 (sculpture video). A full GLB 3D mesh export (`image_to_3d`)
costs 20+ credits, so the interactive 3D piece is rendered in real time
with Three.js instead, echoing the generated sculpture.
