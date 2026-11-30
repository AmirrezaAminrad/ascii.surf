# ascii.surf

[![CI](https://github.com/AmirrezaAminrad/ascii.surf/actions/workflows/ci.yml/badge.svg)](https://github.com/AmirrezaAminrad/ascii.surf/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-39ff6a.svg)](LICENSE)
[![Live demo](https://img.shields.io/badge/demo-live-39ff6a.svg)](https://amirrezaaminrad.github.io/ascii.surf/)

**▶ [Live demo — amirrezaaminrad.github.io/ascii.surf](https://amirrezaaminrad.github.io/ascii.surf/)**

<p align="center">
  <img src="docs/media/torus-phosphor.gif" alt="A rotating torus rendered as green ASCII characters" width="520">
</p>

A real-time ASCII art renderer in the browser and in your terminal, inspired
by Andy Sloane's [donut.c](https://www.a1k0n.net/2011/07/20/donut-math.html).
Every frame is sampled into a character-cell z-buffer, so you can drag to
rotate, scrub time, tune light and lens, and watch the characters re-flow at
60 fps. 78 built-in shapes across surfaces, knots, polytopes, fractals,
attractors, simulations, and shaders, each with live parameters you can edit
as code. Style it with themes and character sets, then take the frame with
you: PNG, GIF, SVG, WebM, plain text, an embeddable HTML player, or a
shareable URL.

## The app

<p align="center">
  <img src="docs/media/web-main.png" alt="The ascii.surf web app: a green phosphor torus with the shape picker panel on the right" width="960">
</p>

Open `Ctrl+K` and fuzzy-jump to any of the 130-odd commands — shapes, themes,
charsets, exports, and actions:

<p align="center">
  <table>
    <tr>
      <td align="center"><img src="docs/media/web-palette.png" alt="The command palette" width="420"><br><sub><b>Command palette</b></sub></td>
      <td align="center"><img src="docs/media/web-help.png" alt="The keyboard shortcut help overlay" width="420"><br><sub><b>Help overlay</b></sub></td>
    </tr>
  </table>
</p>

The scene boots in with a falling-rain intro:

<p align="center">
  <img src="docs/media/boot.gif" alt="The boot intro: ASCII rain falling into the first frame" width="420">
</p>

## Shape gallery

<p align="center">
  <table>
    <tr>
      <td align="center"><img src="docs/media/klein-ice.gif" width="260"><br><sub><b>Klein Bottle · Ice</b></sub></td>
      <td align="center"><img src="docs/media/rainbow-torusknot.gif" width="260"><br><sub><b>Torus Knot · Rainbow</b></sub></td>
      <td align="center"><img src="docs/media/trefoil-amber.gif" width="260"><br><sub><b>Trefoil Knot · Amber</b></sub></td>
    </tr>
    <tr>
      <td align="center"><img src="docs/media/dini-vapor.gif" width="260"><br><sub><b>Dini's Surface · Vapor</b></sub></td>
      <td align="center"><img src="docs/media/gyroid-acid.gif" width="260"><br><sub><b>Gyroid · Acid</b></sub></td>
      <td align="center"><img src="docs/media/heart-sakura.gif" width="260"><br><sub><b>Heart · Sakura</b></sub></td>
    </tr>
    <tr>
      <td align="center"><img src="docs/media/mobius-plasma.gif" width="260"><br><sub><b>Möbius · Plasma</b></sub></td>
      <td align="center"><img src="docs/media/menger-mono.gif" width="260"><br><sub><b>Menger Sponge · Mono</b></sub></td>
      <td align="center"><img src="docs/media/sierpinski-gameboy.gif" width="260"><br><sub><b>Sierpiński Tetrahedron · Gameboy</b></sub></td>
    </tr>
    <tr>
      <td align="center"><img src="docs/media/tesseract-ultraviolet.gif" width="260"><br><sub><b>Tesseract · Ultraviolet</b></sub></td>
      <td align="center"><img src="docs/media/lorenz-ember.gif" width="260"><br><sub><b>Lorenz Attractor · Ember</b></sub></td>
      <td align="center"><img src="docs/media/supershape-paper.gif" width="260"><br><sub><b>Supershape · Paper</b></sub></td>
    </tr>
  </table>
</p>

## Themes

12 phosphor-inspired themes, plus a built-in editor for your own, 7 character
sets, and four color modes (theme ramp, rainbow, plasma, and an imported
picture's own colors) — with smooth crossfades between all of them:

<p align="center">
  <img src="docs/media/themes-grid.png" alt="A grid of all twelve themes rendering the same torus" width="960">
</p>

## Highlights

- **78 shapes, 6 categories** — Surfaces, Knots, Polytopes, Fractals,
  Simulations, and Shaders: torus, Klein bottle, trefoil and Lissajous knots,
  the Platonic solids and a tesseract, Menger sponge, Julia sets, Barnsley
  fern, Clifford and De Jong attractors, the Hopf fibration, Lorenz, boids,
  reaction–diffusion, and more. The shader presets add a jellyfish, a
  fly-through ASCII city, feedback fire, a banded planet lit by the pointer,
  sonar pings, a tide, fanned glyph streams, terminal rain and a glyph pour, plus
  four headline text effects (Glyph Lottery, Cipher Reveal, Gravity Letters,
  Typographic Wall). Sim code can now write explicit glyphs per cell and lay
  text out in big block letters with `env.textMask(text, cols, rows, aspect)`.
- **Interactive pointer effects** — a liquid ripple sheet you can drop and
  stir, a FLIP-style ASCII fluid tank, a fading cursor trail, flowing noise
  waves, and a field of glassy glyph tiles; they all follow the pointer in
  the viewport and flow through themes, charsets, and exports like any
  other shape.
- **ASCII shaders** — the planar kind is a full screen-space shader: write
  `lum = f(u, v, t)` per character cell with mouse coordinates, zoom, and
  `prev(u, v)` frame feedback (trails, ink, feedback zooms). The presets range
  from a log-polar tunnel to a per-cell raymarched torus:

  <p align="center"><img src="docs/media/plasma-tunnel.gif" alt="A log-polar plasma tunnel shader" width="420"></p>

- **Live code editing** — every shape kind is defined by a small function
  (`z = f(x, y, t)`, `F(x, y, z) = level`, `(u, v, t) → luminance`, a particle
  sim, …). Tweak the source in the side panel and the render updates instantly.
- **Camera & light** — orbit, zoom, orthographic/perspective toggle, movable
  light, depth fog, phosphor persistence trails.
- **Command palette** — `Ctrl+K` fuzzy-searches every shape, theme, charset,
  and action.
- **Mesh import** — drop in an `.stl` or `.obj` file and see it as ASCII.
- **Image, video and webcam** — drop any picture (PNG, JPEG, WebP, SVG, …) or
  video (MP4, WebM, …) on the viewport, press `I` to pick one, or `W` for the
  live webcam: every cell samples its brightness, with contrast, brightness,
  gamma and invert controls. Transparent pixels stay empty, videos loop and
  follow pause. The **source** color mode paints each glyph in the picture's
  own color (canvas, PNG/GIF/WebM, SVG, ANSI and HTML exports alike).

  <p align="center"><img src="docs/media/image-sunset.png" alt="A sunset picture imported as ASCII: on the left in the picture's own colors, on the right in the Amber theme ramp" width="760"></p>

- **Audio-reactive** — press `U` for the microphone or drop an audio file:
  the bass kicks the zoom (tunable pulse), shader code reads `audio.level`,
  `.bass`, `.mid`, `.high` and 16 `.bands`, and sims read `env.audio`. The
  Spectrum shader is a ready-made equalizer.

  <p align="center"><img src="docs/media/spectrum-audio.gif" alt="The Spectrum shader: sixteen equalizer bars pumping to a beat" width="420"><br><sub>Spectrum, driven here by a synthetic 120 bpm signal</sub></p>

- **Text Banner** — your own words in big block letters, rippling like a flag.
  Every text preset (Banner, Glyph Lottery, Cipher Reveal, Gravity Letters)
  gets a plain text box above its code.

  <p align="center">
    <table>
      <tr>
        <td align="center"><img src="docs/media/text-banner.gif" alt="ASCII SURF in big block letters rippling like a flag" width="380"><br><sub><b>Text Banner · Vapor</b></sub></td>
        <td align="center"><img src="docs/media/glyph-lottery.gif" alt="Headline letters spinning like slot reels and locking in" width="380"><br><sub><b>Glyph Lottery · Amber</b></sub></td>
      </tr>
    </table>
  </p>

- **Scene morph** — save two or more scenes and press ▶ morph: the view loops
  through them, resting on each, then tweening camera, light, theme colors and
  parameters into the next (a different shape swaps mid-tween under the
  dissolve). Pick scenes with ◆; record the loop with `V` or `E`.

  <p align="center"><img src="docs/media/scene-morph.gif" alt="A torus knot morphing between three saved scenes: Ice, Ember and Ultraviolet themes with different zoom and light" width="420"></p>

- **Edge glyphs and dither** — two screen-space passes that work on every
  shape: edge glyphs trace luminance edges with `| / - \` (the "games into
  text" trick), and ordered Bayer dither breaks gradients into 8 down to 2
  glyph bands for the crosshatched dither look.

  <p align="center"><img src="docs/media/edges-dither.png" alt="The Klein bottle three ways: plain, with edge glyphs outlining it, and with Bayer dither" width="900"></p>

- **Everything exports** — PNG (optionally transparent), SVG, plain text,
  animated GIF, WebM screen recording, plus one-click clipboard copies of the
  raw frame or ANSI-escaped text. **embed** saves a self-contained animated
  `.html` player (gzipped frames, no engine, no network) to drop on any site
  or into an `<iframe>`.
- **Shareable state** — the whole scene (shape, parameters, camera, theme)
  round-trips through a base64url URL. Undo/redo is built in.

## Terminal CLI

The same engine in your terminal — a live full-screen renderer plus a
pipe-friendly frame exporter.

<p align="center">
  <img src="docs/media/cli-live.png" alt="The CLI rendering a torus with green truecolor escapes in a terminal window" width="720">
</p>

```bash
npm run cli                              # live: orbit with keys, mouse, wheel
npm run cli -- --shape lorenz            # pick any of the 78 shapes
npm run cli -- --once --no-color         # one plain-text frame → pipes & files
npm run cli -- --shape 1 --once --format svg --out torus.svg
npm run cli -- --list shapes             # index / id / name of every shape
```

See [cli/README.md](cli/README.md) for the full flag reference, keybindings,
and `--state` interop with the web app's share links.

## Getting started

```sh
npm install
npm run dev       # dev server
npm run build     # single self-contained HTML file in dist/
npm test          # vitest suite
npm run typecheck # tsc --noEmit (app + cli)
```

Requires Node 20+. CI runs typecheck, tests, and the production build on every
push and pull request; every push to `main` also redeploys the
[live demo](https://amirrezaaminrad.github.io/ascii.surf/) to GitHub Pages
(`.github/workflows/pages.yml`).

## Keyboard shortcuts

| Key                 | Action                                      |
| ------------------- | ------------------------------------------- |
| `Ctrl+K`            | command palette                             |
| `Ctrl+Z` / `Ctrl+Y` | undo / redo                                 |
| `1`–`9`             | load shape by number                        |
| `space`             | pause / resume animation                    |
| arrows              | rotate view                                 |
| `+` / `-`           | zoom                                        |
| `r`                 | reset view                                  |
| `o`                 | toggle ortho / perspective                  |
| `x`                 | randomize everything (shape, params, theme) |
| `d`                 | demo mode                                   |
| `f`                 | fullscreen                                  |
| `h`                 | toggle side panel                           |
| `g`                 | debug overlay                               |
| `c`                 | copy frame as text (`Shift+C` — as PNG)     |
| `a`                 | copy frame as ANSI                          |
| `p` / `s` / `t`     | export PNG / SVG / TXT                      |
| `e` / `v`           | export GIF / record WebM                    |
| `m`                 | import mesh (STL/OBJ)                       |
| `i`                 | import an image or video as ASCII           |
| `w`                 | live webcam on / off                        |
| `u`                 | audio-reactive mic on / off                 |
| `l`                 | copy share link                             |
| `?`                 | help overlay                                |
| `Esc`               | dismiss overlay                             |

## Documentation

- [docs/rendering-pipeline.md](docs/rendering-pipeline.md) — the full
  pipeline, end to end, as four annotated Mermaid flowcharts: the shared
  engine, the web frame loop, the geometry dispatch, and the outputs.
- [docs/rendering-pipeline.svg](docs/rendering-pipeline.svg) — the same story
  as a one-page graphic (embedded below).
- [cli/README.md](cli/README.md) — CLI flags, keybindings, and snapshot mode.

## How it works

The renderer walks the shape's sample function, projects each point through
the current camera, and keeps the nearest hit per screen cell in a z-buffer.
Depth and surface normal then drive character selection and shading through
the active theme ramp, so the ASCII grid behaves exactly like a pixel frame
buffer — which is what makes rotation, fog, and persistence come out right.
One shared engine (`src/engine/renderer.ts`) feeds two frontends: the browser
canvas and the terminal's ANSI output.

<p align="center">
  <img src="docs/rendering-pipeline.svg" alt="Diagram of the rendering pipeline: inputs feed the rAF loop, the engine builds a character-cell z-buffer, and outputs go to canvas, exports, and the CLI" width="720">
</p>

## Project structure

```
src/
  main.tsx              entry point
  App.tsx               UI shell: state atoms, shape/code editing, exports
  types.ts              shared app types (ViewSettings, Stats, ViewApi)
  state.ts              state codec + localStorage persistence (pure)
  themes.ts             built-in themes + custom-theme persistence
  utils.ts              clipboard / download helpers
  app/                  App state hooks
    useHistory.ts       undo/redo journal
    useDemoMode.ts      shape cycling
    useRecorder.ts      WebM recording + GIF export
    useEmbed.ts         embed export: frames → self-contained .html player
    useScenes.ts        named state snapshots
    useMorph.ts         scene morph: loop + tween between saved scenes
    useCustomThemes.ts  user-built theme CRUD
    usePanelResize.ts   side-panel drag resize
    useShortcuts.ts     global keyboard map
    imageSource.ts      image / video / webcam decode → cell-grid sampler
    audio.ts            mic / audio-file analyser → engine liveAudio
  components/
    AsciiView.tsx       canvas viewport: render loop, zoom, crossfades
    Controls.tsx        panel primitives (Section, Slider, Switch, …)
    HelpOverlay.tsx     keyboard-shortcut overlay
    SidebarSections.tsx settings/scenes/theme panel sections
    CommandPalette.tsx  Ctrl+K fuzzy launcher
    StatusBar.tsx       fps/cell/time readouts
    BootRain.tsx        intro animation
    statsStore.ts       external fps store (renders outside React)
  engine/
    renderer.ts         point sampling → character-cell z-buffer → frames
    types.ts            shape/model types and code-gen helpers
    math.ts             RK4, tube sweep, noise, PRNG
    mesh.ts             STL/OBJ import
    image.ts            image-source shape + per-cell source colors (DOM-free)
    textmask.ts         5×7 block-letter layout for text effects
    presets.ts          the 13 editable code presets, 19 shader presets + charsets
    registry.ts         the full shape list and lookup
    exports.ts          frame → text/ANSI/HTML/SVG builders and palettes
    player.ts           embeddable HTML player: frame packing + page template
    shapes/             native shapes by category
  view.ts               shared view math: zoom clamp, home orbit, idle-skip signature, morph lerp
cli/                    terminal sibling of the web app (see cli/README.md)
docs/                   rendering-pipeline.md + .svg, media/ (screenshots & gifs)
tools/capture/          screenshot and gif capture scripts for docs/media
```

## License

[MIT](LICENSE).
