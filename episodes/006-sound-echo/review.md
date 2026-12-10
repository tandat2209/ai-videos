# Sound episode draft review

Science/script, storyboard and final-video human approval: pending.

Research claims mapped to seven read sources. Echo/reverberation and absorption/insulation are distinguished. No universal echo threshold or material absorption coefficient is asserted. Synthetic A/B audio will be labelled. No full listening or video inspection has occurred yet.

User correction during production: initial synthetic noise impulse was not accepted as a hand clap. Replaced with a recorded CC0 hand clap by G.M_Isaac, Freesound 860150; original HQ preview and decoded source retained. Only the room responses remain simulated. Synthetic v0 retained under out/006-sound-echo/synthetic-demo-v0. New filenames prevent stale browser audio caches.


## Agent review of exported draft

Inspected the 27-frame encoded contact sheet covering every scene, full-size encoded particle frame 800, final source frames 2051 and 2369, and cover. Final preview: 78 frames, 61 caption layout records, zero overflow, frame-order reproducibility passed. Full encoded video decodes; 1080x1920/30 FPS H.264/AAC; duration 97.216 s; true peak -1.4 dBFS; no black/freeze warnings. All six encoded demo signals correlate at least 0.99943 with their intended recorded-clap variants. This is signal verification, not a full listening verdict. Full continuous viewing/listening and all three human gates remain pending. SHA-256: 29e10d14b6541be56a4fe027d653c0cdde273717622faab007e17935d269b683.

## Revision 2 review boundary

The preceding encoded review/checksum belongs to SVG v1. Revision 2 replaces the visual model with Three.js and requires new encoded-frame inspection and technical QA. Narration and recorded clap sources are unchanged. Human gates remain pending.

<!-- AUTOMATED START -->
## Automated media checks

- dimensions: PASS
- duration: PASS
- fps: PASS
- h264: PASS
- aac: PASS
- decodable: PASS
- hook: PASS
- noClipping: PASS

Duration: 97.216000 s. True peak: -1.4 dBFS. Integrated loudness: -13.4 LUFS.

Full report: out/006-sound-echo/quality.json. Warnings need visual review; technical success does not grant human approval.
<!-- AUTOMATED END -->

## Revision 2 encoded review

Three.js draft: 97.216 s, 1080x1920/30 FPS, H.264/AAC. Full decode, dimensions, duration, hook and clipping checks pass; true peak -1.4 dBFS, no black/freeze warnings. Inspected 27 encoded representative frames spanning all ten scenes, full-size encoded particle frame 800, source room frames 218 and 1092, and new 3D cover. Final previews: 78 frames and 61 caption layout records, zero overflow. Room frame 0 and particle frame 782 repeat identically after nonsequential seeks; the CSS-gradient rounding issue was resolved by a solid background. Five reflection-plane hits satisfy angle constraints; 3D particles stay bounded and A/B camera is fixed. Narration checksum and measured captions are unchanged from v1; six encoded recorded-clap demos correlate above 0.99943 with intended WAVs.

Full continuous listening/playback and all human gates remain pending. Delivery: out/006-sound-echo/draft-sound-3d-v2.mp4. SHA-256: c2a594fd2600dc2c89d1115e1d0328e1d2e44a645a2a5cdde126a1c4c55f4789.
