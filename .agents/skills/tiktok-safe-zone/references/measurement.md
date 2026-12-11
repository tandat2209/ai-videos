# Bounds and review evidence

Use final **video coordinates**, not browser viewport pixels. With a scaled Studio canvas, normalize rectangles by the rendered root's scale. Wait for fonts, rendering and the requested frame to settle. For HTML text use line rectangles from `Range.getClientRects()`; for SVG labels/objects use their transformed screen bounds, mapped back to the video. Include stroke widths, arrowheads and visible glyph/shadow extents when they carry meaning. For Three.js, project the relevant objects into screen coordinates or inspect a conservative bounding region.

A static container can be much wider than its actual text. Conversely, checking only a label's anchor point misses a long line crossing the button column. Use the whole meaningful visible shape. Occlusion in the scientific scene and UI occlusion are separate checks.

## Manifest

```json
{
  "canvas": {"width": 1080, "height": 1920},
  "measurement": {
    "method": "rendered-dom-and-projected-mechanism",
    "sourceSha256": "actual encoded MP4 checksum",
    "coverage": "representative frames plus motion extrema; list any gaps"
  },
  "items": [
    {"id": "title-line-1", "frame": 45, "role": "text", "x": 160, "y": 280, "width": 700, "height": 80, "critical": true},
    {"id": "gravity-arrow", "frame": 1200, "role": "mechanism", "x": 400, "y": 850, "width": 150, "height": 200, "critical": true},
    {"id": "background-stars", "frame": 45, "role": "background", "x": 0, "y": 0, "width": 1080, "height": 1920, "critical": false}
  ]
}
```

These coordinates illustrate the schema; they are not measurements of episode 007. Never copy them as evidence. `critical` defaults to true. Unknown/missing bounds are not proof of safety; an empty manifest exits unverified.

For source-layout estimates, write `method: source-layout-estimate` and keep actual visual/app verification pending. This can reliably reveal an obvious failure but cannot establish a final pass. The helper's `pass-for-supplied-bounds` means only those rectangles passed its geometry test; the agent must verify coverage and actual rendered content separately.

The checker reserves the right notch based on **rectangle intersection**, including a box crossing y=840 from above. A center point inside the green area is not enough. Touching a padded boundary is permitted; any positive-area overlap fails.

## Evidence to keep

Record the exact profile and local padding, placement (organic proxy versus standard ad), model/template retrieval date, input media checksum, frame numbers, unmeasured regions and output report paths. Inspect overlay images from the actual encoded file, especially title entrances, longest notes, force arrows, orbit extrema, final frame and cover. A still sample cannot certify every moving frame; use swept bounds or an appropriate dense sample for motion and call out gaps.

Overlays are diagnostic only. Final MP4s must not contain red masks, green outlines or a simulated TikTok interface. An actual app/placement preview can be supplied later without granting publication permission.
