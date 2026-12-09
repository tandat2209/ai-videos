---
name: video-rendering
description: Render an approved episode or explicitly authorized draft locally with Remotion.
---

# Purpose

Render an approved episode or explicitly authorized draft locally with Remotion.

## Inputs

Current validated timeline/audio, scene code, approvals and installed headless browser.

## Outputs

Representative PNG frames, a reviewable H.264/AAC MP4 and thumbnail.

## Workflow

1. Run episode:validate and episode:preview; inspect previews before a full export.
2. Run episode:render; --draft permits review-only output when prior content gates are pending. Use the bundled browser and matching Remotion package versions.
3. Retain render settings, source hash and final file checksum. Do not publish.

## Quality criteria

The encoded file has the requested dimensions, 30 FPS, complete audio and a full ending.

## Common failure modes

A successful command presented as visual approval; reusing stale previews or a stale timeline.

## Example

npm run episode:render -- --id 001 exports the vertical pilot after current content/storyboard approvals.
