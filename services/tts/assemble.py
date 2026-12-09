"""Join measured PCM clips at sample precision; report exact phrase intervals."""
import json
import sys
import subprocess
from io import BytesIO
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
request = json.loads(Path(sys.argv[1]).read_text())
chunks = []
segments = []
cursor = 0
rate = 48000
reading_rate = float(request.get("readingRate", 1.0))
if not 0.85 <= reading_rate <= 1.15:
    raise ValueError("Reading rate must remain between 0.85 and 1.15.")
for item in request["items"]:
    clip = ROOT / "public" / item["path"]
    if reading_rate == 1.0:
        audio, sr = sf.read(clip, dtype="float32")
    else:
        # Pitch-preserving editorial pace adjustment; never used to rescue an overlong hook.
        rendered = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(clip),
                                   "-af", f"atempo={reading_rate}", "-ar", str(rate), "-ac", "1",
                                   "-f", "wav", "-c:a", "pcm_s24le", "pipe:1"],
                                  capture_output=True, check=True)
        audio, sr = sf.read(BytesIO(rendered.stdout), dtype="float32")
    if sr != rate or audio.ndim != 1:
        raise ValueError("All clips must be mono at 48 kHz.")
    segments.append({"id": item["id"], "startSeconds": cursor / rate,
                     "endSeconds": (cursor + len(audio)) / rate,
                     "audioPath": item["path"], "sourceSha256": item["sha256"]})
    chunks.append(audio)
    gap = round(item["pauseAfterSeconds"] * rate)
    chunks.append(np.zeros(gap, dtype=np.float32))
    cursor += len(audio) + gap
output = ROOT / "public" / request["outputPath"]
output.parent.mkdir(parents=True, exist_ok=True)
sf.write(output, np.concatenate(chunks), rate, subtype="PCM_24")
Path(sys.argv[2]).write_text(json.dumps({"segments": segments, "samples": cursor,
                                        "sampleRate": rate, "durationSeconds": cursor / rate}, indent=2) + "\n")
