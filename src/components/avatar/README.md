# The avatar

The character on the home page, made from one picture (`src/assets/hero-character.webp`).

- He looks at the pointer wherever it goes on the page: eyes first, then the head, and a little of the
  shoulders.
- Five seconds after the last movement he goes back to resting. He breathes, blinks and now and then
  glances to one side.
- On load he waves, lowers his arm and rests with both arms down, his hands below the fold. Click him and
  he waves again.

He shows on screens 1024px and wider. The still image (`avatar-rest.webp`) is there from the first paint
and stays for visitors who asked for less motion, or when the graphics can't run smoothly.

| File | What it holds |
| --- | --- |
| `behaviour.ts` | Where he looks, when he rests, the wave, the blinks. `IDLE_AFTER` is the five seconds |
| `renderer.ts` | Draws a pose with WebGL. Each layer of the picture has real depth, so his face turns |
| `start.ts` | Listens to the pointer, and pauses him when he is off screen |
| `stage.ts` | Lets the first-load intro find him |
| `data.ts` | Generated: where the layers sit in the texture, their depth and the shape of his eyes |

## Changing the picture

`tools/avatar/build.sh` makes `data.ts` and the images in `src/assets/hero` from the original picture. The
outlines in `tools/avatar/layers.py` and `eyes.py` were traced by hand and `landmarks.json` was measured on
his face, so they only fit this picture. A new one needs new outlines.
