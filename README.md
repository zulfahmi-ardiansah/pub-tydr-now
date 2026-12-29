# 2026 TYDR: This Year Done Right

![Version](https://img.shields.io/badge/version-1.0.0-0a0a0a?style=flat-square) ![TypeScript](https://img.shields.io/badge/language-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) ![React](https://img.shields.io/badge/react-19-149ECA?style=flat-square&logo=react&logoColor=white) ![Vite](https://img.shields.io/badge/vite-8-646CFF?style=flat-square&logo=vite&logoColor=white) ![Privacy](https://img.shields.io/badge/processing-100%25%20local-0a0a0a?style=flat-square)

**2026 TYDR turns your camera roll into an uncropped stop-motion or smooth infinite-zoom recap video directly in the browser.** You drop in your photos, pick any aspect ratio, and export a clean MP4 or WebM loop without cropping off the edges of your shots or uploading personal photos to a server.

Inspired by the viral 2026 recap trend created by [@visualsforanyone](https://www.instagram.com/visualsforanyone/), this fan-made spin-off by [@xxdev.id](https://www.instagram.com/xxdev.id/) was built to remove fixed-crop limitations and add deeper layout, timing, and per-photo placement controls. Everything runs client-side on HTML5 Canvas:

- **Desktop studio**, locked to the viewport with a frameless preview stage, right-hand control rail, and a full-width drag-to-reorder filmstrip.
- **Mobile app layout**, locked to `100vw × 100dvh` with a collapsible bottom sheet, icon-only dock (`Photos` and `Settings`), and touch-friendly photo actions.

See [Running Locally](#running-locally) to start developing, or [Options Reference](#options-reference) for every setting and default.

---

## Built for Uncropped Recaps

Most recap templates force every photo into a single cropped 9:16 box. 2026 TYDR lets you mix portrait, landscape, square, and panoramic photos freely:

- **Customizable Aspect Ratios:** presets for `9:16`, `4:5`, `3:4`, `1:1`, `4:3`, `3:2`, `16:9`, and `21:9`, plus any custom `Width : Height` ratio with a one-click `Swap W / H` toggle.
- **Uncropped Framing Modes:**
  - **Natural:** keeps every photo at its exact original aspect ratio with zero cropping; nested photos stay anchored strictly inside their parent photo's real bounds.
  - **Blur:** centers the full uncropped photo over a soft Gaussian-blurred backdrop of the same image.
  - **Mat:** centers the full uncropped photo inside a solid custom color or an auto-sampled dominant color extracted from each photo.
  - **Crop:** optional edge-to-edge cover mode for comparing against the traditional cropped look.
- **Motion & Analog Texture:**
  - **Stop-Motion, Smooth, or Slideshow** cadence with **Zoom Out**, **Zoom In**, or **Out & In** ping-pong direction.
  - **Per-Photo Source Points:** place each photo's landing spot individually via the 3×3 anchor pad, X/Y sliders, per-photo dropdown, or by clicking directly on the live preview canvas.
  - **Subtle Shake & Micro-Zoom:** gentle handheld step-jitter and push-in on the viewed background photo.
  - **Stepped Film Grain:** lightweight cached monochrome noise overlay that stays static during each hold and shifts position on every stop-motion step.

---

## How It Works

| # | Step | What happens |
| --- | --- | --- |
| 1 | Load | Selected or dropped images are decoded locally into memory via `URL.createObjectURL`, with dominant color extraction for Mat mode. |
| 2 | Sequence | Photos are ordered in the filmstrip (drag-and-drop on desktop, touch controls on mobile) with per-photo 90-degree rotation and optional custom landing points. |
| 3 | Compose | Each frame renders onto an HTML5 `<canvas>` scaled to exact even pixel dimensions (`720p`, `1080p`, or `1440p`) for the chosen aspect ratio. |
| 4 | Animate | The active photo shrinks recursively into its assigned resting spot inside the next full-screen photo, with stepped grain and subtle camera breathe. |
| 5 | Export | An offscreen `<canvas>` streams directly into the browser's `MediaRecorder` (MP4/WebM) or encodes a full-resolution PNG still frame and downloads locally. |

---

## Quick vs. Advanced Mode

- **Quick Mode (default):** single-screen monochrome rail with icon + label chips for Ratio, Framing, Motion, Source Point, Speed, Title, and Export.
- **Advanced Mode:** four focused, pinned tabs (**Frame**, **Motion**, **Text**, **Export**) unlocking all 9 ratio presets, margins, corner radius, frame borders, background swatches, nested layer count, shake intensity, film grain, stop-motion step count, per-photo source list, font presets (`S / M / L / XL` and `40%–220%`), resolution (`720p / 1080p / 1440p`), frame rate (`24 / 30 / 60 fps`), and loop repeats (`1x / 2x / 3x`).

---

## Requirements

### Browser

Any modern Chromium, Safari, or Firefox browser with HTML5 Canvas and `MediaRecorder` support. No account, no external API, and no uploads are required.

### Node.js (for local development)

**Node.js 20 or later** (tested on Node.js 24) and npm. Download it from [nodejs.org](https://nodejs.org).

---

## Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173/` in your browser.
3. **Build for production (GitHub Pages ready):**
   ```bash
   npm run build
   ```
   Output is written to `dist/` with relative asset paths (`base: './'`), ready to serve from any GitHub Pages subpath or custom domain.
4. **Run the linter:**
   ```bash
   npm run lint
   ```

---

## Options Reference

| Option | Location | Default | Range / Values |
| --- | --- | --- | --- |
| Aspect Ratio | Quick / Frame | `9:16` | `9:16`, `4:5`, `3:4`, `1:1`, `4:3`, `3:2`, `16:9`, `21:9`, `Custom` |
| Framing | Quick / Frame | `Natural` | `Natural`, `Blur`, `Mat`, `Crop` |
| Motion Style | Quick / Motion | `Stop-Motion` | `Stop-Motion`, `Smooth`, `Slideshow` |
| Source Point | Quick / Motion | `Random` | `Random`, `Per Photo`, `Corners`, `Center` |
| Direction | Motion | `Zoom Out` | `Zoom Out`, `Zoom In`, `Out & In` |
| Seconds per photo | Quick / Motion | `1.75s` | `0.30s` to `3.00s` |
| Nested scale | Motion | `14%` | `14%` to `55%` |
| Visible photos | Motion | `3` | `2` to `6` |
| Shake & micro-zoom | Motion | `55%` | `Off` (`0%`) to `100%` |
| Film grain | Motion | `18%` | `Off` (`0%`) to `100%` |
| Stop-motion steps | Motion | `8` | `2` to `12` |
| Resolution | Export | `1080p` | `720p`, `1080p`, `1440p` |
| Frame rate | Export | `30 fps` | `24`, `30`, `60` |
| Loop repeats | Export | `1x` | `1x`, `2x`, `3x` |

> **Keyboard shortcuts:** press `Space` to play or pause (ignored while typing in text inputs), and `Escape` or arrow keys to navigate the walkthrough wizard.

---

## Output

- **Video:** exports `.mp4` (H.264 High Profile Level 5.1) on browsers with native MP4 `MediaRecorder` support (Chrome, Edge, Safari) and falls back cleanly to `.webm` (VP9/VP8) on browsers without MP4 recording. Dimensions are always rounded to even integers for video codec compatibility.
- **Still Frame:** exports the current preview timestamp as a full-resolution `.png`.
- **Privacy:** no files are sent over the network; all decoding, rendering, and encoding happen inside your browser tab.

---

## Project Structure

```text
├── public/
│   └── favicon.svg               monochrome TYDR vector favicon
├── src/
│   ├── components/
│   │   ├── AdvancedPanel.tsx     pinned 4-tab Advanced inspector
│   │   ├── ExportPanel.tsx       resolution, FPS, loop, and download controls
│   │   ├── FramingPanel.tsx      aspect ratios, framing modes, margins, background
│   │   ├── Icons.tsx             custom minimal monochrome SVG icon set
│   │   ├── MotionTextPanel.tsx   motion style, per-photo source list, grain, shake
│   │   ├── OnboardingWizard.tsx  first-run welcome and spotlight walkthrough
│   │   ├── PhotoStrip.tsx        drag-to-reorder filmstrip (desktop + mobile touch)
│   │   ├── PreviewStage.tsx      live canvas renderer, scrubber, click-to-place
│   │   ├── QuickPanel.tsx        streamlined single-screen Quick controls
│   │   └── TextPanel.tsx         title layout, copy, font presets, color
│   ├── lib/
│   │   ├── exporter.ts           client-side MediaRecorder video and PNG exporter
│   │   ├── renderer.ts           recursive uncropped canvas engine and film grain
│   │   └── samplePhotos.ts       mixed-ratio sample generator and color extractor
│   ├── types/
│   │   └── recap.ts              state types, ratio presets, and defaults
│   ├── App.tsx                   responsive desktop/mobile studio shell
│   ├── index.css                 monochrome light/dark tokens and base styles
│   └── main.tsx                  React entry point
├── dist/                         pre-built static bundle for GitHub Pages
├── index.html                    app shell and Plus Jakarta Sans font
├── vite.config.ts                Vite + Tailwind v4 config with relative base
└── package.json                  scripts and dependencies
```

---

## Limitations

- **Browser encoder differences:** MP4 export depends on native `MediaRecorder` H.264 support; Firefox typically exports `.webm` instead of `.mp4`.
- **Real-time recording duration:** video export records in real time (a 10-second loop takes ~10 seconds to render) because `MediaRecorder` captures frames from the canvas stream as they play.
- **Heavy 1440p + Blur:** combining `1440p`, `60 fps`, and `Blur` framing is GPU-intensive on older laptops or phones; lowering to `1080p` at `30 fps` keeps exports fast.

---

## Troubleshooting

### Export downloads `.webm` instead of `.mp4`

**Cause:** Your browser's `MediaRecorder` does not expose an H.264 MP4 encoder (common on Firefox).

**Solution:** Use Chrome, Edge, or Safari for direct `.mp4` output, or convert the `.webm` file with FFmpeg or a mobile converter.

### Video export fails or produces an empty file at `1440p`

**Cause:** Some GPUs or mobile browsers do not support hardware H.264 encoding above 1080p.

**Solution:** Switch to **Advanced -> Export** and select `1080p` and `30 fps`, then export again.

### Selected file is rejected on upload

**Cause:** Only browser-decodable image formats (`JPG`, `PNG`, `WebP`, `AVIF`) are accepted. Raw camera files or `.heic` on unsupported desktop browsers cannot be decoded by `<img>`.

**Solution:** Convert `.heic` or RAW images to `.jpg` or `.png` before dropping them onto the filmstrip.

---

## Credits

- Original 2026 recap concept by [@visualsforanyone](https://www.instagram.com/visualsforanyone/) on Instagram.
- Built and customized by [@xxdev.id](https://www.instagram.com/xxdev.id/) on Instagram.
