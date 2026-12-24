<p align="center">
  <a href="https://portfolio-manasdubey.vercel.app">
    <img src="public/og/home.jpg" alt="Manas Dubey. I build AI products end to end." width="100%">
  </a>
</p>

<p align="center">
  <a href="https://portfolio-manasdubey.vercel.app"><b>Live site</b></a> &nbsp;·&nbsp;
  <a href="public/resume.pdf">Résumé</a> &nbsp;·&nbsp;
  <a href="https://www.linkedin.com/in/manasdubey0007/">LinkedIn</a> &nbsp;·&nbsp;
  <a href="mailto:manas.dubey007@gmail.com">Email</a>
</p>

# Portfolio

My personal portfolio site: one long page, plus a case study for each of four projects.

It's designed like a security print, the way banknotes, stamp paper and passports are. Names are engraved in ruled lines, dark mode works like a UV lamp, and each project has a small working piece of itself that you can try.

## Projects

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/Manasd007/legallyai"><img src="public/og/legally-ai.jpg" alt="Legally AI. A research assistant for Indian law, built on 2,000 Supreme Court judgments."></a>
      <p><b>Legally AI</b> &nbsp;·&nbsp; <a href="https://thelegally-ai.vercel.app/">Live</a> · <a href="https://github.com/Manasd007/legallyai">Code</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/Manasd007/conduit"><img src="public/og/conduit.jpg" alt="Conduit. One API for five LLM providers, with caching, cost-aware routing and automatic failover."></a>
      <p><b>Conduit</b> &nbsp;·&nbsp; <a href="https://github.com/Manasd007/conduit">Code</a></p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/Manasd007/Waypoint-ai"><img src="public/og/waypoint.jpg" alt="Waypoint. Describe a trip and get a plan for each day, laid out on a map."></a>
      <p><b>Waypoint</b> &nbsp;·&nbsp; <a href="https://waypointai.vercel.app/">Live</a> · <a href="https://github.com/Manasd007/Waypoint-ai">Code</a></p>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/Manasd007/Finsight"><img src="public/og/finsight-copilot.jpg" alt="FinSight. Ask about an Indian or US company and get an answer from its own filings."></a>
      <p><b>FinSight</b> &nbsp;·&nbsp; <a href="https://finsight-ai-dev.vercel.app/">Live</a> · <a href="https://github.com/Manasd007/Finsight">Code</a></p>
    </td>
  </tr>
</table>

## Built with

| Part | Uses |
| --- | --- |
| **Framework** | Next.js 16 (App Router), React 19, TypeScript |
| **Styling** | CSS Modules and Tailwind CSS 4 |
| **Graphics** | WebGL and 2D canvas, with no graphics library |
| **Scrolling** | Lenis |
| **Fonts** | Anek Latin, and Sometype Mono for code |
| **Hosting** | Vercel, with Vercel Analytics |

## Running it locally

You need Node 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Makes a production build |
| `npm run start` | Serves the production build |
| `npm run lint` | Runs ESLint |
| `npm run previews` | Retakes the link preview images in `public/og` |

`npm run previews` takes its pictures from the running site, so start the site first. It needs Chrome and Node 22 or newer. If it can't find Chrome, set `CHROME` to its path.

## How it's organised

Everything lives under `src/`.

| Folder | What's in it |
| --- | --- |
| `app/` | The home page, the case studies, the 404 page, and `globals.css` with the colours and shared type sizes |
| `components/sections/` | Hero, Work, Experience, About and Contact |
| `components/engraving/` | Everything drawn in lines: the names, the portrait, the rosette and the microprint, plus the code behind the hero in dark mode |
| `components/notes/` | The working pieces of each project |
| `components/shell/` | The top bar, the dark mode switch and the scroll progress line |
| `data/` | The projects, experience, site details and section names |
| `lib/` | Shared helpers for canvas drawing, section links, dark mode and link previews |

### The working pieces

| Project | What you can try |
| --- | --- |
| Legally AI | Remove a judgment and see how the answer is marked, follow a search from question to results, and see how the voice service reads what it hears |
| Conduit | Take a provider down and watch requests move to another one |
| Waypoint | Step through a day in Osaka on a map |
| FinSight | Change a figure and its unit, and see if it still matches the filing |

The search uses four real runs of Legally AI's own code and index, saved in `data/legallySearch.ts`. The microprint and the hero code are real source from Conduit.

### Section addresses

`/work`, `/experience`, `/about` and `/contact` all load the home page and scroll to that section. The names are in `data/sections.ts`, and `next.config.ts` makes the routes from that list. Old links like `/#work` still work.

### Fallbacks

Drawings stop when they're off screen, and stay still for people who prefer reduced motion. Without JavaScript or WebGL, the engraved names show as solid type.

## Changing the portrait

1. Replace `public/me.png` with a cut-out photo.
2. Measure the face and update the landmarks at the top of `scripts/portrait.py`.
3. Run the script from the project root:

   ```bash
   pip install numpy scipy pillow opencv-python
   python scripts/portrait.py
   ```

4. Copy the two nose numbers it prints into `NOSE` in `src/components/engraving/ruling.ts`.

The script makes the three `portrait-*.webp` files in `public/` that the site uses.

## Deploying

The site is set up for Vercel, so pushing to the connected repo deploys it. To host it yourself, run `npm run build` and then `npm run start`.
