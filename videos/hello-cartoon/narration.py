#!/usr/bin/env python3
"""Genera videos/hello-cartoon/audio.mp3: voz neuronal en espanol latino (edge-tts) con pausas de narrador.

- Dos lineas, una por escena:
    1) dia   : "¡Hola! ... Todo está listo para crear tu primer corto animado."
    2) tarde : "Ahora solo pon tu historia... y deja que cobre vida."
- Las comas, puntos y puntos suspensivos los interpreta la voz sola (ritmo natural).
- Entre escena y escena se deja una pausa exacta de 0.6 s (silencio armado con ffmpeg).
- Solo se recorta el silencio sobrante al principio y al final de cada linea; nada de lo que se dice se corta.

Uso (desde la raiz del proyecto):
    .venv/bin/python videos/hello-cartoon/narration.py        (Linux / macOS / GitHub Actions)
    .venv\\Scripts\\python.exe videos\\hello-cartoon\\narration.py  (Windows)
"""
import asyncio
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "audio.mp3"

VOICE = "es-MX-JorgeNeural"   # voz masculina en espanol latino, calida (tambien sirve es-GT-AndresNeural)
RATE = "-5%"                  # un poco mas lenta que lo normal: suena calida y con ritmo de narrador
PITCH = "+0Hz"
SR = 48000
LEAD = 0.40                   # silencio antes de la primera palabra (s)
TAIL = 0.90                   # silencio despues de la ultima palabra (s)

# Cada linea es una escena. "pause" es el silencio que va DESPUES de esa linea (s).
LINES = [
    {"id": "dia", "text": "¡Hola! ... Todo está listo para crear tu primer corto animado.", "pause": 0.60},
    {"id": "tarde", "text": "Ahora solo pon tu historia... y deja que cobre vida.", "pause": 0.0},
]

# Recorta solo el silencio de los extremos (deja 30 ms de aire); el interior queda intacto.
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03"


async def synth(text: str, out: Path) -> None:
    """Texto -> mp3 con edge-tts (voz neuronal de Microsoft Edge, gratis). Reintenta si la red falla."""
    import edge_tts
    last = None
    for attempt in range(1, 4):
        try:
            com = edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH)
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
    if not shutil.which("ffmpeg"):
        sys.exit("Falta ffmpeg: instalalo o usa el workflow de GitHub (ya lo trae).")
    if not shutil.which("edge-tts") and not shutil.which("edge-tts.exe"):
        print("nota: usando el modulo edge_tts del entorno de Python actual", flush=True)

    with tempfile.TemporaryDirectory(prefix="hello-cartoon-") as td:
        tmp = Path(td)
        parts = []
        total = 0.0
        for i, line in enumerate(LINES):
            mp3 = tmp / f"{line['id']}.mp3"
            asyncio.run(synth(line["text"], mp3))
            pcm = decode(mp3)
            dur = len(pcm) / 2 / SR
            parts.append((line, pcm))
            print(f"  linea {i + 1} ({line['id']}): {dur:.2f} s  '{line['text']}'")
            total += dur + (line["pause"] if i < len(LINES) - 1 else 0.0)
        total += LEAD + TAIL

        # arma la pista: silencio inicial + lineas + pausas + silencio final
        data = bytearray()
        data += b"\x00" * int(round(LEAD * SR)) * 2
        for i, (line, pcm) in enumerate(parts):
            data += pcm
            if i < len(parts) - 1:
                data += b"\x00" * int(round(line["pause"] * SR)) * 2
        data += b"\x00" * int(round(TAIL * SR)) * 2

        wav = tmp / "audio.wav"
        with wave.open(str(wav), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes(bytes(data))
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(wav), "-c:a", "libmp3lame", "-b:a", "192k",
             "-ar", str(SR), "-ac", "1", str(OUT)],
            check=True)

    print(f"audio.mp3: {total:.2f} s | voz {VOICE} | rate {RATE} | pausa entre escenas {LINES[0]['pause']:.1f} s -> {OUT}")


if __name__ == "__main__":
    main()
