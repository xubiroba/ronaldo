import json
import pathlib
import subprocess
import shutil
import base64

root = pathlib.Path(__file__).resolve().parent
cli = shutil.which("elevenlabs.exe") or shutil.which("elevenlabs")
if cli is None:
    raise SystemExit("Instale a CLI oficial ElevenLabs no PATH e execute elevenlabs auth login.")
for number, cue in enumerate(json.loads((root / "falas.json").read_text(encoding="utf-8-sig"))):
    target = root / "audio" / f"fala-{number}"
    if target.with_suffix(".mp3").exists():
        continue
    raw = subprocess.check_output([
        str(cli), "text-to-speech", "convert_with_timestamps", "--text", cue["text"],
        "--voice-id", "PfNyvxvnv0GkYDDAlabC", "--model-id", "eleven_v4", "--language-code", "pt",
        "--voice-settings.stability", "0.5", "--voice-settings.similarity-boost", "0.75",
        "--output-format", "mp3_44100_128", "--format", "json",
    ])
    result = json.loads(raw)
    target.with_suffix(".mp3").write_bytes(base64.b64decode(result.pop("audio_base64")))
    target.with_suffix(".json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
