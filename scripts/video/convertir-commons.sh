#!/bin/bash
# Lote 120: convierte un recorte de un vídeo con licencia libre (descargado de Wikimedia Commons) en el MP4 que sirve la
# app: H.264, máx. 640 px de ancho, sin audio (si su permiso no consta), con el índice al principio (faststart), un
# póster y la huella. Uso:
#   scripts/video/convertir-commons.sh <original> <nombre> <inicio_s> <duracion_s>
# Después: registrar bytes y sha256 en src/domain/videos-locales.ts, escribir public/media/<nombre>.vtt y examinar el
# recorte fotograma a fotograma antes de relacionarlo con ningún ejercicio.
set -euo pipefail
orig="$1"; nombre="$2"; ini="$3"; dur="$4"
dest="$(dirname "$0")/../../public/media"; mkdir -p "$dest"
ffmpeg -nostdin -loglevel error -y -ss "$ini" -t "$dur" -i "$orig" -vf "scale='min(640,iw)':-2" -c:v libx264 -profile:v main -preset slow -crf 26 -pix_fmt yuv420p -an -movflags +faststart "$dest/$nombre.mp4"
ffmpeg -nostdin -loglevel error -y -ss 1 -i "$dest/$nombre.mp4" -frames:v 1 -vf "scale='min(640,iw)':-2" -q:v 5 "$dest/$nombre.jpg"
echo "$nombre bytes=$(stat -c %s "$dest/$nombre.mp4") sha256=$(sha256sum "$dest/$nombre.mp4" | cut -d' ' -f1)"
