# First-load intro

The home page gets designed in front of the visitor, on a blank canvas, in about six seconds:

1. A cursor called Manu draws an artboard the size of the visitor's window, then types the headline.
2. It drags the brand gradient across the name, and the text below fills in.
3. On screens wide enough for the avatar, it draws the sheet of glass behind it. The avatar goes from line
   drawing to clay to full colour.
4. It draws a button and duplicates it, with a guide and the real gap between the two.
5. It clicks Present. The artboard zooms up until it is the page and the header comes in. The cursor's
   label turns into "You" and it flies to the visitor's own pointer.

The artboard is the real hero, scaled to 80%. Every position and size is measured on the page itself, so
the intro follows along when the headline, the buttons or the layout change.

| File | What it holds |
| --- | --- |
| `Intro.tsx` | The canvas and the tools around the hero |
| `timeline.ts` | What happens when, on a GSAP timeline, and the clean-up afterwards |
| `intro.css` | How the canvas and the tools look, in light and dark |
| `../lib/intro.ts` | Tells the page whether the intro is on |
| `../assets/hero-character-lines.webp`, `…-clay.webp` | The avatar as a line drawing and as a clay model, made from `hero-character.webp` |
| `../../index.html` | Decides before the first paint, and covers the page until the intro starts |

## When it plays

- On the home page, once per browser session (`sessionStorage` key `manuxer:intro`). Add `?intro` to the
  address to see it again.
- Never for visitors who asked their system for less motion.
- A click, any key or a scroll finishes the design in a moment and goes straight to Present. There is a
  "Skip intro" button too.
- It ends early if the window changes width, or if the computer can't draw it smoothly.
- If its script takes longer than four seconds to arrive, the page shows without it.

## Changing it

- A new avatar picture needs its own line drawing and clay model, cut out the same way and with the same
  proportions. Without `data-intro="avatar"` in the hero, the intro leaves the avatar out.
- `PACE` at the top of `timeline.ts` speeds everything up or slows it down.
- `ZOOM` is the size of the artboard. `intro.css` uses the same margins, so change them together.
- The times in the timeline are seconds from the start, before `PACE`.

To turn it off, remove the inline script that adds `intro-pending` in `index.html`. The intro's code is
only fetched when that class is there.
