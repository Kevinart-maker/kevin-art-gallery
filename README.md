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
- **New interaction:** add it to `pieces` in `lib/content.ts`, then add a branch for its `kind` in `components/Demo.tsx` (a looping version for the gallery and a live one for its page). The agent passport in `components/passport/` is the example.
- **New write-up:** copy the `agent-passport` entry in `components/process/writeups.tsx`. Pieces without a write-up show "Write-up coming soon".

## Newsletter

`app/actions/subscribe.ts` adds the email to Loops and sends the welcome email (`emails/WelcomeEmail.tsx`) through Resend from hello@kevinodeyemi.com. Set these in Vercel (Project, Settings, Environment Variables):

- `LOOPS_API_KEY`
- `RESEND_API_KEY`

Without them the form still works but only logs the email.

## Articles

- List and metadata: `data/articles.ts`
- Body of each article: `components/articles/<slug>/Article.tsx`, registered in `components/articles/registry.ts`
- Typography helpers (H2, P, Figure, Cite...): `components/articles/Prose.tsx`. Live embeds: `LiveFrame.tsx`.

## Tachy case study

`app/projects/tachy` with the real Tachy UI on sample data in `components/tachy-app`, shown full page at `/projects/tachy/demo/<screen>` and framed on the case study.

## How it works

- `components/Gallery.tsx`: the CSS 3D room. Current piece on the back wall, next ones on the right wall, previous on the left. Swipe, drag, arrows, or click a wall piece. Clicking the centre piece opens its page. It scales down on narrow screens.
- `components/process/useTimeline.ts`: drives the figures like a video (play, pause, scrub, 0.25x to 1x), and lets the component itself be tapped or dragged.
- `components/process/Chapters.tsx`: chapters as dots on the left on desktop, and a Notion-style line rail on the right edge under 1080px.
- Respects reduced motion.
