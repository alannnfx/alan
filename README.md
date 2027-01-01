# alan

Portfolio of alan (@alannnfx): building in AI

Live: https://alann.site

## Design

Warm paper (#FAF8F4), near-black ink, one accent: soft periwinkle (#6B7FE0) with a deep navy (#1B2157). Headings in
Newsreader (display cut), everything else in Inter (both self-hosted in `public/media/fonts`). Thin cards, hairline borders,
blue halftone accents. A dark theme sits behind the half-filled disc in the top bar and the nav pill; the site follows
the system setting until a visitor picks one, then remembers it.

- Preloader: a serif counter from 000 to 100, once per session
- Hero: a framed top bar (name, sections, theme, let's talk), the line on the left, the bio lines and the telegram
  button on the right, and alan's photo as a halftone of dots rising out of a dot field (WebGL, background removed,
  blue eye bar), printed in navy dots on paper. A strip of the launches runs along the bottom
- Worked with: an endless rail of compact brand cards with official logos from `public/logos`, auto-moves, drags, swipes and snaps
- A dithered blue cloud band (WebGL, bayer dither, drifts slowly)
- Statement: three lines that light up word by word as you scroll
- Works: a conveyor of the 12 launches through a pillar with alan's pfp tile. Cards are grey drafts left of the
  pillar and turn into the real card as they cross it. Clicking the tile surges the conveyor
- What i cover: three topics, then the launches by topic in a 4 x 2 grid
- How i post: copy, a checklist and a soft panel with a stack of real launches
- What i posted lately: a rail of post cards
- Projects: one section per project, each with its own link, like alann.site/#games and alann.site/#gpu-engineering
- About (the same dot portrait), then a bone footer with the giant serif
  `alan` wordmark and an engraved crowd video

Scroll motion, each once per visit: the hero copy drifts away while the dot portrait sinks back into the grid
(scrubbed with the scroll), the works stage switches on (line, tile, stand, then the cards outward from the
centre), and lists, short copy and footer columns rise in as one wave. All of it lives in `src/motion.ts`.

The nav pill that appears after the hero is the only liquid glass on the site.

## Add things

| To add | Edit | How |
|---|---|---|
| a daily post | `src/posts.ts` | copy one line, paste it at the top, change url, date, text, image, views |
| a project or game | `src/projects.ts` | copy one block, change the id, words, picture and buttons |
| a brand line or link | `src/brands.ts` | replace the [placeholder]. Placeholders show with `npm run dev` only |

## Stack

- React 19, Vite, TypeScript
- GSAP (ScrollTrigger, SplitText) and Lenis, nothing else at runtime
- Fonts: Newsreader and Inter, self hosted in `public/media/fonts` with their licences

## Where things live

| Path | What |
|---|---|
| `src/content.ts` | Every string, link, work and X metric on the site |
| `src/motion.ts` | Smooth scroll, preloader, reveals, marquee, magnetic buttons, footer letters |
| `src/styles/tokens.css` | Colours, type scale, grid, easing |
| `src/styles/site.css` | All section styles |
| `src/theme.ts` | Light / dark switch and the colours the WebGL portraits use |
| `src/components/` | One file per section, plus `HalftonePortrait` (hero, works tile, About), `ThemeToggle` and `LiquidGlass` |
| `tools/` | Python scripts that rebuild the halftone texture and the static fallbacks from the cutout pfp |
| `public/media/` | Fonts, pfp files, ASCII posters and loops, footer video, logos, thumbnails |


## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # type check + production build into dist/
npm run preview  # serve the build
```

Reduced motion is respected everywhere: no smooth scroll, a still conveyor (a tile click steps one card), a still
halftone frame, a still logo strip and the footer poster instead of video. Phones with little
memory or few cores get pre-rendered images of both portraits instead of WebGL.
