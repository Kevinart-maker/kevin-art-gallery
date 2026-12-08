# Kevin Odeyemi, portfolio

Next.js site with a 3D gallery homepage, process pages for each interaction, and a Me page.

## Run it

```bash
npm install
npm run dev
```

## Where to edit

- **All text, links and lists:** `lib/content.ts`. Look for `TODO` (cal.com link, Spotify link, Instagram and TikTok handles, Tachy image).
- **Your photo:** add `public/avatar.png`. Until then a grey circle shows.
- **Tachy in the gallery:** put a screenshot or GIF in `public/` and set `image` in `projects` in `lib/content.ts`.
- **New interaction:** add it to `pieces` in `lib/content.ts`, then add its looping and live versions in `components/Demo.tsx`.
- **New write-up:** copy the `payment-approval` entry in `components/process/writeups.tsx`. Pieces without a write-up show "Write-up coming soon".

## How it works

- `components/Gallery.tsx`: the CSS 3D room. Current piece on the back wall, next ones on the right wall, previous on the left. Swipe, drag, arrows, or click a wall piece. Clicking the centre piece opens its page. It scales down on narrow screens.
- `components/process/useTimeline.ts`: drives the figures like a video (play, pause, scrub, 0.25x to 1x), and lets the component itself be tapped or dragged.
- `components/process/Chapters.tsx`: chapters as dots on the left on desktop, and a Notion-style line rail on the right edge under 1080px.
- Respects reduced motion.
