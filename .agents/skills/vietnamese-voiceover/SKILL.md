---
name: vietnamese-voiceover
description: Generate local Vietnamese narration using the configured VieNeu provider and measured audio files.
---

# Purpose

Generate local Vietnamese narration using the configured VieNeu provider and measured audio files.

## Inputs

Approved script or explicitly requested draft, voice.json, Python environment and pinned model cache.

## Outputs

Cached 48 kHz WAV clips, voice.json result manifest and FFprobe-verified durations.

## Workflow

1. Use services/tts/prepare.py only when the pinned model cache is unavailable.
2. Run episode:voice; choose --draft only for a review draft. Keep one narrator and normalize scientific expressions contextually.
3. Validate cache checksums and actual output durations. Listen for pronunciation and dropped words; leave listening review pending when it has not happened.

## Quality criteria

No paid provider is substituted; model/voice/settings and actual audio are retained.

## Common failure modes

Repeatedly loading the model per sentence; pretending the engine supplies word timestamps; claiming an unheard track was listened to.

## Example

npm run episode:voice -- --id 001 reuses unchanged clips; a voice or narrated-text change invalidates those cache entries.
