# Portfolio

My personal portfolio site. It's a single page with smooth scrolling and a few case studies of work I've done.

Live at https://portfolio-manasdubey.vercel.app

## Built with

- Next.js 16 (App Router) and React 19, in TypeScript
- Tailwind CSS 4 for styling
- Lenis for smooth scroll
- Fonts (Bricolage Grotesque, IBM Plex Sans, Space Mono) loaded through `next/font`

## Running it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Other scripts: `npm run build` and `npm run start` for a production build, `npm run lint` to run ESLint.

## Layout

Everything lives under `src/`. The home page (`app/page.tsx`) stitches together the sections in `components/sections/` — Hero, Intro, SelectedWork, Experience, AboutSkills and Contact. Case studies are dynamic routes under `app/work/[slug]/`. The smaller pieces (scroll progress, smooth scroll, magnetic wrapper, copy-email button) sit directly in `components/`, with the reduced-motion helper in `lib/`. The hero background (`components/HeroCompile.tsx`) is source code from my Conduit project that turns into its real Python bytecode around the cursor; the text lives in `data/heroSource.ts`. Other motion only plays in response to the visitor (hover, press, copy, opening a case study), and nothing fades in on scroll. Link previews are drawn at build time by the `opengraph-image.tsx` files with the font in `src/assets/`. Content like my links, skills, projects and experience is kept separate in `src/data/`.

## Deploying

It's set up for Vercel — pushing to the connected repo deploys it. To self-host, `npm run build` then `npm run start`.

## Contact

- Email — manas.dubey007@gmail.com
- GitHub — https://github.com/Manasd007
- LinkedIn — https://www.linkedin.com/in/manasdubey0007/
