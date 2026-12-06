# PROJECT STATUS — Living ASCII Worlds

## Current Milestone
- **City Window Procedural Animation Upgrade** — Complete (ready for review; not pushed to GitHub).

## Completed Tasks
- **Pure Procedural City Window (`js/city.js`)**:
  - Upgraded to a continuous **120-second** cycle (`0–30s` Morning, `30–60s` Noon, `60–90s` Evening, `90–120s` Night) with `speed` and `timeOffset` support.
  - Added sun-angle floor light shafts, dynamic shadow shifts, bevelled wall-frame drop shadows, corner ambient occlusion, and directional desk/bedside lamp cones.
  - Added 2-layer drifting clouds (far/near speeds), smooth sun/moon arcs, independently twinkling stars, occasional distant gliding birds, sunlit dust motes, and progressive/dynamic night building window illumination.
- **Verification**: Verified Morning, Noon, Evening, Night, `index.html`, `scenes/city.html`, and `scenes/waterfall.html` in headless Chrome (`1280×800`) with zero JS errors and no Waterfall/gallery regressions.

## Remaining Tasks
- [ ] Push `main` to GitHub (`living-ascii-worlds`) once approved by user.

## Known Bugs
- None.

## Latest Test Results
- `index.html`, `scenes/city.html`, and `scenes/waterfall.html` verified in headless Chrome with zero JS errors.
