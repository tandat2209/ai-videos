"""Download only the CPU graphs and record exact local model revisions."""
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
os.environ.setdefault("HF_HOME", str(ROOT / ".cache/huggingface"))
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")

from huggingface_hub import snapshot_download  # noqa: E402

manifest_path = ROOT / "services/tts/models.lock.json"
patterns_by_repo = {
    "pnnbao-ump/VieNeu-TTS-v3-Turbo": ["onnx_update/*", "voices_v3_turbo.json", "config.json", "README.md", "LICENSE*"],
    "OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX": ["*.onnx", "*.data", "*.json", "README.md", "LICENSE*"],
}


def pin_sdk_lookup(repo, revision):
    # The pinned SDK asks for the codec's main ref. This project owns its HF cache;
    # resolve that alias to the lock revision so subsequent inference stays offline.
    ref = Path(os.environ["HF_HOME"]) / "hub" / ("models--" + repo.replace("/", "--")) / "refs/main"
    ref.parent.mkdir(parents=True, exist_ok=True)
    ref.write_text(revision)


if manifest_path.exists():
    manifest = json.loads(manifest_path.read_text())
    for model in manifest["models"]:
        snapshot_download(model["repo"], revision=model["revision"], allow_patterns=patterns_by_repo[model["repo"]], max_workers=4)
        pin_sdk_lookup(model["repo"], model["revision"])
    print("Pinned model files already available", flush=True)
else:
    models = []
    requested = [
        ("pnnbao-ump/VieNeu-TTS-v3-Turbo", ["onnx_update/*", "voices_v3_turbo.json", "config.json", "README.md", "LICENSE*"]),
        ("OpenMOSS-Team/MOSS-Audio-Tokenizer-Nano-ONNX", ["*.onnx", "*.data", "*.json", "README.md", "LICENSE*"]),
    ]
    for repo, patterns in requested:
        print(f"Downloading CPU artifacts: {repo}", flush=True)
        path = Path(snapshot_download(repo, revision="main", allow_patterns=patterns, max_workers=4))
        models.append({"repo": repo, "revision": path.name, "license": "see downloaded model card"})
        pin_sdk_lookup(repo, path.name)
        print(f"Pinned {repo} at {path.name}", flush=True)
    manifest_path.write_text(json.dumps({"schemaVersion": 1, "models": models}, indent=2) + "\n")
    print("Model revisions saved to services/tts/models.lock.json", flush=True)
