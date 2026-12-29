# Midnight Studio · Correction 02

[Watch the real browser recording](screenshots/correction-02/laptop-demo.webm) · [Production preview](http://127.0.0.1:4186/) · [Development server](http://127.0.0.1:5186/)

## Follow-up verification of the current workspace

**VERIFIED for the opening checkpoints below.** During the interruption the project acquired additional digital-world and screen-entry code. I preserved those changes. The numbered captures, measurements, video and original six-test results below document the Correction 02 implementation before that change. The later screen-entry behavior is outside this report.

I separately ran lint and all 12 current tests successfully. The current production build passed in an isolated output directory with a 1,043.48 kB studio chunk and the Vite size advisory. Chrome checks of the current development server showed the closed, halfway and ready states, reversal to the top and zero horizontal overflow at both widths. These follow-up images are separate from the original full matrix.

| Current build | Closed after reversal | Halfway | Ready |
|---|---|---|---|
| Desktop | [1440 × 900](screenshots/correction-02/current-1440-0.png) | [50%](screenshots/correction-02/current-1440-50.png) | [100%](screenshots/correction-02/current-1440-100.png) |
| Touch emulation | [390 × 844](screenshots/correction-02/current-390-0.png) | [50%](screenshots/correction-02/current-390-50.png) | [100%](screenshots/correction-02/current-390-100.png) |

## Original Correction 02 evidence

| Closed | Halfway | Ready |
|---|---|---|
| ![Closed](screenshots/correction-02/01-closed-laptop.png) | ![Opening](screenshots/correction-02/04-opening-50.png) | ![Ready](screenshots/correction-02/09-camera-ready.png) |

## 1. Baseline · VERIFIED

The earlier correction had already fixed the backwards opening and moving hinge. The actual starting implementation went from π/2 to −0.12 radians, a travel of about 96.9°. It tied the hinge to 6.5–18% of the entire document. About and Skills covered the opening and the code screen. The exterior still used a circle. Chrome captures at 0%, 12% and 24% of the old document are [before-0](screenshots/correction-02/before-0.png), [before-0.12](screenshots/correction-02/before-0.12.png) and [before-0.24](screenshots/correction-02/before-0.24.png). See [original measurements](screenshots/correction-02/before.json).

## 2–4. Mechanical changes · VERIFIED

LaptopRoot contains a stationary BaseAssembly and a HingePivot. The chassis, instanced keys, trackpad, ports and barrels stay in the base. The pivot owns the DisplayAssembly, housing, bezel, webcam, display and exterior badge. The laptop rests at world y = 1.34. The fixed local axis is (0, 0.20, −0.82). Local +Y runs up the lid and +Z runs toward the user. Rotation about X goes from +1.570796 to −0.349066 radians, or 110° of travel. The screen faces down when closed. The shared SM paths face upward on the outer shell. Its highlight is a moving band in the gold material.

The plant was resized and moved rearward, and the curved monitor was narrowed for clearance at the new angle. The dialed-down secondary monitor lettering keeps attention on the laptop.

Chrome measured the lower and upper display edges relative to the root. Clearances are in scene units. Key and chassis columns use the highest surface of each. Hinge clearance uses the display edge radius minus the barrel radius. Pixel rounding in scroll positions accounts for small angle differences. [World transforms and clearance samples](screenshots/correction-02/physical.json)

| Travel ° | Lowest Y | Highest Y | Above keys | Above base | Above desk | Barrel clearance |
|---|---|---|---|---|---|---|
| 0.0000 | 0.1460 | 0.1480 | 0.0090 | 0.0510 | 0.1410 | 0.0833 |
| 15.0421 | 0.1951 | 0.6164 | 0.0581 | 0.1001 | 0.1901 | 0.0833 |
| 29.9712 | 0.2441 | 1.0532 | 0.1071 | 0.1491 | 0.2391 | 0.0833 |
| 44.9808 | 0.2905 | 1.4342 | 0.1535 | 0.1955 | 0.2855 | 0.0833 |
| 60.0336 | 0.3307 | 1.7317 | 0.1937 | 0.2357 | 0.3257 | 0.0833 |
| 89.9589 | 0.3820 | 1.9980 | 0.2450 | 0.2870 | 0.3770 | 0.0833 |
| 110.0000 | 0.3888 | 1.9080 | 0.2518 | 0.2938 | 0.3838 | 0.0833 |

## 5–8. Scroll, illumination and camera · VERIFIED

A reload safeguard restores the chapter fraction if mobile Chrome loses it on a refresh without a hash. The existing App controller measures sticky travel as hero height minus stage height. A 400svh section holds a 100svh stage for 300svh of native movement. The rest of the document gets a separate normalized range for the existing camera route. Scroll position drives a single sample with short exponential smoothing. The lid opens over 25–75% using quintic smootherstep. The 44 laptop keys share one emissive material, ramping from 45–75%. The external keyboard is independent.

Screen power rises at 60–85%. A nearby teal point light follows it. Four cached sRGB maps supply the navy line artwork, original SM mark, Poppins name and professional title. The name and title have separate fades. Screen layers are mounted on the 3D surface. HTML retains the semantic heading and description. Only the screen shows the identity in normal mode. The actions appear underneath. The static alternative restores the visible HTML title. Skip Experience links to About. Reduced motion removes the extra travel and holds the open pose.

CameraRig reads the display world center and normal after the hinge update. The final distance is the larger of the height and aspect-corrected width requirements divided by tan(FOV/2). The camera stops outside the bezel. No screen entry or automatic opening is included.

## 9–12. Browser evidence

Windows Chrome used the local production build. A Playwright response hook exposed the renderer for measurement in the test browser only. It did not set poses. The video used an unmodified preview and native document scrolling. The table uses local chapter progress. Each opening checkpoint had zero horizontal overflow. The last four numeric columns are layer opacities.

| Progress | Desktop | Mobile | Keys | Power | Mark | Name | Title | PNGs |
|---|---|---|---|---|---|---|---|---|
| 0% | 0.00° | 0.00° | 0.000 | 0.00 | 0.00 | 0.00 | 0.00 | [d0](screenshots/correction-02/01-closed-laptop.png) [m0](screenshots/correction-02/10-mobile-closed.png) |
| 10% | 0.00° | 0.00° | 0.000 | 0.00 | 0.00 | 0.00 | 0.00 | [d10](screenshots/correction-02/d10.png) [m10](screenshots/correction-02/m10.png) |
| 18% | 0.00° | 0.00° | 0.000 | 0.00 | 0.00 | 0.00 | 0.00 | [d18](screenshots/correction-02/02-logo-highlight.png) [m18](screenshots/correction-02/m18.png) |
| 25% | 0.00° | 0.00° | 0.000 | 0.00 | 0.00 | 0.00 | 0.00 | [d25](screenshots/correction-02/03-opening-25.png) [m25](screenshots/correction-02/m25.png) |
| 40% | 17.94° | 17.96° | 0.000 | 0.00 | 0.00 | 0.00 | 0.00 | [d40](screenshots/correction-02/d40.png) [m40](screenshots/correction-02/m40.png) |
| 50% | 55.00° | 55.00° | 0.008 | 0.00 | 0.00 | 0.00 | 0.00 | [d50](screenshots/correction-02/04-opening-50.png) [m50](screenshots/correction-02/m50.png) |
| 65% | 103.63° | 103.64° | 0.174 | 0.06 | 0.00 | 0.00 | 0.00 | [d65](screenshots/correction-02/07-screen-activation.png) [m65](screenshots/correction-02/m65.png) |
| 75% | 110.00° | 110.00° | 0.220 | 0.68 | 0.42 | 0.00 | 0.00 | [d75](screenshots/correction-02/05-opening-75.png) [m75](screenshots/correction-02/m75.png) |
| 80% | 110.00° | 110.00° | 0.220 | 0.94 | 0.99 | 0.00 | 0.00 | [d80](screenshots/correction-02/06-fully-open.png) [m80](screenshots/correction-02/m80.png) |
| 85% | 110.00° | 110.00° | 0.220 | 1.00 | 1.00 | 0.32 | 0.00 | [d85](screenshots/correction-02/08-identity-reveal.png) [m85](screenshots/correction-02/m85.png) |
| 91% | 110.00° | 110.00° | 0.220 | 1.00 | 1.00 | 1.00 | 0.40 | [d91](screenshots/correction-02/d91.png) [m91](screenshots/correction-02/m91.png) |
| 100% | 110.00° | 110.00° | 0.220 | 1.00 | 1.00 | 1.00 | 1.00 | [d100](screenshots/correction-02/09-camera-ready.png) [m100](screenshots/correction-02/11-mobile-open.png) |

**Desktop and mobile · VERIFIED.** 1440 × 900 and 390 × 844 were sampled at every listed step. All 42 sampled views had their projected bezel corners within the viewport, with maximum absolute normalized coordinate 0.858 against a limit of 1. Additional touch viewport captures follow.

| Width × height | Closed | Half | Ready |
|---|---|---|---|
| 320 × 568 | [320-0](screenshots/correction-02/320-0.png) | [320-50](screenshots/correction-02/320-50.png) | [320-100](screenshots/correction-02/320-100.png) |
| 360 × 800 | [360-0](screenshots/correction-02/360-0.png) | [360-50](screenshots/correction-02/360-50.png) | [360-100](screenshots/correction-02/360-100.png) |
| 375 × 812 | [375-0](screenshots/correction-02/375-0.png) | [375-50](screenshots/correction-02/375-50.png) | [375-100](screenshots/correction-02/375-100.png) |
| 430 × 932 | [430-0](screenshots/correction-02/430-0.png) | [430-50](screenshots/correction-02/430-50.png) | [430-100](screenshots/correction-02/430-100.png) |
| 768 × 1024 | [768-0](screenshots/correction-02/768-0.png) | [768-50](screenshots/correction-02/768-50.png) | [768-100](screenshots/correction-02/768-100.png) |
| 844 × 390 | [844-0](screenshots/correction-02/844-0.png) | [844-50](screenshots/correction-02/844-50.png) | [844-100](screenshots/correction-02/844-100.png) |

**Navigation and reversal · VERIFIED.** Desktop and mobile reverse samples returned to 0° and 0°. Rapid scrolling reached 110° and 110°. Halfway reload restored 55° and 55°. Projects landed at 110° and 110°. Home returned both to zero. Mouse wheel reached 55° and touch swipes reached 110°. See [menu02](screenshots/correction-02/menu02.png), [static](screenshots/correction-02/static.png), [reduced](screenshots/correction-02/reduced.png) and [raw browser samples](screenshots/correction-02/review.json). Skip Experience landed at http://127.0.0.1:4186/#about.

## 13–15. Automated validation · VERIFIED

npm run test passed six tests including two existing contact cases. The four opening tests cover endpoint and reverse behavior, clamping, fixed geometry, numeric safety, lighting and scroll mapping. npm run lint completed without warnings. npm run build passed.

    dist/assets/index-BsBof2DV.js                             384.35 kB │ gzip: 130.88 kB
    dist/assets/StudioCanvas-B-T7WnA7.js                      996.69 kB │ gzip: 276.58 kB
    ✓ built in 23.96s

## 16. Limits

Chrome touch emulation used the host GPU. Physical phones and a physical trackpad were not tested. The existing Intel ANGLE X4122 shader precision diagnostic and Vite chunk-size advisory remain. The screen's light is an approximation, and clearance checks sample the model rather than simulating collisions. The 13-second WebM plays 260 actual Chrome captures at 20 fps using controlled scroll increments. Playback speed is independent of real-time rendering performance. The CV remains unavailable in the existing navigation.

## 17. Modified files

- src/App.jsx and src/App.css
- src/components/common/Logo.jsx and monogram.js
- src/components/hero/Hero.jsx and ScrollIndicator.jsx
- src/components/experience/StudioScene.jsx and CameraRig.jsx
- src/components/experience/objects/Laptop.jsx, Keycaps.jsx, Monitor.jsx, Plant.jsx and Desk.jsx
- src/components/experience/textures/identity.js and monitorTexture.js
- src/config/cameraPositions.js
- src/utils/hinge.js and hinge.test.js
- docs/CORRECTION_02_REPORT.md and docs/screenshots/correction-02/

StudioCanvas and HeroBackground were inspected and retained. HeroContent is inline in Hero.jsx. No application dependencies changed. No backend, Correction 03, commit, push or deployment.

