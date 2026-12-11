---
name: science-animation
description: Build deterministic SVG or Three.js scientific animations for an episode.
---

# Purpose

Build deterministic SVG or Three.js scientific animations for an episode.

## Inputs

Validated storyboard/timeline, physical model, visual theme and official Remotion skill.

## Outputs

Reusable scene components plus representative rendered frames.

## Workflow

1. Read ../remotion-best-practices/SKILL.md and the relevant markup/3D references.
2. Separate model units from screen coordinates. Derive every state from frame and props; use ThreeCanvas for 3D.
3. Verify physical invariants and nonsequential frames, label simplifications and inspect the actual output.

For TikTok-bound vertical output, use [tiktok-safe-zone](../tiktok-safe-zone/SKILL.md) to select the placement/profile, verify critical bounds and inspect encoded overlays. Keep diagnostic overlays out of the delivered MP4; a diagnostic draft may fail, but must not be labelled ready for TikTok.

## Quality criteria

Directly rendering any frame reproduces the same physical state.

## Common failure modes

Real-time useFrame state accumulation; an inward force drawn outward; unmarked scale changes.

## Example

Use circularOrbit for a teaching orbit and the fixed-step trajectory model for cannon paths; never wrap a local parabola around Earth.
