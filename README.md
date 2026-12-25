# manuxer — portfolio

A rebuild of [manuxer.com](https://manuxer.com) (source: `manuxer/manuxer`) with the same pages, content, and
assets, redesigned around Apple-style motion and a glass material system.

**Stack:** Vite 7 · React 19 · TypeScript · Tailwind CSS 4 · Motion 12 · React Router 7 · vite-imagetools · GSAP (intro)

## Structure

| Route | Page |
| --- | --- |
| `/` | Hero, featured projects, about preview, contact |
| `/projects` | Work grid |
| `/projects/:id` | One page per project |
| `/sandbox` | Short design experiments: a brief beside a prototype that plays the flow |
| `/about` | Story, portrait, quote |
| `/resume` | Experience, education, skills, PDF download |

```
src/
  assets/            original images, untouched
  data/              project list, page titles and descriptions, one module per case study (lazy-loaded)
  components/        Navbar, ProjectCard, Lightbox, Gallery, SectionDock, Aurora, …
  components/reel/   the reel at the top of the first five projects
  intro/             the first-load intro (see its README)
  pages/             route modules
  sandbox/           the Sandbox prototypes and their player
  styles/index.css   design tokens, glass material, view-transition choreography
scripts/
  route-pages.ts     build step that writes one HTML file per page, link previews and the sitemap
```

`src/data/projects.ts` sets the order of the projects. The first four are the featured ones on the home page.
Each entry points to a case study:

- Projects 8 and 10–14 have a component each (`LeaveCaseStudy`, `AtozCaseStudy`, …), with the text beside the layout.
- Project 9 is `CaseStory` with its text in `src/data/case-studies/alice.ts`.
- Projects 1–7 share the layout in `src/pages/Project.tsx`, with their text in `src/data/case-studies/legacy.ts`.
  Projects 1 and 7 aren’t listed, but they open by address.

## Motion & material

- **First-load intro.** Once per session, the home page gets designed in front of the visitor on a blank
  canvas: headline, colour, avatar, buttons, then Present. Add `?intro` to the address to replay it.
- **Shared-element transitions.** A project card's image morphs into the case-study hero, using the
  View Transitions API through React Router's `viewTransition` links.
- **Glass.** Backdrop blur + saturation, a specular rim, and a pointer-tracked sheen (`.glass`, `.glass-rim`,
  `.specular`), lit from behind by a slow brand-coloured aurora sampled from the logo.
- **Navigation.** A floating capsule that compacts on scroll. Active and hover states are springs that
  slide between links.
- **Lightbox.** iOS Photos-style: the image grows out of its thumbnail, swipes between slides with momentum,
  drags down to dismiss, and lands back on the right thumbnail.
- **Micro-interactions.** Word-by-word headline reveals, tvOS-style card tilt and glare, count-ups, drawn
  checkmarks, a scroll-linked quote, a filling resume timeline, a reading-progress section dock,
  copy-email feedback, and a circular theme reveal from the toggle.
- **Accessibility.** Everything respects `prefers-reduced-motion`. The site includes a skip link, focus
  rings, keyboard-operable dialogs with focus return, and system light/dark mode with a manual override.

## Images

Originals stay in `src/assets`. Importing with `?responsive` makes the build emit WebP versions at 640, 1280,
1920, and 2560px (never upscaled), plus intrinsic dimensions so images don't shift the layout. A 6 MB slide
ships as roughly 100–250 KB.

## Titles, descriptions and link previews

Each page has its own title, description and picture for search results and shared links. The text comes from
`src/data/projects.ts` for projects and `src/data/pages.ts` for the other pages. The build makes a 1200 × 630
picture from each project card’s image. The other pages use `public/share/home.jpg`.

## Develop

```bash
npm install
npm run dev        # http://localhost:8080
npm run build      # typecheck + production build into dist/
npm run preview
npm run lint
```

## Deploy

`.github/workflows/deploy.yml` builds every pull request and deploys `main` to GitHub Pages at
[manuxer.com](https://manuxer.com). It resolves the base path automatically, and the build writes an HTML file for
every page plus a `404.html`, so deep links work.

**Settings → Pages** needs **Source: GitHub Actions** and the custom domain `manuxer.com`.
