---
name: subtitle-generation
description: Create synchronized Vietnamese phrase captions and SRT from real narration.
---

# Purpose

Create synchronized Vietnamese phrase captions and SRT from real narration.

## Inputs

Script subtitle fields, measured clip files and voice result manifest.

## Outputs

timeline.json captions and UTF-8 subtitles.srt.

## Workflow

1. Run episode:timeline to assemble clips at sample precision and derive absolute offsets.
2. Use Caption-compatible JSON fields. Keep concise phrases in the mobile safe area and inspect the longest lines.
3. Compare speech/cue boundaries by listening; split/regenerate or manually align when phrases are too long.

## Quality criteria

Cues stay within measured phrase intervals; no cumulative per-clip frame-rounding drift.

## Common failure modes

Inventing word times by dividing duration by character count; hiding subtitle overflow.

## Example

The Moon pilot uses 20 measured phrase cues, not karaoke word alignment.
