#!/usr/bin/env bash
# Prepara la voz de un video del estilo 2.5D antes de renderizar (se ejecuta en GitHub Actions).
#   usage: .github/scripts/cartoon-voice.sh videos/<tema>
# Reglas:
#   1) Si ya hay audio (audio.wav / audio.mp3 / audio.m4a), SE RESPETA tal cual: no se regenera ni se recorta.
#   2) Si no hay audio y la carpeta tiene narration.py, se ejecuta para crear el audio (edge-tts con pausas).
#   3) Si no hay audio y hay script.json o un guion de texto, core/narrate.py lo vuelve voz (edge-tts con pausas).
#   4) Despues faster-whisper (core/transcribe.py) marca el tiempo de cada palabra sobre el audio completo,
#      sin recortar nada (las respiraciones y pausas quedan tal cual suenan).
set -euo pipefail

DIR="${1:?usage: cartoon-voice.sh videos/<tema>}"
PY=".venv/bin/python"
MODEL="${WHISPER_MODEL:-small}"
LANG_CODE="${WHISPER_LANG:-es}"

find_audio() {
  for f in audio.wav audio.mp3 audio.m4a; do
    if [ -f "$DIR/$f" ]; then echo "$DIR/$f"; return; fi
  done
}

audio="$(find_audio || true)"
if [ -n "$audio" ]; then
  echo "Voz: ya existe $audio -> se respeta tal cual (no se regenera ni se recorta)."
elif [ -f "$DIR/narration.py" ]; then
  echo "Voz: no hay audio; generando con $DIR/narration.py (edge-tts, pausas de narrador)..."
  "$PY" "$DIR/narration.py"
elif [ -f "$DIR/script.json" ] || [ -f "$DIR/guion.txt" ] || [ -f "$DIR/texto.txt" ] || [ -f "$DIR/narracion.txt" ]; then
  echo "Voz: no hay audio; generando con core/narrate.py (edge-tts, pausas de narrador)..."
  "$PY" core/narrate.py "$DIR"
else
  echo "::error::No hay voz en $DIR: agrega audio.wav/mp3/m4a, narration.py, script.json o guion.txt"
  exit 1
fi

audio="$(find_audio || true)"
if [ -z "$audio" ]; then
  echo "::error::La voz no dejo ningun audio (audio.wav/mp3/m4a) en $DIR"
  exit 1
fi
echo "Voz lista: $audio ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "$audio") s)"

echo "Alineando palabras con faster-whisper (modelo $MODEL, idioma $LANG_CODE), sin recortar el audio..."
"$PY" core/transcribe.py "$DIR" --model "$MODEL" --language "$LANG_CODE"
