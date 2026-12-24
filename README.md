# Portfolio

My personal portfolio site. It's a single page with smooth scrolling and a few case studies of work I've done.

Live at https://portfolio-manasdubey.vercel.app

## Built with

- Next.js 16 (App Router) and React 19, in TypeScript
- CSS Modules for each component, with Tailwind CSS 4 underneath
- Lenis for smooth scroll
- Fonts (Anek Latin, with Sometype Mono for code) loaded through `next/font`
- WebGL and 2D canvas for the engraving, with no graphics library

## Running it locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Other scripts: `npm run build` and `npm run start` for a production build, `npm run lint` to run ESLint, and `npm run previews` to retake the link preview images from the running site (needs Chrome).

## Layout

The site is designed like a security print: banknotes, stamp paper, passports. The pages are engraved in ruled lines, and each project has a small working piece of itself that visitors can try.

Everything lives under `src/`:

- `app/`: the home page, the case studies at `work/[slug]`, the 404 page, and `globals.css`, which holds every colour and type size.
- `components/sections/`: Hero, Work, Experience, About and Contact.
- `components/engraving/`: the WebGL engraver that draws the names, the portrait in ruled lines, the rosettes, the microprint rules (tiny lines of Conduit's source), and the code that shows in the hero in dark mode.
- `components/notes/`: the working miniatures. Conduit's failover, FinSight's figure check, a Waypoint day plan, and three for Legally AI: the citation check, a search drawn thread by thread, and how the voice service reads what it hears.
- `components/shell/`: the top bar, the dark mode switch (it works like a UV lamp on a banknote), and the scroll progress thread.
- `data/`: all the content. `legallySearch.ts` holds four real runs of Legally AI's search, made with that project's own code and index.

To change the portrait, replace `public/me.png` with a cut-out photo, measure its landmarks in `scripts/portrait.py`, and run that script. It makes the `portrait-*.webp` files the site uses.

Animation stops when it's off screen, and everything has a still version for people who prefer reduced motion. Without JavaScript or WebGL the engraved names fall back to solid type.

## Deploying

It's set up for Vercel — pushing to the connected repo deploys it. To self-host, `npm run build` then `npm run start`.

## Contact

- Email — manas.dubey007@gmail.com
- GitHub — https://github.com/Manasd007
- LinkedIn — https://www.linkedin.com/in/manasdubey0007/
