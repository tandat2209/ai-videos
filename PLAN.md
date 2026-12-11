# AI Science Video Factory — Phase 1 Plan

**Series:** Giải mã quanh ta  
**Audience:** Vietnamese students aged 11–15 and curious general audiences  
**Prepared:** 9 December 2026, Asia/Ho_Chi_Minh  
**Status:** Remaining phases authorized on 9 December 2026. Foundation, local TTS, CLI, skills and the first pilot are implemented. Revision 2 is rendered at 59.051 seconds with the user-selected hook and Trúc Ly narrator; final approval is pending.

## 1. Recommendation and scope

Build a small, local, file-based production system in this directory. TypeScript CLI scripts validate episode JSON, call an isolated Python VieNeu-TTS adapter, assemble an audio-derived timeline, and invoke Remotion. React/SVG explains the science; one focused Three.js/React Three Fiber scene supplies cinematic depth. FFmpeg/FFprobe provide media inspection and final encoding checks.

Start with one complete Moon-orbit pilot. Extract components as the pilot needs them. Agents assist research and author structured artifacts through documented skills; no autonomous agent scheduler, database, application backend, cloud renderer, or paid generation API is required.

**Phase 1 snapshot:** Only `PLAN.md` was delivered before implementation approval. The environment and repository research below describe that initial inspection. The user subsequently authorized the remaining phases; see the execution record at the end for current progress.

## 2. Local environment check

The workspace `/Users/datnguyen/Projects/ai-videos` was empty and is not a Git repository. No applicable ancestor `AGENTS.md` was found at the inspected paths.

| Item | Observed result | Consequence |
| --- | --- | --- |
| OS / architecture | macOS 15.8.3, arm64, 10 logical CPUs | Target local Apple Silicon CPU inference and rendering first. |
| Storage | Approximately 49.7 GiB free at inspection | Enough to attempt the pilot; track model, browser, cache, and render sizes. Actual model footprint remains unmeasured. |
| Node / npm | Node 22.12.0; npm 10.9.0 | Use npm and a committed lockfile; verify package engine requirements during installation. |
| Other JavaScript tooling | pnpm 10.32.1 available | No additional package manager needed. |
| Python selected by `python3` | 3.9.24 | Do not use this interpreter for current VieNeu-TTS. |
| Other installed Python versions | uv inventory found managed 3.13.12 and Homebrew 3.14.6 | Prefer an isolated Python 3.13 environment; 3.14 support is not established by the inspected VieNeu classifiers. |
| uv | 0.10.8 | Available for Python environment and dependency locking. |
| VieNeu / audio modules | `vieneu`, `torch`, `soundfile`, and `librosa` absent from the default Python; NumPy present | This is a check of the default interpreter, not every Python installation. Current CPU VieNeu does not require PyTorch. |
| FFmpeg / FFprobe | Both 9.0.2 | Present; `libx264`, `h264_videotoolbox`, and AAC encoders are advertised. No encode/decode smoke test has run. |
| Git | Apple Git 2.50.1 | Initialize version control after implementation approval. |
| Browsers | Google Chrome and Microsoft Edge application bundles found | Browser presence does not prove Remotion's headless browser or WebGL rendering works. |
| Fonts | System Arial-family files found | Bundle a Vietnamese-capable font with its license; do not depend on machine-specific fonts. |
| RAM / GPU | Memory query blocked by sandbox; GPU capability not benchmarked | Do not promise render concurrency, inference speed, or Metal acceleration. |

### Check limitations and recoveries

- Shell requests to GitHub failed DNS resolution in this sandbox. Public repository research succeeded through the web tool. npm, PyPI, browser, and model downloads from the execution environment remain untested.
- `agent-browser` 0.23.0 is installed, but `agent-browser skills get core` returned `Unknown command: skills`. Direct web retrieval was used instead; no browser automation compatibility is claimed.
- uv's default cache location was blocked. An offline inventory succeeded with `UV_CACHE_DIR=/private/tmp/science-video-factory-uv-cache`. During implementation, put runtime caches in a writable project or temporary location if needed. This is a sandbox constraint, not evidence that uv is broken.
- No dependency install, TTS inference, audio audition, browser render, or video inspection occurred in Phase 1.

## 3. Existing repository research

All six requested repository URLs were reachable. Availability, source inspection, and documented compatibility are distinct from a successful local integration. Web results can be cached; the dates below describe the evidence returned, not a guarantee of the latest upstream commit.

### 3.1 Remotion — adopt as the video engine

- **Availability / docs:** [remotion-dev/remotion](https://github.com/remotion-dev/remotion), with official [installation documentation](https://www.remotion.dev/docs).
- **License:** Custom Remotion license. It allows free use for eligible individuals, organizations with up to three employees, nonprofits, and evaluation under its stated conditions. It is not a permissive MIT-style dependency. Confirm the operator's eligibility before production use. [Actual license](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
- **Maintenance evidence:** GitHub API reported `archived: false` and a push at **2026-12-08 17:17 UTC**. This is repository activity, not a release timestamp. [Repository metadata](https://api.github.com/repos/remotion-dev/remotion).
- **Dependencies / compatibility:** React, React DOM, Node tooling, and a rendering browser. The npm `latest` response was **4.0.549**, while one cached source manifest showed 4.0.548. Use one verified published version across all `remotion` / `@remotion/*` packages, never a mix of source snapshots. [Published package](https://registry.npmjs.org/remotion/latest).
- **Reuse:** Compositions, sequences, frame interpolation, Studio, CLI still/video rendering, and dynamic composition metadata. Consume packages rather than cloning its large monorepo.

### 3.2 Official Remotion Agent Skills — install after approval

- **Availability / docs:** [remotion-dev/skills](https://github.com/remotion-dev/skills) is available and explicitly supports Codex and other coding agents. Its README documents `npx remotion skills add`, or `npx skills add remotion-dev/skills` without an installed Remotion project. [Official skills guide](https://www.remotion.dev/docs/agents/skills).
- **Maintenance evidence:** A cached history page showed repeated template updates through **9 September 2026**; a current manifest reported 4.0.549. The exact latest commit was not independently established. [History](https://github.com/remotion-dev/skills/commits/main/), [manifest](https://github.com/remotion-dev/skills/blob/main/package.json).
- **License:** The inspected root listing and manifest did not establish a separate skills license; the license endpoint was unavailable. Record the installed provenance and upstream terms, and resolve redistribution terms before vendoring or redistributing skill text. Do not label it MIT by assumption.
- **Dependencies / reuse:** These are agent instructions, not an application runtime or a reason to install all upstream development packages. Use guidance for deterministic animation, captions, 3D, media, and rendering. Inspect the installed files and record their revision in the project.

### 3.3 VieNeu-TTS — preferred local narration provider

- **Availability / docs:** [pnnbao97/VieNeu-TTS](https://github.com/pnnbao97/VieNeu-TTS), with SDK examples in its README.
- **License:** Repository code is [Apache-2.0](https://github.com/pnnbao97/VieNeu-TTS/blob/main/LICENSE); the selected [v3 Turbo model card](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo/blob/main/README.md) also declares Apache-2.0. Record the exact model revision and relevant codec/voice asset terms at installation.
- **Maintenance evidence:** API snapshot reported `archived: false`, pushed **2026-12-06 09:44 UTC**. [Repository metadata](https://api.github.com/repos/pnnbao97/VieNeu-TTS).
- **Dependencies / compatibility:** Inspected package version 3.8.7 requires Python ≥3.10. Core uses ONNX Runtime, sea-g2p, NumPy, SoundFile, soxr, tokenizers, Hugging Face Hub, and other declared packages; current CPU inference is torch-free. arm64 macOS appears in its declared environments, but the complete wheel/model combination still needs a local smoke test. [Dependency manifest](https://github.com/pnnbao97/VieNeu-TTS/blob/main/pyproject.toml).
- **Decision:** Start with v3 Turbo, explicit ONNX CPU / fp32, and a built-in preset. Current upstream documents v4 as proprietary API-only; exclude it. Treat upstream speed claims as unbenchmarked here. [README](https://github.com/pnnbao97/VieNeu-TTS#readme).

### 3.4 OpenMontage — study workflow patterns; do not integrate

- **Availability:** The requested `calesthio/OpenMontage` URL redirects to [OpenMontageInc/OpenMontage](https://github.com/OpenMontageInc/OpenMontage).
- **License / maintenance:** AGPL-3.0. API snapshot reported `archived: false`, pushed **2026-12-08 17:21 UTC**. [Repository metadata](https://api.github.com/repos/OpenMontageInc/OpenMontage).
- **Docs / dependencies:** README and agent/review guides are available. Its Python package requires ≥3.10; requirements include Pydantic, image/JSON tooling, cloud-provider SDKs, and a FastAPI/uvicorn board service. [Package definition](https://github.com/OpenMontageInc/OpenMontage/blob/main/setup.py), [requirements](https://github.com/OpenMontageInc/OpenMontage/blob/main/requirements.txt).
- **Reuse as concepts:** Staged artifact handoffs, provider boundaries, review checkpoints, and explicit quality evidence. Reimplement the few needed patterns for this project. No source, prompts, or skill text will be copied as part of the initial plan.
- **Compatibility decision:** Its broad provider/server surface adds dependencies beyond this pilot. It is not a drop-in TypeScript/VieNeu science engine.

### 3.5 Manim Community — reference; defer runtime integration

- **Availability / docs:** [ManimCommunity/manim](https://github.com/ManimCommunity/manim) and linked community documentation are available.
- **License / dependencies:** MIT; inspected source manifest version 0.22.1 requires Python ≥3.11 and includes PyAV, ManimPango, PyCairo, ModernGL, NumPy, and SciPy. Optional mathematical typography adds its own tooling. [Manifest and license declarations](https://github.com/ManimCommunity/manim/blob/main/pyproject.toml).
- **Maintenance evidence:** Cached commit history contained multiple contributions through **10 September 2026**; this is not a verified current head date. [History](https://github.com/ManimCommunity/manim/commits/main/).
- **Reuse:** Pedagogical sequencing, vector construction, coordinate systems, and explanatory transitions as ideas. Implement original SVG/Three.js visuals in the requested stack.
- **Decision:** Do not install a second animation engine for the pilot. Revisit only if a later episode requires a mathematical scene materially easier in Manim; import its rendered asset through the existing asset manifest.

### 3.6 Zulgo video-generation-automation — reference; do not integrate

- **Availability / docs:** [Zulgo/video-generation-automation](https://github.com/Zulgo/video-generation-automation) is public with a production workflow README. Its inspected page showed **one commit**; ongoing independent maintenance is not established.
- **License / provenance:** AGPL-3.0. Its [NOTICE](https://github.com/Zulgo/video-generation-automation/blob/main/NOTICE) explicitly identifies it as derived from OpenMontage; these are related references, not independent validation of the design.
- **Dependencies:** Python requirements include cloud SDKs and a FastAPI board server; its Node manifest adds `bundlesocial-mcp`. [Python requirements](https://github.com/Zulgo/video-generation-automation/blob/main/requirements.txt), [Node manifest](https://github.com/Zulgo/video-generation-automation/blob/main/package.json).
- **Reuse as concepts:** Reviewable stage artifacts, provider adapters, and preflight checks.
- **Decision:** No clone, dependency, publishing connector, or source copying. Its social publishing surface is outside the initial system's manual-publication boundary.

## 4. Proposed architecture

The product is a repository operated by a human and a coding agent. JSON files are the handoff contract. CLI commands handle deterministic work; the agent writes and revises educational content. There is no hidden promise that a local command can autonomously research the web or fact-check a scientific explanation.

```mermaid
flowchart TD
  A[Topic brief] --> B[Research and claim/source ledger]
  B --> C[Five or more hooks and Vietnamese script]
  C --> G1{Human approval: science and script}
  G1 --> D[Provisional storyboard and visual direction]
  D --> G2{Human approval: storyboard}
  G2 --> E[Local narration clips and measured durations]
  E --> F[Final timeline and phrase captions]
  F --> H[Frame-based SVG and Three.js scenes]
  H --> I[Preview frames and draft MP4]
  I --> J[Automated checks and human inspection]
  J --> K[Final MP4, subtitles, thumbnail, metadata]
  K --> G3{Human approval: final video}
  G3 --> L[Manual publishing outside the CLI]
```

The three-second hook is a hard constraint; the overall duration is an approximately 60-second editorial target. Storyboard times are provisional until narration is measured. If measured timing requires substantive script, science, or visual changes, invalidate the relevant approval and review the changed artifacts again.

### Module responsibilities

| Module | Owns | Boundary |
| --- | --- | --- |
| `src/lib/schemas/` | Zod schemas, versions, cross-artifact validation | Reject invalid artifacts before media work. |
| `scripts/` | CLI argument parsing, stage execution, file I/O, process calls | Small commands; no general workflow framework. |
| `src/lib/pipeline/` | Artifact hashes, stage status, approval validity | Track dependencies and staleness using local JSON. |
| `services/tts/` | Python inference adapter and locked environment | File-based requests/responses; no HTTP service. |
| `src/lib/audio/` | Normalization, cache keys, measured clip sequencing | Separate speech generation from video rendering. |
| `src/lib/science/` | Pure physical models and coordinate transforms | Physical units stay separate from screen coordinates. |
| `src/compositions/`, `src/templates/` | Episode composition and aspect-ratio layouts | Render validated timeline data. |
| `src/components/` | Scientific diagrams, motion utilities, captions | Every visible state derives from the frame and props. |
| `knowledge/`, `episodes/` | Curriculum references, terminology, editorial evidence | Human-readable, agent-agnostic source of truth. |

### Proposed repository structure

```text
ai-videos/
├── PLAN.md
├── AGENTS.md
├── README.md
├── package.json / package-lock.json
├── remotion.config.ts / tsconfig.json
├── .agents/skills/                 # official Remotion + custom SKILL.md files
├── config/
│   ├── channel.json
│   ├── visual-theme.json
│   └── voice.json
├── knowledge/
│   ├── curriculum/                 # documented mappings, not copied textbooks
│   ├── sources/                    # vetted source registry and usage notes
│   └── terminology/                # Vietnamese terms and spoken overrides
├── episodes/001-moon-orbit/
│   ├── brief.json / research.md / sources.json / hooks.json
│   ├── script.json / storyboard.json / timeline.json
│   ├── assets.json / metadata.json / review.md
│   ├── state.json                  # stage status, input/output hashes
│   └── approvals.json              # approval evidence bound to artifact hashes
├── src/
│   ├── index.ts / Root.tsx
│   ├── compositions/ / templates/
│   ├── components/{science,motion,captions}/
│   └── lib/{schemas,pipeline,audio,science}/
├── scripts/
├── services/tts/                   # adapter, pyproject.toml, uv.lock, .venv ignored
├── public/
│   ├── fonts/                     # local font files and license
│   └── episodes/001-moon-orbit/    # generated render-accessible audio/assets
├── tests/
└── out/001-moon-orbit/             # frames, drafts, final MP4/SRT, QA reports
```

Do not create a nested `science-video-factory` application under the existing project. Keep large generated media, environments, downloaded models, and caches out of Git. Commit editorial artifacts, source references, schemas, code, configuration, approvals, and lockfiles; document regeneration paths for ignored outputs.

## 5. Dependencies and version policy

| When | Dependency | Why / constraint |
| --- | --- | --- |
| Phase 2 | `react`, `react-dom`, `remotion`, `@remotion/cli` | Minimal composition and Studio runtime. Start with stable React 19 if the chosen template and full peer dependency set accept it. |
| Phase 2 | `typescript`, `tsx`, React/Node types, template lint tooling | Typed CLI and rendering code. Prefer stable compiler versions over upstream monorepo beta tooling. |
| Phase 2 | `zod` | Validate every episode boundary; use the stable major compatible with any selected Remotion schema tooling. |
| Phase 3 | Python 3.13, `vieneu`, its required audio/ONNX packages | Separate uv project and lockfile; pin the working SDK and model revision after a short inference test. No CUDA or PyTorch extras by default. |
| Phase 3–4 | Existing `ffmpeg`, `ffprobe` | Inspect actual audio/video and run media QA; invoke with argument arrays instead of shell interpolation. |
| Phase 4 | `three`, `@react-three/fiber`, `@remotion/three`, `@types/three` | Add for the actual Earth–Moon scene. React 19 pairs with Fiber 9; React 18 pairs with Fiber 8. [Official pairing guidance](https://r3f.docs.pmnd.rs/getting-started/introduction). |
| Phase 4, if used by preview script | `@remotion/renderer`, `@remotion/bundler` | Programmatic frame batches and render error reporting. Add only if the CLI is insufficient; match the exact Remotion version. |
| Optional later | Local speech alignment / recognition | Only if manually checked phrase clips cannot deliver suitable subtitles; do not add Whisper/PyTorch by default. |

Use the latest suitable **published stable** packages at implementation time, verify engines and peers, then pin and lock the resolved versions. Record external tools and model revisions in a production manifest. Main-branch package versions are research evidence, not a dependency lockfile.

The official [Three integration](https://www.remotion.dev/docs/three) documents `ThreeCanvas` and `angle` rendering configuration. Test this on the local headless browser before committing to 3D effects. Avoid unneeded Drei helpers, postprocessing, texture downloads, UI frameworks, stock-media SDKs, and generative-video providers.

### Verified command forms, for future execution

Official documentation currently shows `npx create-video@latest --yes --blank my-video`, followed by `npx remotion skills add`. Because this workspace will already contain `PLAN.md`, scaffold into a temporary directory after approval and bring the needed template files into the root without overwriting the plan. Review generated scripts, then pin dependencies. [Project creation](https://www.remotion.dev/docs).

After the project exists, the installer is `npx remotion skills add`; the documented standalone alternative is `npx skills add remotion-dev/skills`. Choose project-local `.agents/skills` placement and inspect what the actual installer creates. [Skills documentation](https://www.remotion.dev/docs/agents/skills).

Future rendering uses documented forms such as:

```bash
npx remotion studio
npx remotion still src/index.ts MoonOrbitVertical out/001-moon-orbit/hook.png --frame=45
npx remotion render src/index.ts MoonOrbitVertical out/001-moon-orbit/final.mp4 --codec=h264
```

`MoonOrbitVertical` and the entry point are proposed project names; they do not exist yet. Wrapper commands must supply the episode's validated props. [Still reference](https://www.remotion.dev/docs/cli/still), [render reference](https://www.remotion.dev/docs/cli/render).

For Python, use a project environment and `uv.lock`, not global pip installs. Select the discovered 3.13 interpreter explicitly and use a writable uv cache. The exact install command will follow the adapter's approved `pyproject.toml`. [uv project guidance](https://docs.astral.sh/uv/guides/projects/).

## 6. Episode artifacts and contracts

Use a schema version on structured artifacts and stable episode, scene, segment, claim, source, and asset IDs. Zod should enforce types and bounds; a second validation pass checks references between files. Do not implement these schemas during Phase 1.

| Artifact | Required content and validation |
| --- | --- |
| `brief.json` | Central question, audience, language, domain tags, curriculum mapping status, aspect ratio, 30 FPS, target duration. One central question per episode. |
| `sources.json` | Source ID, exact URL/title, organization/author when available, access date, precise section/page, usage/license notes, claim IDs. No invented bibliographic fields. |
| `research.md` | Claim ledger with source IDs, evidence, limitations, competing explanations, teaching simplifications, and fact-check disposition. Unresolved central claims block science approval. |
| `hooks.json` | At least five candidates; all seven requested evaluation dimensions, selection rationale, measured audition asset/duration, and scientific rejection reasons where relevant. |
| `script.json` | Ordered segments containing separate `displayText`, `narrationText`, `subtitleText`, claim IDs, pronunciation overrides, and pause intent. No greetings or opening branding. |
| `storyboard.json` | Scene IDs, segment references, learning purpose, visual actions, camera/layout, annotations, simplification labels, provisional timing, and asset requirements. |
| `timeline.json` | Measured clip durations, audio offsets, integer scene/frame ranges, captions, silence/gap intervals, output dimensions/FPS, total duration, and source hashes. No finalized timeline without real audio. |
| `assets.json` | Relative path, media type, checksum, provenance/license, generation settings, sample rate or dimensions, measured duration, and owning segment/scene. Check existence and reject paths outside allowed asset roots. |
| `metadata.json` | Original Vietnamese title options, description, source credits, tags, thumbnail brief/asset, output format, manual publishing checklist. No upload tokens or automatic posting. |
| `state.json` | Per-stage `pending`, `ready`, `running`, `completed`, `failed`, or `stale`, input/output hashes, tool versions, failure reason, and last successful outputs. Approval is tracked separately. |
| `approvals.json` | Gate, reviewer, timestamp, exact artifact hashes, decision, and review evidence. Agent self-review cannot impersonate human approval. |
| `review.md` + generated QA JSON | Test evidence, preview paths/frame numbers, scientific/voice/visual verdicts, unresolved issues, and final artifact checksum. Explicit `not reviewed` is distinct from a pass. |

Cross-file invariants include: unique IDs; every scientific claim referenced by the script has evidence; every selected hook exists; segment/scene/asset references resolve; captions stay within measured speech intervals; scene frames cover the timeline without accidental gaps; no missing media; all three approval records refer to the current artifacts.

## 7. Research and educational workflow

Organize the knowledge index by Physics, Chemistry, Biology, Earth and Space, and Energy/Environment, with grade 6–9 tags. Store concept descriptions and references, not a scraped textbook corpus.

- **Vietnamese curriculum:** Use the official programme and the actual textbook series/edition used for an episode. An indexed [MOET general-programme PDF](https://moet.gov.vn/content/tintuc/Lists/News/Attachments/8421/chuong-trinh-tong-the-ctgdpt-2018.pdf) was found, but direct retrieval failed. Exact Khoa học tự nhiên subject outcomes, textbook chapters/pages, and grade assignments remain to be verified. Do not invent them. Mark orbital mechanics as an extension if the chosen grade-level programme does not formally cover it.
- **Pilot evidence:** [NASA Space Place: gravity](https://spaceplace.nasa.gov/what-is-gravity/en/) was readable and supports gravity's role in lunar orbit. [Smithsonian: gravity in orbit](https://howthingsfly.si.edu/flight-dynamics/gravity-orbit) explains orbital motion and falling. Use a claim-by-claim ledger in Phase 4, not just a list of homepages.
- **PhET:** [Gravity and Orbits](https://phet.colorado.edu/en/simulations/gravity-and-orbits) is reachable, but the interactive simulation was not exercised. Use it as an explanatory cross-check, not an embedded runtime dependency.
- **Additional pilot reference:** The [Night Sky Network activity PDF](https://nightsky.jpl.nasa.gov/media/documents/resources/BHMoonFallGravity.pdf) is readable. It is credited to the Astronomical Society of the Pacific, hosted by NASA; do not misattribute its authorship. Its fabric analogy is not the proposed animation model.
- **Broader catalog:** [Science Buddies](https://www.sciencebuddies.org/science-fair-projects/science-projects) was readable. [Khan Academy](https://www.khanacademy.org/science) and [CK-12](https://www.ck12.org/student/) were reachable but exposed no readable content to this tool. The attempted OpenStax chapter URL failed; locate and read the correct chapter through its official catalog before citing it in an episode. These are candidates, not verified pilot claim references.

For each important claim: read the source, record its precise supporting passage/section in notes, distinguish fact from teaching model, and seek a second reliable reference when ambiguity matters. Independently check the explanation and each visual relationship. Automated schema checks verify the presence of citations, not the scientific truth of a claim. Human science/script approval remains mandatory.

Textbook access, edition choice, and permitted reuse are unresolved inputs for exact curriculum mapping. They need not prevent building the technical foundation, but must be settled before claiming textbook alignment for a final episode.

## 8. Narration, normalization, and timing

### TTS boundary

Expose a TypeScript provider interface with `synthesize` and provider/version identity. A request contains the segment ID, normalized Vietnamese text, voice preset, model revision, inference settings, and output path. The Python adapter writes a WAV and a small result JSON containing format and sample count. FFprobe independently checks the produced file; disagreement is an error.

Keep the Python model loaded for a batch of episode segments through one process. Do not spawn a model load per sentence. Select one narrator after listening to a short science passage; persist the preset ID and settings in `config/voice.json`. Built-in voices are the initial choice. Reference-voice consent/provenance is needed only if voice cloning is introduced.

Current upstream usage exposes the `Vieneu` SDK; its exact API must be verified against the pinned installed version rather than copied from an older blog. The proposed abstraction must not promise native word timestamps, SSML, controllable emotional style, or exact reproducible speech unless the selected backend actually supports them.

### Vietnamese scientific normalizer

Use deterministic, contextual rules plus explicit per-segment overrides. Never rewrite display or subtitle text just because speech needs expansion.

| Input example | Proposed narration form / policy |
| --- | --- |
| `H₂O` | `nước` when referring to water; formula spelling only when the formula itself is being taught. |
| `CO₂` | `khí carbon dioxide`, with an approved pronunciation override if needed. |
| `NaCl` | `sodium chloride`; review terminology against the chosen curriculum edition. |
| `20 Hz` | `hai mươi héc` |
| `100°C` | `một trăm độ C` |
| `3 × 10⁸ m/s` | `ba nhân mười mũ tám mét trên giây` |

Handle longest expressions first; Unicode subscripts/superscripts, decimal commas, units, and symbol boundaries need targeted tests. Unknown or ambiguous expressions should request an editorial override instead of being silently guessed.

### Audio-driven timeline

1. Draft natural Vietnamese phrases, normally a few seconds each, with separate visual and subtitle text.
2. Generate and cache short hook auditions; a candidate is eligible only if the actual spoken hook finishes within 3.0 seconds, including its chosen opening pause. Select the best eligible hook using curiosity, surprise, clarity, engagement, visual potential, accuracy, and natural delivery. Do not speed up an overlong hook just to pass.
3. Generate the approved narration as phrase clips. Measure all clip sample counts/durations. Listen for missing words, pronunciation, unnatural joins, and pace before final timing.
4. Assemble clips and explicit pauses at sample precision. Prefer a single assembled narration track to avoid per-clip frame-rounding drift. Record absolute phrase offsets from this track.
5. Derive scene frame boundaries from cumulative absolute times at 30 FPS; ensure each boundary is rounded once. The composition length includes any intended final visual hold. [Dynamic metadata support](https://www.remotion.dev/docs/calculate-metadata).
6. Use one or two short caption lines for a phrase, anchored to its measured interval. Do not invent word timings by dividing clip duration by character count. For long phrases, regenerate shorter clips or manually align verified cues. No karaoke word highlighting in the first milestone.
7. Audition the assembled track, verify caption cue boundaries by listening, then update visual cue points to speech. Export UTF-8 SRT alongside burned-in captions.

Cache by a hash of normalized text, voice/preset or reference checksum, provider and model revision, supported generation parameters/seed, normalizer version, and output settings. Preserve actual generated audio as the reproducible input; a fixed seed alone does not guarantee identical TTS. Asset checksum and FFprobe validation must pass before a cache hit is reused.

If the pilot runs substantially outside the proposed **55–70 second** review range, edit the script and regenerate affected clips. This is an editorial acceptance range, not permission to cut off speech or stretch it unnaturally.

## 9. Visual system and pilot scope

### Visual direction

Use deep navy `#071426`, cyan `#38D9ED`, warm yellow `#FFD166`, and near-white `#F3F7FC` as proposed tokens. Keep science diagrams legible, with strong contrast and limited on-screen prose. Source colors must never be the only way to distinguish force and velocity: add arrow styles and short labels.

Use original vector geometry, controlled camera motion, smooth explanatory transitions, and a bundled Vietnamese font. No opening logo, image slideshow, random particles, or AI-generated scientific diagram. Plan a meaningful reveal or movement every roughly 2–4 seconds while allowing difficult explanations room to breathe.

Provide a layout configuration for **1080×1920** and **1920×1080**, both **30 FPS**. The vertical pilot is the first final deliverable; the horizontal layout gets representative frame checks, not a promised second complete edit. Captions and diagram annotations reflow per aspect ratio rather than being cropped.

For the initial vertical design, reserve approximately 8% side margins, 10% top, and 20% bottom for essential text. These are conservative project defaults, not verified permanent YouTube/TikTok UI specifications. Review with an overlay at phone scale and adjust before publishing.

### Pilot narrative plan — not an approved script

Central question: **“Vì sao Mặt Trăng không rơi xuống Trái Đất?”**

| Provisional time | Explanatory beat | Required visuals |
| --- | --- | --- |
| 0–3 s | Winning short question, selected from at least five measured candidates | Moon and an unexpected downward-motion cue; no greeting. |
| 3–10 s | Establish the apparent contradiction: apples fall, Moon stays in orbit | Falling apple, cut to Earth and Moon. |
| 10–23 s | A sideways launch travels farther before reaching the ground | Projectile trajectories; transition from local ground to curved Earth. |
| 23–38 s | Reveal inward acceleration together with sideways motion | Inward gravitational force arrow, tangent velocity arrow, animated orbit. |
| 38–52 s | Explain continuous free fall around Earth | Trace the Moon's changing path; compare with a clearly labeled no-gravity counterfactual. |
| 52–60 s | Deliver the answer in plain Vietnamese | Stable orbit and concise visual recap; optional related question. |

These intervals are storyboard intent only. Final timing follows the narration.

### Scientific model and reusable components

Build only `FallingApple`, `ProjectileMotion`, `ForceVector`, and `OrbitModel`, plus shared caption/motion utilities. The Earth–Moon 3D scene can be an internal view of `OrbitModel`; no general solar-system framework is needed.

- Keep the authoritative position/velocity model independent of React and reuse it in SVG and 3D views.
- Use local constant-gravity projectile motion only near the surface and label that approximation. For trajectories around curved Earth, use a fixed-step inverse-square gravity model with precomputed, deterministically indexed samples; stop trajectories at surface contact. Test timestep convergence and a circular-orbit reference. Do not draw a decorative parabola all the way around Earth.
- A circular-orbit teaching model may use an analytic solution with `v = sqrt(GM/r)` and angular rate `sqrt(GM/r³)`. Label it as simplified; the real lunar orbit is not a perfect fixed circle. Choose model-space parameters consistently, then map them to screen space without changing force direction.
- Gravity points inward. Velocity is tangent to the circular orbit. Do not show an outward balancing force in the chosen inertial-frame explanation, or imply that velocity is a force. “Không có trọng lực” must be a labeled counterfactual with straight-line motion, not a statement about actual space.
- Earth-fixed center, compressed distance, enlarged Moon, and sped-up motion are teaching choices. Display **“Mô hình đơn giản — không theo tỉ lệ”** where relevant. Document that barycentric motion and other gravitational influences are omitted.
- Drive motion from `useCurrentFrame()` and FPS, including camera movement. No wall-clock timers, state accumulated by a real-time `useFrame` loop, or unseeded randomness. Rendering frame 900 directly must match reaching it through playback.
- Use `ThreeCanvas` for 3D and keep physics identical across views. Test headless WebGL early; report a blocker if the required 3D path fails. A clearly labeled SVG fallback can preserve preview work without being presented as completed 3D integration.

## 10. Stage reruns and human approvals

Use stage-specific input hashes and output manifests. A changed artifact marks dependent stages stale; it does not overwrite unrelated editorial work or regenerate all assets. Write generated files atomically, preserve last successful outputs on failure, and prevent two CLI mutations of the same episode with a simple process lock.

Examples:

- Changing subtitle punctuation reruns captions/review/render; unchanged narration audio remains valid.
- Changing narrated wording regenerates that clip, reassembles audio, recalculates timing, and invalidates affected approvals and downstream outputs.
- Changing only the palette reruns visuals/review/render; it does not rerun research or TTS.
- A source correction revisits dependent claims/script and the science approval. A model or voice version change invalidates affected speech cache keys.

**Gate 1:** A human approves research and script, including evidence and the selected hook. Hook auditions may occur in the editorial cycle; full episode narration waits for this gate.

**Gate 2:** A human approves the storyboard, model limitations, and visual direction. Final timing is still audio-derived; material changes to that direction require renewed approval.

**Gate 3:** A human approves the actual final video checksum after scientific, narration, visual, and technical review. A successful render never implies this approval. No CLI publishes the video.

## 11. Quality checks and their limits

| Check | Automated evidence | Required human judgment / acceptance |
| --- | --- | --- |
| Scientific accuracy | Claim IDs resolve to sources; physical invariants and vector tests pass | Read evidence and review simplifications. Citation existence alone is insufficient. |
| Hook | At least five candidates; chosen recorded hook ≤3.0 s | Natural speech, honest curiosity, clear promise. |
| Vietnamese text | Terminology rules, Unicode, accidental duplicate words, numbers/units, unresolved overrides | Spelling, idiom, age appropriateness, scientific pronunciation. Do not claim a complete Vietnamese spellchecker. |
| Narration | Valid decodable files, nonzero duration, no missing segments, silence/peak statistics | Listen to the entire assembled narration for dropped words, glitches, joins, and tone. |
| Audio clipping | FFmpeg peak / clipping analysis, no full-scale clipped runs; propose final true peak ≤−1 dBTP | Listen for distortion and confirm comfortable loudness; use about −16 LUFS as a starting mix target, not a platform rule. Recheck after encoding. |
| Captions | Ordered cues, no overlaps unless intentional, text fits, cues inside measured segment bounds | Listen against cue starts/ends; target ≤100 ms error on inspected boundaries. Do not claim verified word alignment. |
| Assets | Paths, checksums, dimensions, formats, and provenance all resolve | Reuse rights and scientific suitability. |
| Overflow / safe areas | Bounding-box checks on designated text elements and layout overlays | Inspect Vietnamese diacritics, wraps, arrows, and mobile UI clearance. Canvas/occlusion need visual inspection. |
| Blank / broken frames | Render errors, missing sequences, black/freeze detection reports | Dark navy backgrounds and purposeful holds can trigger false positives; inspect flagged intervals. |
| Continuity | Frame-order independence tests; sample adjacent frames around transitions | Review full-motion playback for jumps, labels flickering, abrupt cuts, and confusing camera changes. |
| Output media | FFprobe: exact dimensions, 30 FPS, H.264/AAC, duration, stream presence; decode full final file | Watch the exported MP4 and confirm complete ending and readable phone-scale captions. |

Preview evidence should include frame 0, the hook payoff, each scene midpoint, frames immediately before/after transitions, longest subtitle lines, vector-heavy moments, and the last frame. A contact sheet helps, but full-motion and full-audio review are still required. Record inspected frame numbers and actual verdicts; if inspection tools are unavailable, leave visual review **not reviewed** and block final approval.

Target tests should exercise failure cases: invalid artifact references, a measured hook over three seconds, cache invalidation, cumulative timing drift, malformed scientific units, missing clips, incorrect vector directions, physics convergence, and nonsequential frame rendering. Avoid snapshot tests that merely mirror the implementation. The integration milestone must generate real short speech and render real frames; mocks cannot substitute for those checks.

## 12. Implementation milestones after approval

### Phase 2 — minimal foundation

1. Initialize Git and the minimal TypeScript/React Remotion scaffold without overwriting `PLAN.md`.
2. Resolve/pin dependencies, install official Remotion skills locally, record provenance and terms, and create primary `AGENTS.md` / concise README.
3. Establish color, type, caption, and aspect-ratio tokens; bundle a licensed Vietnamese font.
4. Implement Zod schemas, cross-file validation, episode status, and hash-bound approval records.
5. Create an empty but valid pilot workspace and a small visual test composition.

**Exit evidence:** clean dependency/peer resolution; TypeScript and lint checks pass; invalid episode artifacts are rejected; Studio opens; real vertical and horizontal sample frames show Vietnamese diacritics correctly. No finished episode is implied.

**Initial scripts:** `dev`, `typecheck`, `lint`, `test`, `episode:create`, `episode:validate`, `episode:status`. Research/script generation commands are not needed yet.

### Phase 3 — prove local narration and measured timing

1. Create the isolated Python 3.13 adapter environment; pin VieNeu and selected v3 Turbo model revision.
2. Verify licenses/provenance for the actual downloaded model/codec/voice assets; measure installation footprint and inference behavior locally.
3. Generate and audition a short Vietnamese scientific passage with a preset voice; record sample rate, duration, runtime, and pronunciation issues.
4. Implement normalizer overrides, provider interface, audio caching, phrase batching, FFprobe checks, track assembly, caption cues, and timeline generation.
5. Exercise hook auditions and a short render with real narration before writing the full episode visuals.

**Exit evidence:** intelligible local WAV generated without paid APIs; identical cached input avoids inference; changing text/voice/model invalidates cache; durations come from real files; a short audio/caption composition renders and plays in sync. A failed local TTS test is a reported blocker, not a silent provider substitution.

**Add scripts:** `episode:voice`, `episode:timeline`.

### Phase 4A — approve pilot content and storyboard

1. Verify exact curriculum references and build `sources.json` / the claim ledger.
2. Produce at least five scored hook candidates and measured auditions; write original Vietnamese script segments.
3. Obtain science/script approval, then produce the timestamped provisional storyboard and obtain visual-direction approval.

**Exit evidence:** two recorded human approvals for current content and storyboard; no unresolved central scientific claim; selected spoken hook ≤3 seconds.

### Phase 4B — produce and review the pilot

1. Generate full narration, audition it, and finalize measured timing/captions.
2. Implement only the pilot science components and the headless-tested Earth–Moon 3D view.
3. Render representative frames and a low-cost draft; inspect science, layout, narration, and transitions. Fix identified problems and invalidate approvals when relevant inputs change.
4. Render the final 1080×1920, 30 FPS MP4; export SRT, thumbnail, source credits, and metadata. Inspect and decode the actual final output.
5. Present the exact final artifact for human approval. Stop before manual publishing.

**Exit evidence:** the requested apple, Earth/Moon, trajectories, force/velocity vectors, and orbital motion appear; speech and captions are synchronized; the promised answer is delivered; technical checks pass; scientific/narration/visual reviews contain real evidence; a human approves the final video hash. Approximately 60 seconds, with 55–70 seconds as the initial review range.

**Add scripts:** `episode:preview`, `episode:review`, `episode:render`. `review` generates a report; it never fabricates a human verdict. Render produces a reviewable artifact even before final publication approval.

### Phase 5 — extract reusable practice after one successful pilot

1. Refine components, configuration, schemas, and CLI boundaries from actual pilot use.
2. Complete the twelve custom agent skills listed below; extract workflows that were exercised rather than inventing an orchestration system.
3. Add topic discovery and agent-assisted research/script entry points only when the pilot handoffs are stable.
4. Confirm the pipeline works on a second topic before expanding the scientific component catalog.

**Exit evidence:** a second episode reuses the workflow/components; rerunning one changed stage preserves unrelated artifacts; no automatic publishing or paid API dependency has appeared.

### Custom skill roadmap

The first Phase 2 skills may be concise, evolving instructions; finish and validate them against the actual production workflow by Phase 5. Each uses `SKILL.md` with purpose, inputs, outputs, workflow, quality criteria, common failures, and an example.

| Skill | Main handoff |
| --- | --- |
| `science-topic-discovery` | Curiosity-led questions, domain/curriculum tags, feasibility and evidence leads. |
| `science-research` | Precise sources and claim ledger. |
| `science-fact-check` | Verified claims, corrections, simplification warnings, unresolved evidence. |
| `hook-generation` | ≥5 scored candidates, measured auditions, justified selection. |
| `vietnamese-scriptwriting` | Original display/narration/subtitle fields and pronunciation notes. |
| `storyboard-generation` | Visual purpose, provisional times, scene/segment mapping. |
| `science-animation` | Deterministic, labeled, physically checked scenes. |
| `vietnamese-voiceover` | Cached, auditioned local speech and provider/model provenance. |
| `subtitle-generation` | Measured phrase cues, reviewed Vietnamese text, SRT. |
| `video-rendering` | Repeatable previews/final output with versioned settings. |
| `video-quality-review` | Automated results plus honest human/visual inspection status. |
| `publishing-metadata` | Thumbnail, original titles, description, source credits, manual handoff. |

`AGENTS.md` will remain the single primary instruction file for Codex, Claude Code, and Cursor. Do not duplicate full instruction bodies across agent-specific files. No complex multi-agent production orchestration is planned.

## 13. Risks, decisions, and unresolved assumptions

| Risk / uncertainty | Decision and resolution point |
| --- | --- |
| Remotion free-license eligibility depends on the operating entity | Evaluation can proceed under the documented evaluation terms. Establish eligibility before production use; no paid license purchase is authorized by this plan. |
| Official skills redistribution terms not independently established | Inspect installer output/provenance and resolve upstream terms before redistribution; retain a clear record instead of assuming a license. |
| Shell network/DNS and cache permissions | Test dependency/model downloads in the implementation environment. Use writable caches; report access failures precisely. Phase 1 web access is not proof downloads will work. |
| VieNeu source/docs evolve quickly | Pin SDK/model revisions. Use current local v3 ONNX; exclude proprietary v4 and avoid old CUDA/GGUF instructions by default. |
| ARM wheels, memory use, model size, inference quality/speed | Phase 3 smoke test is the first integration gate. No local performance numbers are promised. Limit simultaneous rendering/inference and measure disk growth. |
| React/Fiber/Remotion peer mismatches | Verify React 19/Fiber 9 or a compatible stable alternative; match all Remotion package versions; reject alpha Fiber 10 for this pilot. |
| Headless browser/WebGL differences | Render a real 3D sample early with documented settings, then nonconsecutive frames. Browser app presence is insufficient evidence. |
| TTS lacks usable word timestamps / long clips drift | Phrase-based synthesis and measured track offsets; manual cue review. Add alignment tools only if this fails editorial needs. |
| Scientific simplification becomes misinformation | Separate physical coordinates from layout; label scale/time/model assumptions; review the script and visual vectors together. |
| Exact textbook alignment unverified | Record series, edition, chapter/page, and official learning outcome before claiming alignment. Broad domain tags remain provisional. |
| Short-form platform UI obscures content | Treat safe zones as adjustable design defaults; inspect phone-scale previews and the final publishing preview. |
| Automated QA produces false confidence | Mechanical checks and review verdicts stay separate. No automatic science, narration, or visual approval. |
| Upstream license obligations grow through copied frameworks | Use Remotion/VieNeu packages deliberately; do not import OpenMontage/Zulgo source or install Manim in the pilot. |
| Scope expands into a general media platform | Complete the Moon episode first. Keep a single CLI project, local artifacts, three human gates, and manual publishing. |

The user approved proceeding through the remaining phases on 9 December 2026. The initial implementation follows this architecture; production review decisions are recorded separately from implementation authorization.

## 14. Execution record

- Phase 2: Remotion 4.0.549, React 19, TypeScript, Zod, Three.js/Fiber and matching Remotion packages installed. Git, repository instructions, local fonts, configuration and artifact validation created.
- Phase 3: Local VieNeu 3.8.7 ONNX/CPU synthesis works with pinned v3 Turbo/codec revisions. WAV caching, measured phrase timing, assembly, loudness processing and SRT generation are implemented. A cache-only rerun reused all 25 hook/narration jobs.
- Phase 4: The user approved the initial science/script and storyboard. A 1080×1920, 30 FPS H.264/AAC pilot was rendered at 68.139 seconds. The full file decoded successfully; true peak measured −1.4 dBFS. The user requested a more natural hook and a less sleepy narrator, so that version remains unapproved.
- Phase 5: The pilot's SVG/3D components, provider boundary, stage hashes, CLI handoffs and twelve validated custom skills were extracted. This proves the first episode workflow, not a finished library for every science subject or a second fully produced episode.
- Revision 2 completed: user selected “Mặt Trăng vẫn rơi. Sao chưa chạm đất?” and Trúc Ly. The final encoded video is 59.051 s at 1080×1920/30 FPS; true peak −1.5 dBFS, with all technical checks passing. Revised source/encoded frames and the thumbnail were inspected. Version 1 is archived by checksum. Final human review and manual publishing remain separate.

### Episode 006 — sound, echo and absorption draft

User requested production after research. Added seven read science/education sources, nine claim mappings, five measured hook candidates, 36 separate Vietnamese phrases and 10 original frame-driven SVG scenes. Trúc Ly/VieNeu originals and settings retained. The user rejected the synthetic impulse as a hand clap; replaced it with the public HQ preview of Single Clap by G.M_Isaac (Freesound 860150, CC0), retaining source/checksum and synthetic v0. The same recorded direct sound is used for all A/B conditions; illustrative reflected taps remain explicitly labelled. Timeline 2916 frames / 30 FPS; encoded draft 97.216 seconds, 1080x1920 H.264/AAC, true peak -1.4 dBFS. Typecheck, lint, existing checks, focused particle/path/audio checks, 78 previews, 61 caption layout checks with zero overflow, frame-order reproducibility and full decode pass. Inspected 27 encoded representative frames and cover; six encoded demo correlations exceed 0.99943, with no black/freeze warnings. Full continuous listening/playback and all three human gates remain pending. Delivery: out/006-sound-echo/draft-vertical.mp4.

Episode 006 revision 2: user requested a Three.js model. Replaced all ten visual scenes with frame-driven ThreeCanvas geometry: a cutaway room, speaker/listener, folded curtain, woven rug and upholstered sofa, a longitudinal air-element volume and fibrous-material closeup. Plane-image ray paths pass angle/room-bound checks; A/B camera is fixed. Narration, recorded clap sources and all 36 measured captions are unchanged. Corrected a three-pixel CSS-gradient rounding discrepancy by using a solid background; room and cross-scene particle frame repeats now match exactly. Typecheck, lint, existing checks, focused 3D checks, 78 previews, zero caption overflow, full decode and encoded audio checks pass. Inspected 27 encoded representative frames and 3D cover; no black/freeze warnings, true peak -1.4 dBFS. The encoded draft is 97.216 s at 1080x1920/30 FPS. V1 editorial/evidence and MP4 checksum archive are retained. Full playback/listening and all human gates remain pending. Delivery: out/006-sound-echo/draft-sound-3d-v2.mp4.

### Episode 007 — follow-up to Moon orbit, 11 December 2026

User requested a separate follow-up explaining the origin of the Moon’s existing orbital motion. Added five read science/education sources, six claim mappings, five measured hooks, 31 measured VieNeu/Trúc Ly phrase captions and nine deterministic SVG scenes. The labelled giant-impact/disk-accretion schematic keeps material moving while it coalesces; a controlled no-force/gravity comparison uses matching initial conditions. Explicitly separates the formation hypothesis from orbital mechanics and notes later orbital evolution. Episode 001 is preserved. Typecheck, lint, existing checks, episode validation and 8,817 focused geometry/finite-state checks pass. 69 preview frames, 54 layout checks with zero overflow and exact frame-order repeat pass. Inspected 16 encoded representative frames, a 12-frame formation filmstrip and cover. H.264/AAC 1080×1920/30 FPS, 81.877 s, full decode passes, true peak −1.4 dBFS, no black/freeze warnings. Full continuous playback/listening and the three human gates remain pending. Draft: out/007-moon-origin/draft-vertical.mp4.

Episode 007 revision 2: user requested explicit retention of ejecta by gravity, orbiting fragments with different speeds that gradually gather, deletion of the ending slogan and removal of burned-in narration captions. Replaced Cartesian gathering with prograde polar arcs outside the planet, added a labelled no-gravity debris comparison, regenerated five local Trúc Ly phrase clips (other clips preserved), kept measured subtitle data/SRT separately. 35 phrases, 11 scenes, 2,923 frames; encoded 97.451 s. Typecheck, lint, existing checks, episode validation and 91,512 focused particle/chord states pass. 81 previews and frame-order repeat pass. Inspected 17 encoded representative frames, 12-frame accretion strip, 8-frame retention strip, two diagnostic frames and thumbnail. Full decode passes, true peak −1.5 dBFS; two small-motion/static-teaching freeze flags inspected, no black warnings. Original v1 and intermediate renders preserved by checksum. Full continuous listening/playback and human gates remain pending. Delivery: out/007-moon-origin/draft-moon-origin-v2.mp4.

Episode 007 revision 3: user requested a balanced vertical layout after removing captions. Removed brand/follow-up header, numbered chapter/category row and progress indicator; uniformly enlarged orbital diagrams, centered the lower takeaway and moved model notes near the bottom. Cover simplified too. Scientific diagram/model sources, measured timeline and narration bytes match v2. Typecheck/lint, 81 preview frames, exact frame-order repeat and full decode pass. Inspected 17 encoded representative frames, eight retention-strip frames, two diagnostic frames and cover. Encoded 97.451 s, true peak −1.5 dBFS; same small-motion/static-teaching freeze flags inspected, no black warnings. Full continuous playback/listening and human approval remain pending. Delivery: out/007-moon-origin/draft-moon-origin-v3.mp4.

### TikTok layout research and reusable skill — 11 December 2026

User requested primary-source layout research and a skill ensuring critical content fits TikTok's safe zone. Downloaded and inspected official standard/anchor LTR archives from TikTok's Auction In-Feed page, recorded checksums and sampled actual standard-template boundary pixels. Added .agents/skills/tiktok-safe-zone with sourced stepped 1080×1920 profile, explicitly local 24 px padding, a dependency-light Python/FFmpeg overlay and bounds checker, and measurement/coverage rules. Distinguishes the official ad mask from its conservative organic-use proxy; anchors/TopView/RTL and variable live-app UI need matching evidence. Linked from AGENTS and animation/render/review skills. Skill schema validation and focused geometric/CLI checks pass. Current episode 007 v3 baseline fails the proxy: top headline and lower takeaway/model note are outside the mask. Saved actual encoded-frame overlay and report, without changing the video. No live-app verification or publication claimed.
