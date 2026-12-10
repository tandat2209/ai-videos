# Dependency and asset provenance

Checked for the initial pilot on 9 December 2026. Keep the installed package licenses and model cards with their artifacts; this file is an inventory, not a replacement for those terms.

| Item | Source / terms | Use |
| --- | --- | --- |
| Remotion 4.0.549 and matching packages | [Custom Remotion license](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) | Local evaluation render. Production eligibility depends on the operator; a successful render does not establish eligibility. No license purchase or paid API is configured. |
| Official Remotion agent skill 4.0.549 | [Upstream skills](https://github.com/remotion-dev/skills), revision/provenance in `skills-lock.json` | Installed locally through the documented skills CLI. A standalone skills redistribution license was not independently established. Recheck terms before redistributing this bundled instruction text. |
| VieNeu SDK 3.8.7 | [Apache-2.0](https://github.com/pnnbao97/VieNeu-TTS/blob/main/LICENSE) | Local ONNX/CPU inference, no proprietary v4 API. |
| VieNeu v3 Turbo model | [Model card](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo), Apache-2.0 declaration | Exact revision in `services/tts/models.lock.json`; built-in Trúc Ly preset (Thiện Minh in the first review version). No cloned user voice. |
| MOSS Audio Tokenizer Nano ONNX | [Model card](https://huggingface.co/OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX), Apache-2.0 declaration | Pinned local audio codec. The downloaded model card is in the project HF cache. |
| Be Vietnam Pro | [Google Fonts source](https://github.com/google/fonts/tree/main/ofl/bevietnampro), SIL OFL | Local Regular, Medium, Bold and ExtraBold files; full license in `public/fonts/OFL.txt`. |
| React / Three.js / React Three Fiber / Zod | Package license files in `node_modules`; versions in `package-lock.json` | Runtime dependencies consumed as packages. |
| FFmpeg / FFprobe | Existing local installation; its build reports GPL-enabled options | Media assembly, encoding inspection and quality analysis. No FFmpeg binary is redistributed here. |

All script wording, SVG geometry, schematic globe textures, storyboards and thumbnail layout were created for this project. Earth land silhouettes and Moon craters are stylized teaching artwork, not geographical or topographic datasets. NASA/ESA/textbooks are factual references; their illustrations were not copied. OpenMontage, Zulgo and Manim code are not integrated.

The model bootstrap owns `.cache/huggingface` and resolves the pinned SDK's unversioned codec lookup to the lock revision inside that project cache. Inference runs with `HF_HUB_OFFLINE=1`. Keep `vieneu` pinned when changing this adapter and retest the SDK boundary before an upgrade.

## Episode 006 recorded hand clap

Single Clap by G.M_Isaac: https://freesound.org/people/G.M_Isaac/sounds/860150/ (CC0 1.0; accessed 10 December 2026). The public HQ MP3 preview is retained locally, decoded/resampled and used for identical direct sound in A/B demonstrations; room reflections are simulated. Exact URL, checksum and processing notes are in episodes/006-sound-echo/source-audio.json. No claim is made to have downloaded the login-protected original WAV.
