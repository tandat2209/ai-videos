---
name: tiktok-safe-zone
description: Design and verify vertical TikTok video layouts against a sourced UI safe-zone profile, with measured critical-element bounds and diagnostic overlays. Use for TikTok storyboards, Remotion layouts, previews and final-video review; distinguish organic posts from ads and anchors.
---

# TikTok safe zone

Keep the explanation visible behind TikTok's interface. Read [research and profile provenance](references/research.md) before selecting a profile. This skill fits this repository's local Remotion pipeline; it does not publish or approve videos.

## Select the right mask

- Infer ordinary organic posts for this science channel unless the task specifies ads, Shop or anchors. Record the placement explicitly.
- TikTok's downloaded **In-Feed Standard LTR** mask is an official **ad template**. For organic posts, use it as the project's conservative reference until an actual target-app preview supports a different measured profile. Never call it an official universal organic safe zone.
- The bundled [profile](references/profile.json) uses a 1080×1920 canvas: outer safe box x=120…960, y=240…1260; exclude x=780…960, y=840…1260 for the button notch. The helper adds **24 px inward padding**, a project convention. Use proportional coordinates for other 9:16 resolutions, without changing the aspect ratio.
- Anchors/Shop, TopView and RTL need their matching official template; the bundled standard mask does not cover them. Caption expansion, comments, accessibility settings and device differences require an actual app check. If no matching evidence is available, report unverified rather than inventing a mask.
- Refresh primary sources/templates when the saved evidence is over 30 days old, TikTok's UI changes, or the placement differs. Thirty days is a local maintenance rule.

## Compose inside the mask

Background, stars and nonessential atmosphere may bleed to the frame edges. Keep all required titles, labels, captions **when enabled**, model-limit notes, faces, scientific objects and explanatory arrow tips inside the padded safe region throughout their motion.

Use the upper wide part for a short headline and the narrower lower part for the mechanism and a concise takeaway. Keep important motion away from the right controls. Empty pixels behind TikTok's interface are useful; do not fill them with essential footnotes. Recompose or split crowded shots instead of shrinking the entire video until labels are unreadable. Scale scientific diagrams uniformly; preserve force directions and orbital geometry.

Respect the user's current choices: this skill is not a reason to add branding, numbering, progress bars, speech captions or new narration. Place covers independently; the feed mask does not certify profile-grid or cover crops.

## Verify actual evidence

1. Capture critical bounds at final composition dimensions **after fonts load and transforms apply**. Use the DOM/text/SVG bounds or the computed physical projection, not CSS declarations alone. Include first/last frames, scene transitions, longest labels and extrema of moving objects/arrows. Mark decorative elements explicitly; do not exempt a mechanism merely to pass.
2. Use the manifest in [measurement guide](references/measurement.md). Run from the repository root:

   ```sh
   python3 .agents/skills/tiktok-safe-zone/scripts/check_safe_zone.py check \
     --bounds out/<episode>/tiktok-bounds.json \
     --output out/<episode>/tiktok-safe-zone.json
   ```

   Exit 1 means supplied critical bounds fail; exit 2 means missing/invalid evidence. A pass checks **only the supplied bounds**, not all frames or an unknown live UI. Keep missing mechanism coverage or unmeasured text marked unverified.
3. Overlay the mask on representative **encoded MP4** frames and inspect them at phone scale:

   ```sh
   python3 .agents/skills/tiktok-safe-zone/scripts/check_safe_zone.py overlay \
     --input out/<episode>/draft-vertical.mp4 --frame 1112 \
     --output out/<episode>/tiktok-overlay-01112.png
   ```

   Red shows the official-template exclusions; green outlines the project's padded working area. An overlay alone is not a pass. Never burn this diagnostic layer into the delivered video.
4. Fix clipped/covered content within the authorized edit scope, then re-run relevant bounds and actual render checks. Diagnostic draft renders remain allowed when they fail; do not mark a video ready for TikTok while required content fails or coverage is unverified.
5. Record profile/version, placement assumption, source media SHA-256, frames, measurement method, failures, visual evidence and app-preview status in the episode review. Check the intended TikTok preview before declaring live-app visibility verified; local work does not authorize upload/publication or imply human approval.

For TikTok layouts, use this alongside `science-animation`, `video-rendering` and `video-quality-review`. Preserve source audio/timing unless editorial wording actually changes.
