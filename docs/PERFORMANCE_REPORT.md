# Performance Report

## Test conditions

- Production Vite preview at `http://127.0.0.1:4174/`.
- Chromium, cache disabled and browser cache cleared through CDP for cold-load measurements.
- Cold mobile throttling: 150 ms latency, 150,000 bytes/s download, 75,000 bytes/s upload, and 4× CPU slowdown; device emulation set to 390 × 844.
- Desktop: 1440 × 900. Mobile: 390 × 844.
- Scroll regression sampled 10 forward chapter positions and the same positions in reverse at both viewport sizes.
- These are local development-machine results, not target ThinkPad or deployed-network benchmarks.

## Previous StudioCanvas optimization (historical)

| Metric | Before this pass | After this pass |
|---|---:|---:|
| Main JS gzip | 125.20 kB | 56.31 kB |
| Lazy StudioCanvas gzip | 290.11 kB | 15.09 kB |
| StudioCanvas minified size | 1,044.01 kB | 46.44 kB |
| Initial JS gzip total, emitted resources | 415.31 kB | 389.09 kB |
| Cold JS transfer measured | Not captured before | 390,590 bytes |
| First Contentful Paint | Not captured before | 580 ms |
| Hero title usable | Not captured before | 840 ms |
| Canvas backing size usable | Not captured before | 879 ms |

This earlier comparison uses recorded Vite gzip output (`125.20 + 290.11 kB`); no pre-change cold timing or network trace was recorded, so those timing cells are intentionally not estimated. The after cold run had 389,090 encoded JS bytes plus 1,500 bytes of per-resource transfer overhead across the initial JS requests.

## Focused Three.js and Static-mode cold-load comparison

The before measurement rebuilt the existing code/configuration; the after measurement uses the final code. Both used the same cache-disabled mobile throttle and waited for a viewport-sized canvas in Low mode, or for the static fallback image to load in Static mode.

| Mode and readiness point | Before: JS transferred | After: JS transferred | Before: FCP | After: FCP | Before: studio ready | After: studio ready |
|---|---:|---:|---:|---:|---:|---:|
| Static: fallback image loaded | 390,590 B | 126,157 B | 4,256 ms | 2,208 ms | 9,120 ms | 7,117 ms |
| Low: full-size canvas mounted | 390,590 B | 389,823 B | 3,844 ms | 2,004 ms | 4,998 ms | 6,457 ms |

Static mode now downloads only the app entry and React vendor before its fallback is ready: 264,433 fewer transferred JavaScript bytes (67.7%), with FCP 2,048 ms earlier and the fallback image ready 2,003 ms earlier. When 3D is enabled, total JavaScript through canvas readiness is effectively unchanged; FCP is 1,840 ms earlier, while the full-size canvas was ready 1,459 ms later in this sample. The R3F and Three chunks now begin loading with the lazy canvas rather than as HTML entry preloads. This improves first paint and avoids the Static-mode cost, at the measured expense of later canvas readiness; no additional build-time preload machinery was added.

The static-mode page reported an expanded 901 px layout width in the cold browser run despite the 390 × 844 device override; the same behavior occurred before and after this pass. Low-mode canvas measurements remained at 390 × 844. The Static comparison is therefore matched for device/network/CPU settings and readiness criteria, but its effective layout viewport is a browser/content-overflow limitation rather than a verified 390 px layout.

All figures are local Chromium samples, not target-device or deployed-network benchmarks. JavaScript transfer totals exclude HTML, CSS, fonts, and the static JPEG; the latter is 704.14 kB in the production build.

## Production output after optimization

- HTML: 1.58 kB (0.69 kB gzip).
- CSS: 78.03 kB (16.00 kB gzip).
- App entry: 163.56 kB (56.78 kB gzip).
- React vendor: 221.88 kB (68.78 kB gzip).
- R3F dependencies are included in the lazy StudioCanvas chunk; there is no separately preloaded R3F vendor chunk.
- Three vendor: 720.65 kB (187.62 kB gzip).
- Lazy StudioCanvas: 236.26 kB (75.45 kB gzip).
- DigitalWorld: 4.94 kB (2.07 kB gzip), requested near the digital entry.
- TechnologyUniverse: 4.46 kB (1.82 kB gzip), requested on the Skills chapter.
- ProjectStage: 19.90 kB (5.47 kB gzip), requested on the Projects chapter.
- JourneyPath: 3.76 kB (1.53 kB gzip), requested on the Journey chapter.

Later digital scene modules were absent from the cold-start request list; the browser fetched them while advancing through their chapters. Requests do not pause native scrolling. Scene-specific 3D models mount when their chapter is active; accessible chapter HTML remains available during loading.

The generic Drei Environment path was replaced with a one-shot isolated cube capture for the existing Lightformer environment. This avoids shipping unused EXR/HDR file loaders and gain-map code while preserving the lightformer reflection environment. Font imports now include only the Latin subset used by the site.

The Static and 3D-disabled branches now render the existing SceneFallback without rendering the lazy StudioCanvas. Removing the manual R3F vendor grouping also prevents Vite's preload helper from making R3F and Three static entry dependencies. The app's Three 0.182 imports resolve to one production vendor chunk. `npm ls three --all` also shows a nested 0.170 under Drei's `stats-gl`; neither `stats-gl` nor that second version appears in the production bundles, so dependencies were left untouched as requested. Three is requested when the 3D canvas is enabled. A cold Static load had no canvas and made no Three/R3F requests; switching to Low loaded the canvas and Three chunk, and disabling/re-enabling 3D restored the fallback/canvas.

## Bundle warning

Vite still reports the `three-vendor` package chunk at 720.65 kB minified, over its 500 kB advisory threshold; its gzip size is 187.62 kB. It remains one honest package-level vendor chunk rather than being split further to silence the warning. The lazy StudioCanvas chunk is 236.26 kB and does not trigger the warning. No warning threshold was changed.

## QA and behavior

- Production build passed.
- `npm run lint` currently reports warnings in untracked generated `dist-release-check/assets` bundles; `npx oxlint src vite.config.js` passed for source and build configuration. The generated tree was left untouched.
- 15 tests passed.
- At desktop and mobile, chapter order was entry → about → skills → services → projects → journey → return → contact → ending, and reversing scroll returned through the same chapter states.
- The earlier full journey scroll sweep reported no excess horizontal overflow. This focused Static-mode run also exposed a 901 px document scroll width under a 390 px device emulation, both before and after this pass; that pre-existing responsive issue was not changed here.
- Studio opening and the 3D canvas rendered in the cold cache-disabled browser run. Static-mode fallback and its 3D enable/disable round trip were checked on mobile.
- Quality-level behavior, fallback and the single persistent canvas remain in place.

## Earlier renderer samples

`docs/measurements.json` records earlier browser instrumentation: 34.6 fps idle, 38.1 fps opening, 30.2 fps moving, 27.2 fps rapid scroll, 60.3 fps interaction, 104 calls / 43,842 triangles at idle and 60 fps for an emulated mobile sample. These do not represent this bundle comparison or a hardware-certified benchmark.

## Remaining work

- Three.js remains the only Vite large-chunk warning. Further reduction would require changing upstream renderer dependency behavior; arbitrary renderer chunk slicing was avoided.
- With 3D enabled, the first full-size canvas was 1,459 ms later in the measured after sample even though FCP improved. Conditional preloading keyed to generated chunk hashes could be explored if faster 3D readiness is required.
- No Lighthouse scores or target-hardware fps are claimed.
- Cold timing is a local Chromium sample and varies with GPU/shader compilation and machine load.
