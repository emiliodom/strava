#!/usr/bin/env python3
"""Pregenera audio Piper para textos del sitio (rama tts-piper).

Uso:
  pip install piper-tts   # y ffmpeg en PATH
  python -m piper.download_voices --data-dir voces es_AR-daniela-high es_MX-claude-high
  python tools/tts_piper.py textos.json --voces-dir voces

textos.json: [{"texto": "...", "coach": "lucia"|"martin"}, ...]
Escribe assets/audio/tts/<hash>.mp3 y fusiona assets/audio/tts/manifest.json.
Idempotente: si el mp3 ya existe no resintetiza. El hash FNV-1a coincide
con assets/tts.js, así el sitio encuentra el audio por texto+voz.
"""
import argparse, json, os, subprocess, sys

VOCES = {"lucia": "es_AR-daniela-high", "martin": "es_MX-claude-high"}

def hash_tts(texto: str, coach: str) -> str:
    s = VOCES[coach] + "|" + " ".join(texto.split()).strip().lower()
    h = 0x811C9DC5
    for ch in s:
        code = ord(ch)
        h ^= code & 0xFF
        h = (h * 0x01000193) & 0xFFFFFFFF
        if code >> 8:
            h ^= code >> 8
            h = (h * 0x01000193) & 0xFFFFFFFF
    return format(h, "08x")

def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("textos")
    ap.add_argument("--voces-dir", default="voces")
    ap.add_argument("--salida", default="assets/audio/tts")
    args = ap.parse_args()
    os.makedirs(args.salida, exist_ok=True)
    manifest_path = os.path.join(args.salida, "manifest.json")
    manifest = {}
    if os.path.exists(manifest_path):
        manifest = json.load(open(manifest_path, encoding="utf-8"))
    for item in json.load(open(args.textos, encoding="utf-8")):
        texto, coach = item["texto"], item["coach"]
        h = hash_tts(texto, coach)
        mp3 = os.path.join(args.salida, h + ".mp3")
        if not os.path.exists(mp3):
            modelo = os.path.join(args.voces_dir, VOCES[coach] + ".onnx")
            wav = mp3[:-4] + ".wav"
            subprocess.run([sys.executable, "-m", "piper", "-m", modelo, "-f", wav],
                           input=texto.encode(), check=True)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav,
                            "-codec:a", "libmp3lame", "-q:a", "4", mp3], check=True)
            os.remove(wav)
        manifest[h] = {"archivo": h + ".mp3", "coach": coach, "voz": VOCES[coach]}
        print(h, coach, texto[:60])
    json.dump(manifest, open(manifest_path, "w", encoding="utf-8"),
              ensure_ascii=False, indent=1, sort_keys=True)
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
