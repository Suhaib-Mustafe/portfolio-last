# Suhaib.tech · Correction 01.1

The existing studio now shows a hillside city through the window. The lid closes over the keys and the screen activates on the original timeline. Scope ends at Correction 01.1. No backend, deployment or Git history changes.

[Development](http://127.0.0.1:5186/) · [Production preview](http://127.0.0.1:4186/) · [Asset sources](ASSET_ATTRIBUTION.md) · [Raw measurements](measurements.json) · [Browser check](browser.log)

## Before and after

| Earlier project capture | Current Chrome capture |
|---|---|
| ![Earlier desktop](screenshots/correction-01/desktop/desktop.png) | ![Updated desktop](screenshots/correction-01/desktop/01-1-desktop.png) |
| ![Earlier portrait](screenshots/correction-01/mobile/mobile-390.png) | ![Updated portrait](screenshots/correction-01/mobile/01-1-mobile-390.png) |

These are separate runs. The earlier capture caught the heading mid-animation.

## Evidence

| # | Requirement | Status | Change or check | Evidence | Limitation |
|---|---|---|---|---|---|
| 1 | Walnut PBR material | VERIFIED | Mapped grain, normal and packed AO/roughness on normalized UVs | [desk](screenshots/correction-01/details/01-1-desk.png) | Dark Wood tinted as walnut |
| 2 | Metallic laptop material | VERIFIED | Brushed aluminum and reflection cards | [closed](screenshots/correction-01/details/01-1-closed.png) [open](screenshots/correction-01/details/01-1-open.png) | Simple circular badge |
| 3 | Monitor realism | VERIFIED | Continuous bowed display and recessed post | [monitor](screenshots/correction-01/details/01-1-monitor.png) | Flat rear housing |
| 4 | Mechanical keyboard | VERIFIED | Instanced keycaps and corrected spacing | [keyboard](screenshots/correction-01/details/01-1-keyboard.png) | No legends |
| 5 | Mouse and desk mat | VERIFIED | Separated footprints, weave and wheel | [desk](screenshots/correction-01/details/01-1-desk.png) [phone](screenshots/correction-01/details/01-1-phone.png) | Subtle relief |
| 6 | Ceramic coffee mug | VERIFIED | Reoriented coffee surface and handle, glazed sides | [lamp](screenshots/correction-01/details/01-1-lamp.png) | No lettering |
| 7 | Brass desk lamp | VERIFIED | Aligned rods, base, bulb and warm source | [lamp](screenshots/correction-01/details/01-1-lamp.png) [off](screenshots/correction-01/details/01-1-off.png) | Fixed joints |
| 8 | Indoor plant | VERIFIED | Connected stems and flattened leaves beside books and framed print | [plant](screenshots/correction-01/details/01-1-plant.png) | Stylized foliage |
| 9 | Window transparency | VERIFIED | Wider glass, no depth writes, corrected floor orientation | [studio](screenshots/correction-01/details/01-1-studio.png) [sky](screenshots/correction-01/details/01-1-sky.png) | Approximate reflections |
| 10 | Hargeisa skyline | VERIFIED | Layered ridges, instanced buildings, warm windows, road lights and minaret | [desktop](screenshots/correction-01/desktop/01-1-desktop.png) [sky](screenshots/correction-01/details/01-1-sky.png) | Artistic interpretation |
| 11 | Lighting | VERIFIED | ACES, soft reflected highlights, reduced teal and lamp falloff | [desktop](screenshots/correction-01/desktop/01-1-desktop.png) [desktop-off](screenshots/correction-01/desktop/01-1-desktop-off.png) | Fixed environment |
| 12 | Contact shadows | VERIFIED | Desktop directional shadows plus a shared footprint layer | [lamp](screenshots/correction-01/details/01-1-lamp.png) [desk](screenshots/correction-01/details/01-1-desk.png) | Static footprints on mobile |
| 13 | Object positioning | VERIFIED | Repositioned accessories, stand, chair and feet. Checked world bounds | [studio](screenshots/correction-01/details/01-1-studio.png) [phone](screenshots/correction-01/details/01-1-phone.png) [plant](screenshots/correction-01/details/01-1-plant.png) | Conservative group bounds |
| 14 | Existing laptop hinge | VERIFIED | Fixed rear pivot, positive closed angle, dark screen until activation | [closed](screenshots/correction-01/details/01-1-closed.png) [partial](screenshots/correction-01/details/01-1-partial.png) [open](screenshots/correction-01/details/01-1-open.png) | Original progress timing |
| 15 | Existing camera timeline | VERIFIED | Kept scroll keyframes, tested reverse, clicks and Escape | [desktop](screenshots/correction-01/desktop/01-1-desktop.png) [open](screenshots/correction-01/details/01-1-open.png) | Sampled transitions |
| 16 | Desktop verification | VERIFIED | Chrome at 1440 × 900 and 1920 × 1080 | [desktop](screenshots/correction-01/desktop/01-1-desktop.png) [wide](screenshots/correction-01/desktop/01-1-wide.png) | Windows only |
| 17 | Mobile verification | VERIFIED | Portrait target, landscape typography, menu, swipe and lamp tap | [mobile-320](screenshots/correction-01/mobile/01-1-mobile-320.png) [mobile-390](screenshots/correction-01/mobile/01-1-mobile-390.png) [mobile-768](screenshots/correction-01/mobile/01-1-mobile-768.png) [mobile-844](screenshots/correction-01/mobile/01-1-mobile-844.png) [menu](screenshots/correction-01/mobile/01-1-menu.png) | Emulated touch at DPR 1 |
| 18 | Multiple camera angles | VERIFIED | Captured normal and temporary inspection views | [studio](screenshots/correction-01/details/01-1-studio.png) [keyboard](screenshots/correction-01/details/01-1-keyboard.png) [sky](screenshots/correction-01/details/01-1-sky.png) [phone](screenshots/correction-01/details/01-1-phone.png) | Close-ups omit HTML |
| 19 | React immutability warning | VERIFIED | Reproduced original diagnostic and linted current camera | [Checks below](#checks) | Historical fix retained |
| 20 | THREE.Clock warning | VERIFIED | Checked installed Fiber source and browser log | [Checks below](#checks) | Version dependent |
| 21 | Build | VERIFIED | Vite production build and localhost preview | [Checks below](#checks) | Large lazy chunk |
| 22 | Lint | VERIFIED | npm run lint exited cleanly | [Checks below](#checks) | Oxlint configuration unchanged |
| 23 | Tests | VERIFIED | npm run test passed all three cases | [Checks below](#checks) | One hinge test and two contact tests |
| 24 | Performance measurements | VERIFIED | Measured frame cadence, heap and renderer counters | [Checks below](#checks) | Short runs |
| 25 | Screenshot evidence | VERIFIED | Reviewed real PNG captures and preserved existing baselines | [desktop](screenshots/correction-01/desktop/01-1-desktop.png) [mobile-390](screenshots/correction-01/mobile/01-1-mobile-390.png) | Baseline animation phase differs |

## Checks

- npm run lint passed without suppressions. Oxlint reproduced react(immutability) at line 70 of the repository HEAD camera on direct assignment to camera.position.x. The working tree already used Vector3.lerp. The camera now uses a Fiber selector, refs, frame delta and effect cleanup. No per-frame React state updates.
- Fiber 9.8.2 creates new THREE.Clock() in its events module. The existing Three 0.182.0 and Drei 10.7.9 installation emitted no Clock deprecation. No package changes in this pass. The dependency still constructs Clock, so retest before upgrading.
- npm run test passed 3/3 including src/utils/hinge.test.js. The hinge pivots at local (0, 0.20, −0.82), rotating from π/2 toward −0.12. Reverse scrolling returned to 1.57080 radians and camera 3.601, 5.249, 12.597. Fast input can skip intermediate lid poses. Advanced easing remains outside this pass.
- npm run build passed. Vite flagged the lazy studio chunk above 500 kB.

```text
dist/assets/index-HIqWKdub.css                             56.62 kB │ gzip:  20.15 kB
dist/assets/index-BzpCM9t1.js                             383.10 kB │ gzip: 130.28 kB
dist/assets/StudioCanvas-CnmK8XAX.js                      995.09 kB │ gzip: 275.68 kB
✓ built in 23.10s
```

All internal hash destinations resolved. Clicking the monitor and laptop with Escape between them produced PROJECTS → STUDIO_HOME → SKILLS → STUDIO_HOME. The phone navigated to #contact. The mobile lamp tap changed its label to “Lamp on” and a touch swipe moved the page 1305 px. The navigation menu opened and closed. The existing CV is unavailable. No external mail or submission was attempted.

Desktop and mobile runs reported no HTTP failures, page exceptions or React warnings. Intel ANGLE logged shader compiler precision warning X4122. It remains visible. The uninstrumented browser run used the production and development servers. See [fallback](screenshots/correction-01/desktop/01-1-fallback.png) and [restored](screenshots/correction-01/desktop/01-1-restored.png) for Disable 3D and Enable 3D. A scoped listener prevents a retired canvas from disabling the next renderer.

### Viewports

- [mobile-390](screenshots/correction-01/mobile/01-1-mobile-390.png) · canvas 390 × 844 · overflow 0 px · scroll 0 px
- [mobile-320](screenshots/correction-01/mobile/01-1-mobile-320.png) · canvas 320 × 568 · overflow 0 px · scroll 0 px
- [mobile-360](screenshots/correction-01/mobile/01-1-mobile-360.png) · canvas 360 × 800 · overflow 0 px · scroll 0 px
- [mobile-375](screenshots/correction-01/mobile/01-1-mobile-375.png) · canvas 375 × 812 · overflow 0 px · scroll 0 px
- [mobile-430](screenshots/correction-01/mobile/01-1-mobile-430.png) · canvas 430 × 932 · overflow 0 px · scroll 0 px
- [mobile-768](screenshots/correction-01/mobile/01-1-mobile-768.png) · canvas 768 × 1024 · overflow 0 px · scroll 0 px
- [mobile-844](screenshots/correction-01/mobile/01-1-mobile-844.png) · canvas 844 × 390 · overflow 0 px · scroll 0 px

Portrait deliberately crops the right side of the monitor to keep the laptop prominent. The near buildings and road lights share one depth-tested point buffer. The window uses alpha blending, with fog spanning 18–46 world units. The close-ups use a browser-only renderer hook with fixed poses and hidden HTML. No presets or debug controls ship.

### Performance

Windows model 20LJS3YJ07, i7-8650U, 17,006,395,392 bytes physical RAM reported by Windows. Chrome identified ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00005917) Direct3D11 vs_5_0 ps_5_0, D3D11). Playwright measured requestAnimationFrame cadence over approximately 1.8 s per case. Renderer counters are last-frame samples. Desktop uses 1440 × 900, lamp interaction uses a 1280 × 800 close-up after switching off, and mobile uses 390 × 844 after viewport changes. Other local workloads can affect these results.

| Sample | FPS | Calls | Triangles | Geometries | Textures | JS heap MiB |
|---|---:|---:|---:|---:|---:|---:|
| idle | 34.6 | 104 | 43842 | 115 | 21 | 20.4 → 18.8 |
| opening | 38.1 | 78 | 37152 | 115 | 21 | 22.4 → 21.5 |
| moving | 30.2 | 95 | 41766 | 115 | 21 | 21.5 → 17.6 |
| rapid | 27.2 | 99 | 42426 | 115 | 21 | 17.7 → 22.1 |
| interaction | 60.3 | 53 | 31206 | 116 | 21 | 17.7 → 22.5 |
| mobile | 60.0 | 70 | 36320 | 117 | 19 | 18.0 → 16.4 |

Desktop and mobile navigation load events and first populated scene render submissions were 244 / 1777 ms and 198 / 1462 ms, respectively. Local timings include browser instrumentation and exclude completion of the hero animation. The performance run preceded the final context listener cleanup. Heap fluctuated during scrolling. This short check cannot establish long-term memory stability. The existing fallback JPEG is 704.14 kB. The largest new map is 166,112 bytes.

Group bounds from transformed geometry boxes put the lamp, monitor, laptop, keyboard mat, mouse, mug, planter and phone bottoms at y = 1.34 within rounding. The floor is at −0.03. Bounds are recorded by group origin in measurements.json. Instanced geometry is excluded from that bounds pass. The keyboard and laptop keys share instanced geometry per device. The city uses 4,009 light points. The mobile profile limits DPR to 1.15 and removes real-time shadows.

## Modified files

Under src/components/experience, this pass touched CameraRig.jsx, PersistentExperience.jsx, StudioCanvas.jsx, StudioScene.jsx, textures/finish.js and objects/{CitySkyline,CoffeeMug,Desk,DeskLamp,Keyboard,Keycaps,Laptop,Monitor,Mouse,OfficeChair,Plant,RoundedBox,Smartphone,Window}.jsx. Other changes are src/App.css, src/config/cameraPositions.js, src/utils/hinge.js, src/utils/hinge.test.js, public/textures/wood/*.webp, this report, asset attribution, browser.log, measurements.json and the 01-1-* PNG files. Existing package edits and baseline captures were retained.
