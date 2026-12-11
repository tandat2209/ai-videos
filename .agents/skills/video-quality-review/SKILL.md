---
name: video-quality-review
description: Review actual scientific, visual, narration and technical video evidence before publication.
---

# Purpose

Review actual scientific, visual, narration and technical video evidence before publication.

## Inputs

Research/script approvals, preview frames, encoded video and QA reports.

## Outputs

review.md, quality.json and visual-inspection.json with honest verdicts and remaining issues.

## Workflow

1. Run episode:review for FFprobe, decode, loudness, clipping and black/freeze diagnostics.
2. Inspect representative frames, transitions, long captions and full playback; listen to the complete narration. Record exact frame/file evidence.
3. Separate agent technical/visual inspection from human final approval. Ask the human to approve the exact final video checksum; never auto-publish.

For TikTok-bound vertical output, use [tiktok-safe-zone](../tiktok-safe-zone/SKILL.md) to select the placement/profile, verify critical bounds and inspect encoded overlays. Keep diagnostic overlays out of the delivered MP4; a diagnostic draft may fail, but must not be labelled ready for TikTok.

## Quality criteria

No uninspected video is marked visually approved, and no unheard narration is marked listening-approved.

## Common failure modes

Ignoring dark-frame false positives; fabricated approval; checking a draft instead of the final encoded file.

## Example

A navy background may trigger black detection; inspect the interval and record why it is acceptable or fix a broken frame.
