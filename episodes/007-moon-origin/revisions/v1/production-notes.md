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
