# Measure protected information, not the renderer

Use final video coordinates after fonts, transforms and layout settle. Normalize scaled Studio coordinates against the rendered root. Measure HTML text with Range.getClientRects(), transformed SVG features with screen bounds, and Three.js focal geometry with a camera projection. Include meaningful strokes and arrowheads.

## Choose the right region

Essential text uses its full visible lines, including model-limit notes and speech captions only when enabled. For a scientific object, first state what the viewer must inspect at that time. Protect the shadow/contact region, observer point, direction arrow or other explanatory feature. Protect the entire object only when the entire silhouette/extent is necessary to understand the shot.

A canvas/SVG DOM box only locates the rendering surface. Its size says nothing about where the relevant 3D feature is. Do not use its full rectangle as a critical bound by default. A projected local region or deliberate conservative envelope around the actual feature is valid; a full-frame renderer should remain full-frame. If the focal projection has not been measured, report that gap instead of treating a container check as proof.

Extended context can have `critical: false` with a `reason` and `protectedDetails` naming its separately measured features. This includes meaningful imagery such as Earth's wider surface, not just decoration. Explain why losing that peripheral part beneath the UI does not lose the shot's message. Do not omit a relevant penumbra boundary, orbit crossing, endpoint or arrow just to make the check pass; if the shot needs that region, measure and protect it.

## Manifest

```json
{
  "canvas": {"width": 1080, "height": 1920},
  "measurement": {
    "method": "rendered-text-and-projected-focal-regions",
    "sourceSha256": "actual encoded MP4 checksum",
    "coverage": "scene boundaries, focal event and motion extrema; list gaps"
  },
  "items": [
    {"id": "earth-context", "frame": 1200, "role": "context", "x": 0, "y": 0, "width": 1080, "height": 1920, "critical": false, "reason": "Extended Earth surface fills the image; this shot asks viewers to inspect the local shadow and observers, not the full globe silhouette", "protectedDetails": ["shadow-core", "observer-A", "observer-B", "title"]},
    {"id": "title", "frame": 1200, "role": "text", "x": 160, "y": 280, "width": 700, "height": 70, "critical": true},
    {"id": "shadow-core", "frame": 1200, "role": "focal-mechanism", "x": 390, "y": 600, "width": 180, "height": 140, "critical": true},
    {"id": "observer-A", "frame": 1200, "role": "focal-mechanism", "x": 460, "y": 650, "width": 60, "height": 50, "critical": true},
    {"id": "observer-B", "frame": 1200, "role": "focal-mechanism", "x": 650, "y": 480, "width": 60, "height": 50, "critical": true}
  ]
}
```

These are illustrative coordinates, not measurements of an episode or a pixel mask inferred from the user's reference. `critical` defaults to true. The checker reports `allowedBleed` separately; it does not verify the explanatory reason or automatically validate `protectedDetails` coverage. The reviewer must check these relationships and missing focal regions. A manifest with no protected bounds remains unverified.

`source-layout-estimate` can expose obvious issues, but final evidence needs rendered text/projections. A pass means only the supplied protected rectangles passed the geometry check. The helper uses rectangle intersection, including a box crossing into the right notch from above. Touching a padded boundary is allowed; positive-area overlap fails.

## Review two independent outcomes

- **Information visibility:** essential text and the required focal relationship remain readable through the selected UI reference. Record missing coverage and live-app preview status.
- **Composition/readability:** imagery has useful scale at phone size and uses the canvas intentionally. Passing the mask by shrinking a scene, using tiny labels or flattening a chosen 3D style is not a successful correction. Contextual pixels in red do not constitute a failure.

Inspect clean frames as well as overlays from the encoded MP4. Red means UI-risk for protected information, not forbidden image pixels; green is an information-safe area, not an output crop. Save profile/placement, local padding, SHA-256, frame numbers, focal measurement method, allowed context/reasons, readability verdict and gaps. Do not burn diagnostics or simulated TikTok controls into delivery media. A local check does not certify every app state or authorize publication.
