---
name: tiktok-safe-zone
description: Compose full-frame TikTok videos while protecting essential text and focal scientific details from UI overlap. Verify measured information bounds and encoded overlays; distinguish organic posts from ads and anchors.
---

# TikTok safe zone

Use the whole 9:16 canvas. A safe-zone mask marks UI occlusion risk for information; it is not a render boundary, crop, empty border or container for the entire scene. Read [profile provenance](references/research.md) before selecting a mask. This skill supports the local Remotion pipeline; it does not publish or approve videos.

## Select a placement reference

- Infer organic posts for this science channel unless the task specifies ads, Shop or anchors. Record the placement.
- The bundled [profile](references/profile.json), sourced from TikTok's In-Feed Standard LTR **ad** template, is a conservative organic-post proxy until a target-app preview supports a different profile. Never call it a universal official organic mask.
- At 1080×1920 its information-safe box is x=120…960, y=240…1260, excluding x=780…960, y=840…1260. The helper's 24 px inward padding is a project convention. These coordinates constrain protected details, not image coverage. Scale proportionally for other 9:16 resolutions.
- Anchors/Shop, TopView and RTL need matching evidence. Expanded captions, devices and accessibility settings can change the UI. Record missing app verification honestly.
- Refresh primary sources/templates when the saved evidence is over 30 days old, the UI changes or the placement differs. Thirty days is a local maintenance rule.

## Compose across the frame

Build the scene at its intended scale first, with imagery and motion using the full canvas. Backgrounds, geography, planet surfaces, extended orbits, silhouettes and contextual portions of meaningful objects may continue beneath UI-risk areas. Red in the diagnostic overlay does **not** mean leave those pixels empty or stop rendering there.

Protect information according to what the shot asks the viewer to notice:

- **Essential text:** titles, scientific labels, enabled speech captions and model-limit notes should avoid UI-risk regions. Respect the user's choice to omit speech captions.
- **Focal scientific details:** protect the local feature that proves the explanation at that time—shadow/contact region, A/B observer markers, a relevant orbit crossing, arrowhead/direction segment or the face/feature being read. The full radius of a planet or full orbit does not automatically require protection.
- **Extended context:** render it at useful scale, even outside the information-safe mask. Identify its role and the separately protected details; a scientific object need not be renamed decoration to permit bleed. If the whole shape or a relationship between endpoints must be seen to understand the shot, protect those actual features or use another camera/shot.

For an eclipse, Earth can fill the canvas and extend behind controls while A/B, the shadow core/contact and their labels remain clear. Do not shrink Earth, its camera or the entire composition merely to fit its bounding box into green. Move labels, reframe the focal event or cut to a close-up when needed; preserve scientific geometry and mark deliberate scale changes.

Review readability and visual scale at phone size alongside occlusion. A geometry pass with tiny objects or a scene confined to a small green panel is a failed composition. Empty space is an editorial choice, not a mask requirement. Do not change the visual medium, flatten 3D into a schematic, add branding or change narration solely to satisfy the mask.

The [user reference observations](../../../references/videos/v14044g50000dbvaomvog65hvcump38g/style-notes.md) illustrate full-frame context with a clear information hierarchy; they do not establish a new pixel mask. Covers/profile-grid crops require separate review.

## Verify information, then inspect the image

1. Use the [measurement guide](references/measurement.md). After fonts and transforms settle, measure essential text and actual focal regions in video coordinates. Include scene boundaries, longest labels, focal-event timing and motion extrema. Record extended-context bounds separately with a reason for allowed bleed. A whole canvas/SVG/container is not a focal-region measurement; if the projection is unavailable, report the focal coverage as unverified instead of shrinking the renderer to pass.
2. Run the geometry helper on the protected bounds:

   ```sh
   python3 .agents/skills/tiktok-safe-zone/scripts/check_safe_zone.py check \
     --bounds out/<episode>/tiktok-bounds.json \
     --output out/<episode>/tiktok-safe-zone.json
   ```

   Exit 1 means supplied protected bounds fail; exit 2 means missing/invalid evidence. `pass-for-supplied-bounds` checks only the supplied bounds. It does not certify omitted focal details or visual quality.
3. Overlay representative **encoded MP4** frames:

   ```sh
   python3 .agents/skills/tiktok-safe-zone/scripts/check_safe_zone.py overlay \
     --input out/<episode>/draft-vertical.mp4 --frame 1112 \
     --output out/<episode>/tiktok-overlay-01112.png
   ```

   Red shows UI-risk regions for protected information; imagery may render underneath. Green outlines the padded information-safe area. Inspect both clean and diagnostic frames at phone size for legibility, focal visibility and useful image scale. Never burn the overlay into delivery media.
4. Correct actual information overlaps or coverage gaps within the user's edit scope, then repeat relevant checks. Preserve narration/audio timing for layout changes. A draft may fail; do not label unresolved focal visibility or unreadable scale ready for TikTok.
5. Record profile/placement, padding, media SHA-256, frames, measurement method, focal coverage, allowed contextual bleed, readability/scale verdict and app-preview status. Agent checks are separate from human approval. Do not upload or publish without authorization.

Use alongside `science-animation`, `video-rendering` and `video-quality-review`.
