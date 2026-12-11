# Production notes

Original follow-up to 001. Standalone 007; preserve episode 001.
Local VieNeu v3 Turbo, pinned ONNX/fp32, Trúc Ly and current readingRate; original source clips preserved. Captions derive from measured phrase clips.
The diagram and editorial timeline intentionally remain file-driven templates; particles and labels derive from scientific/editorial JSON, not individually editable Studio objects.

Regenerate with full episode ID:

```sh
npm run episode:voice -- --id 007-moon-origin --draft
npm run episode:timeline -- --id 007-moon-origin
npm run episode:preview -- --id 007-moon-origin
npm run episode:render -- --id 007-moon-origin --draft
npm run episode:review -- --id 007-moon-origin
```

Preview opened and composition loaded in local Remotion Studio at http://localhost:3000/MoonOriginVertical. Final timings are measured: 2,456 frames / 30 FPS; encoded 81.877 s. Settings snapshot: production-settings.json. Source/encoded originals remain under ignored public/out paths.

## Revision 2 — 11 December 2026

Requested four changes: show gravity retaining ejected matter; replace straight interpolation with orbital accretion; remove the old ending slogan; stop burning spoken subtitles into the video. Added the retention experiment and four narration phrases, regenerated one existing phrase with local Trúc Ly/VieNeu. Other original clips are reused. The 35 measured phrases plus observation holds give 2,923 frames at 30 FPS.

Particles travel on polar paths. Prior to gathering, eight radii use angular rates proportional to r^(-3/2). During schematic gathering, each fragment advances along a prograde arc to the moving seed, with radius staying in the outer disk; fragments are occluded by the growing Moon. This is a labelled teaching animation, not a numerical collision/accretion simulation. Returning particles disappear at the planet surface rather than travelling through the globe.

The focused check sampled 91,512 particle states and adjacent-frame chords: no Earth intersections, no backwards angular steps, all gathered fragments meet the moving seed. Ten no-force continuations move farther from Earth; gravity variants retain their orbital radii. See out/007-moon-origin/geometry-v2.json.

Spoken captions remain in subtitleText, measured timeline cues and standalone SRT, but the composition does not render them. Educational headings and diagram labels remain. No approval is inferred from the request to revise or from rendering.

Revision 2 delivery: `out/007-moon-origin/draft-moon-origin-v2.mp4`, encoded 97.451 s. Technical/representative-frame evidence is in review.md and out/007-moon-origin/visual-inspection.json.
