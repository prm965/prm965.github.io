# prm965.github.io

Personal portfolio of Itsaree Pokajaroenwajana, live at https://prm965.github.io

Plain HTML, CSS and JavaScript: no build step and nothing to install.

## Files

| File | What it is |
|------|------------|
| `data.js` | **All the website text.** Edit this file to change content. |
| `index.html` | Page structure, SEO and share-preview tags |
| `style.css` | Colors, fonts, layout, light/dark mode |
| `script.js` | Puts the content on the page, filters, case-study pages, the rotating word |
| `diorama.js` | The 3D scenes: the hero diorama and the 3D project covers (Three.js) |
| `assets/profile.jpg` | Your photo (portrait, about 4:5, e.g. 960×1200 px) |
| `assets/cv.pdf` | CV for the Download button (**remove your phone number first**) |
| `assets/og-image.png` | Preview image shown when the link is shared |
| `assets/favicon.svg` | Browser tab icon |

## Editing content

1. Open `data.js` on GitHub and click the pencil icon (Edit).
2. Change the text between the quotes `" "`.
3. To add a project or competition, copy an existing `{ ... },` block, paste it below, and edit it.
4. Click **Commit changes**. The site updates in about 1 minute.

Adding a project:
1. In `data.js`, find `work: [` and copy a whole `{ slug: ... },` block.
2. Give it a new `slug` (lowercase, dashes, no spaces). Its page will be at `prm965.github.io/#work/your-slug`.
3. Pick a `category` from the `categories` list, and a `cover` type (options are listed above `work`). The type picks which 3D scene is rendered as the cover.
4. Have a real image? Upload it to `assets/projects/` and set `image: "assets/projects/your-image.jpg"`. It replaces the drawing.
5. `featured: true` puts a project in the big cards at the top (keep it to 3).

Tips:
- The rotating headline words are in `hero.words`.
- Add LinkedIn by pasting the URL into `linkedin: ""`.
- To use a different photo, upload a new `assets/profile.jpg` with the same name.

## Colors

Defined at the top of `style.css`: cream `#F4F0E6`, powder blue `#D3DCE6`, dusty pink `#DFC4D2`, charcoal `#666664`.

## 3D hero and project covers

The hero and every project cover are small 3D dioramas built in `diorama.js` with Three.js
(loaded from cdn.jsdelivr.net, so nothing to install). Style: rounded blocks on a floating slab,
soft sun shadows, ambient occlusion, and the site's white / grey / black palette with one slate-blue accent.

- **Hero:** you (long hair, centre part, white university blouse) in the middle, turning your head
  toward the cursor (or a tap on phones), surrounded by the SCG extruder, the dashboard monitor,
  the checklist tablet, the KGI candlestick chart and a trophy. The scene builds itself when the page
  opens, then keeps moving (pellets, blinking lights, ticking checklist, candles, spinning trophy).
- **Covers:** each project's `cover.type` picks a scene (`line`, `dashboard`, `tablet`, `candles`,
  `schema`, `gauge`, `map`, `web`, `device`, `chat`, `chain`, `people`). They are rendered once as still
  images in the browser, sized to each card, and re-rendered in dark mode. The old line drawing shows
  until the 3D image is ready, and stays if the browser has no WebGL.
- A real screenshot still wins: set `image: "assets/projects/..."` and it replaces the 3D cover.
- To change a scene, edit its function in `diorama.js` (`heroScene` for the hero, `COVERS.<type>` for covers).
  Colours are in the `C` object at the top.

If WebGL or the CDN is unavailable, the hero falls back to the drawn sprite character below.

## Hero fallback character (sprite)

Only used when the 3D hero can't run. It turns to follow the cursor, looks back at the camera when idle, and blinks.
It is one image, `assets/hero/sprite.webp`: a strip of frames side by side. The code picks which frame to show.
The current strip is a drawn placeholder. To replace it with your own character:

1. **Make a character still.** In an AI image tool, upload a front-facing photo of yourself and ask for a
   3D, Pixar-style version that keeps your face and hair recognisable, on a plain white background,
   facing the camera, sitting behind a laptop. Fix mistakes with small follow-ups ("same character, same framing, ...").
2. **Animate it.** In an image-to-video tool, turn that still into a ~8 s clip with a **locked camera**:
   she looks to her left, back to the camera, then to her right, then blinks once while looking at the camera.
3. **Make the strip.** Send the clip to Claude, or run:
   `python tools/make_sprite.py clip.mp4 --start 0 --end 7 --idle-time 3.5 --blink-times 7.4,7.5`
   (times are in seconds; it needs Python, ffmpeg, numpy, opencv-python and pillow).
4. Paste the printed `character: {...}` settings into `data.js` and upload the new `sprite.webp`.

