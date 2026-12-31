#!/usr/bin/env python3
"""Narrador con voz humana y pausas para cualquier video de videos/<tema>/ (edge-tts + ffmpeg, gratis).

Cuando la carpeta del video NO tiene audio propio, este script crea videos/<tema>/audio.mp3:
  - Si existe videos/<tema>/script.json, usa sus lineas: texto, voice, rate, pitch y pause
    (pause = silencio despues de esa linea, en segundos).
  - Si no, lee el guion de texto: guion.txt, texto.txt o narracion.txt (cada parrafo separado por una linea en blanco).
Cada linea se sintetiza con voz neuronal (edge-tts): las comas, puntos y puntos suspensivos ya suenan con ritmo natural.
Entre lineas se agrega el silencio exacto que pide "pause" (0.6 s por defecto). Solo se recorta el silencio sobrante
en los extremos de cada linea: no se corta ninguna respiracion ni palabra.

Si YA hay audio (audio.wav, audio.mp3 o audio.m4a), NO se toca: se respeta tal cual.

Uso (desde la raiz del proyecto):
    .venv/bin/python core/narrate.py videos/<tema>
    .venv\\Scripts\\python.exe core\\narrate.py videos\\<tema>      (Windows)
"""
import asyncio
import json
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

DEFAULT_VOICE = "es-MX-JorgeNeural"   # voz masculina en espanol latino, calida
DEFAULT_RATE = "-5%"
DEFAULT_PITCH = "+0Hz"
LEAD, TAIL, PAUSE, SR = 0.40, 0.90, 0.60, 48000
AUDIOS = ("audio.wav", "audio.mp3", "audio.m4a")
TEXTOS = ("guion.txt", "texto.txt", "narracion.txt")
# Recorta solo el silencio de los extremos (deja 30 ms de aire); el interior queda intacto.
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03"


def find_audio(root: Path):
    return next((root / f for f in AUDIOS if (root / f).exists()), None)


def load_lines(root: Path):
    """Devuelve (lineas, lead, tail). Cada linea: id, text, voice, rate, pitch, pause."""
    sp = root / "script.json"
    if sp.exists():
        S = json.loads(sp.read_text(encoding="utf-8"))
        lines = []
        for i, L in enumerate(S.get("lines", [])):
            text = (L.get("text") or "").strip()
            if not text:
                continue
            lines.append({
                "id": L.get("id") or f"l{i + 1}", "text": text,
                "voice": L.get("voice") or S.get("voice") or DEFAULT_VOICE,
                "rate": L.get("rate") or S.get("rate") or DEFAULT_RATE,
                "pitch": L.get("pitch") or S.get("pitch") or DEFAULT_PITCH,
                "pause": float(L.get("pause", PAUSE)),
            })
        return lines, float(S.get("lead", LEAD)), float(S.get("tail", TAIL))
    for name in TEXTOS:
        tp = root / name
        if tp.exists():
            raw = tp.read_text(encoding="utf-8").replace("\r\n", "\n").strip()
            paras = [re.sub(r"\s+", " ", p).strip() for p in re.split(r"\n\s*\n", raw)]
            paras = [p for p in paras if p]
            lines = [{"id": f"p{i + 1}", "text": p, "voice": DEFAULT_VOICE, "rate": DEFAULT_RATE,
                      "pitch": DEFAULT_PITCH, "pause": PAUSE} for i, p in enumerate(paras)]
            return lines, LEAD, TAIL
    return [], LEAD, TAIL


async def synth(text: str, voice: str, rate: str, pitch: str, out: Path) -> None:
    """Texto -> mp3 con edge-tts (voz neuronal de Microsoft Edge, gratis). Reintenta si la red falla."""
    import edge_tts
    last = None
    for attempt in range(1, 4):
        try:
            com = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
            await com.save(str(out))
            if out.exists() and out.stat().st_size > 0:
                return
        except Exception as e:  # red caida, corte temporal del servicio...
            last = e
            await asyncio.sleep(2 * attempt)
    raise RuntimeError(f"edge-tts no pudo generar la voz: {last}")


def decode(path: Path) -> bytes:
    """mp3 -> PCM 48 kHz mono 16 bits, sin el silencio de los extremos."""
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-af", f"{TRIM},areverse,{TRIM},areverse",
         "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
        capture_output=True, check=True)
    return r.stdout


def main() -> None:
    if not sys.argv[1:]:
        print(__doc__)
        sys.exit(2)
    root = Path(sys.argv[1]).resolve()
    if not (root / "scenes.json").exists():
        sys.exit(f"no existe {root / 'scenes.json'}")
    have = find_audio(root)
    if have:
        print(f"voz: ya existe {have.name} -> se respeta tal cual (no se regenera)")
        return
    if not shutil.which("ffmpeg"):
        sys.exit("falta ffmpeg en el sistema")
    lines, lead, tail = load_lines(root)
    if not lines:
        sys.exit(f"no hay guion para narrar en {root}: agrega script.json, guion.txt, texto.txt o narracion.txt")

    with tempfile.TemporaryDirectory(prefix="narrate-") as td:
        tmp = Path(td)
        parts = []
        for i, line in enumerate(lines):
            mp3 = tmp / f"{line['id']}.mp3"
            asyncio.run(synth(line["text"], line["voice"], line["rate"], line["pitch"], mp3))
            pcm = decode(mp3)
            parts.append((line, pcm))
            print(f"  {line['id']}: {len(pcm) / 2 / SR:.2f} s | {line['voice']} {line['rate']} | {line['text']}")

        # arma la pista: silencio inicial + lineas + pausas + silencio final
        data = bytearray(b"\x00" * int(round(lead * SR)) * 2)
        for i, (line, pcm) in enumerate(parts):
            data += pcm
            if i < len(parts) - 1:
                data += b"\x00" * int(round(line["pause"] * SR)) * 2
        data += b"\x00" * int(round(tail * SR)) * 2

        wav = tmp / "audio.wav"
        with wave.open(str(wav), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes(bytes(data))
        out = root / "audio.mp3"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(wav), "-c:a", "libmp3lame", "-b:a", "192k",
                        "-ar", str(SR), "-ac", "1", str(out)], check=True)
    print(f"audio.mp3: {len(data) / 2 / SR:.2f} s, {len(lines)} lineas, pausas incluidas -> {out}")


if __name__ == "__main__":
    main()
