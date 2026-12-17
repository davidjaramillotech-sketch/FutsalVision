#!/bin/bash
# Lote 120: convierte un recorte de un vídeo con licencia libre (descargado de Wikimedia Commons) en el MP4 que sirve la
# app: H.264, máx. 640 px de ancho, sin audio (si su permiso no consta), con el índice al principio (faststart), un
# póster y la huella. Uso:
#   scripts/video/convertir-commons.sh <original> <nombre> <inicio_s> <duracion_s>
# Después: registrar bytes y sha256 en src/domain/videos-locales.ts, escribir public/media/<nombre>.vtt y examinar el
# recorte fotograma a fotograma antes de relacionarlo con ningún ejercicio.
#
# Lote 126: también sirve para un archivo ENVIADO por su autor con autorización documentada (`docs/autorizaciones/`).
# Con CON_AUDIO=1 conserva el sonido (AAC 96 kb/s), solo si la autorización cubre el audio (música incluida); con
# duracion_s = 0 convierte el vídeo entero. Antes, guarda el SHA-256 del archivo recibido en la evidencia.
set -euo pipefail
orig="$1"; nombre="$2"; ini="$3"; dur="$4"
dest="$(dirname "$0")/../../public/media"; mkdir -p "$dest"
audio=(-an); [ "${CON_AUDIO:-0}" = "1" ] && audio=(-c:a aac -b:a 96k)
tramo=(-ss "$ini" -t "$dur"); [ "$dur" = "0" ] && tramo=(-ss "$ini")
ffmpeg -nostdin -loglevel error -y "${tramo[@]}" -i "$orig" -vf "scale='min(640,iw)':-2" -c:v libx264 -profile:v main -preset slow -crf 26 -pix_fmt yuv420p "${audio[@]}" -movflags +faststart "$dest/$nombre.mp4"
# Póster en el segundo 1; si el recorte es más corto, el primer fotograma.
ffmpeg -nostdin -loglevel error -y -ss 1 -i "$dest/$nombre.mp4" -frames:v 1 -vf "scale='min(640,iw)':-2" -q:v 5 "$dest/$nombre.jpg" 2>/dev/null \
  || ffmpeg -nostdin -loglevel error -y -i "$dest/$nombre.mp4" -frames:v 1 -vf "scale='min(640,iw)':-2" -q:v 5 "$dest/$nombre.jpg"
echo "$nombre bytes=$(stat -c %s "$dest/$nombre.mp4") sha256=$(sha256sum "$dest/$nombre.mp4" | cut -d' ' -f1)"
