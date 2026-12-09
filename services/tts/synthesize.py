"""Batch local Vietnamese synthesis. Requests/results are JSON; progress is stderr."""
import hashlib
import json
import os
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
os.environ.setdefault("HF_HOME", str(ROOT / ".cache/huggingface"))
os.environ["HF_HUB_OFFLINE"] = "1"
os.environ.setdefault("NUMBA_CACHE_DIR", str(ROOT / ".cache/numba"))

import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
from vieneu import Vieneu  # noqa: E402


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    request = json.loads(Path(sys.argv[1]).read_text())
    response_path = Path(sys.argv[2])
    lock = json.loads((ROOT / "services/tts/models.lock.json").read_text())
    hub = Path(os.environ["HF_HOME"]) / "hub"
    model = lock["models"][0]
    backbone = hub / ("models--" + model["repo"].replace("/", "--")) / "snapshots" / model["revision"]
    codec = lock["models"][1]
    codec_root = hub / ("models--" + codec["repo"].replace("/", "--"))
    if (codec_root / "refs/main").read_text().strip() != codec["revision"]:
        raise RuntimeError("Codec cache revision differs from models.lock.json; restore the pinned cache.")

    output_root = (ROOT / request["outputDirectory"]).resolve()
    if not output_root.is_relative_to(ROOT / "public"):
        raise ValueError("Audio outputs must stay under public/.")
    output_root.mkdir(parents=True, exist_ok=True)
    generated = []
    tts = None
    for item in request["items"]:
        voice = item.get("voice") or request["voice"]
        identity = {"text": item["text"], "voice": voice, "provider": "vieneu-3.8.7", "models": lock,
                    "backend": "onnx", "precision": "fp32", "temperature": 0.7,
                    "seed": 42, "normalizerVersion": request.get("normalizerVersion", 1)}
        key = hashlib.sha256(json.dumps(identity, sort_keys=True, ensure_ascii=False).encode()).hexdigest()
        target = output_root / f"{key[:24]}.wav"
        sidecar = target.with_suffix(".json")
        cached = False
        if target.exists() and sidecar.exists():
            saved = json.loads(sidecar.read_text())
            cached = saved.get("cacheKey") == key and saved.get("sha256") == digest(target)
        started = time.monotonic()
        if not cached:
            if tts is None:
                print("Loading pinned VieNeu v3 Turbo ONNX CPU model", file=sys.stderr, flush=True)
                tts = Vieneu(backend="onnx", device="cpu", precision="fp32", threads=4,
                             backbone_repo=str(backbone), onnx_dir=str(backbone / "onnx_update"))
            np.random.seed(42)
            wav = np.asarray(tts.infer(item["text"], voice=voice, temperature=0.7,
                                      apply_watermark=False), dtype=np.float32)
            if wav.ndim != 1 or not len(wav) or not np.all(np.isfinite(wav)):
                raise RuntimeError(f"Invalid generated waveform: {item['id']}")
            # Trim only quiet edges; preserve all internal pauses and 50 ms handles.
            active = np.flatnonzero(np.abs(wav) > 0.003)
            if not len(active):
                raise RuntimeError(f"Silent generated waveform: {item['id']}")
            pad = int(0.05 * tts.sample_rate)
            wav = wav[max(0, int(active[0]) - pad):min(len(wav), int(active[-1]) + pad + 1)]
            peak = float(np.max(np.abs(wav)))
            if peak > 0.95:
                wav *= 0.95 / peak
            tmp = target.with_suffix(".tmp.wav")
            sf.write(tmp, wav, tts.sample_rate, subtype="PCM_24")
            tmp.replace(target)
            sidecar.write_text(json.dumps({"cacheKey": key, "sha256": digest(target), "identity": identity},
                                         ensure_ascii=False, indent=2) + "\n")
        info = sf.info(target)
        result = {"id": item["id"], "path": str(target.relative_to(ROOT / "public")),
                  "samples": info.frames, "sampleRate": info.samplerate, "durationSeconds": info.duration,
                  "sha256": digest(target), "cacheKey": key, "voice": voice,
                  "cached": cached, "generationSeconds": round(time.monotonic() - started, 3)}
        generated.append(result)
        print(json.dumps({"id": item["id"], "seconds": round(info.duration, 3), "cached": cached}),
              file=sys.stderr, flush=True)
    response_path.parent.mkdir(parents=True, exist_ok=True)
    response_path.write_text(json.dumps({"schemaVersion": 1, "provider": "vieneu", "models": lock,
                                         "items": generated}, ensure_ascii=False, indent=2) + "\n")


if __name__ == "__main__":
    main()
