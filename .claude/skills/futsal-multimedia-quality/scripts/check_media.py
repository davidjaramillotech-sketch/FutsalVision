#!/usr/bin/env python3
"""Valida vídeos de Futsal Vision con ffprobe. Solo lectura, solo biblioteca estándar.

Uso: python check_media.py [carpeta]      (por defecto: public/media)
Salida: 0 sin errores (puede haber avisos), 1 con errores, 2 si falta ffprobe.
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

EXT = {".mp4", ".webm"}
CODEC_VIDEO = {".mp4": {"h264"}, ".webm": {"vp9", "av1", "vp8"}}
CODEC_AUDIO = {".mp4": {"aac"}, ".webm": {"opus", "vorbis"}}
MIN_S, MAX_S = 3, 180
AVISO_MB, MAX_MB = 8, 20
MIN_ALTO = 360


def sonda(ffprobe, ruta):
    r = subprocess.run(
        [ffprobe, "-v", "error", "-show_format", "-show_streams", "-of", "json", str(ruta)],
        capture_output=True, text=True, timeout=60,
    )
    if r.returncode != 0:
        return None, (r.stderr.strip() or "ffprobe no puede abrir el archivo")
    return json.loads(r.stdout), None


def revisar(ffprobe, ruta):
    errores, avisos = [], []
    ext = ruta.suffix.lower()
    datos, fallo = sonda(ffprobe, ruta)
    if fallo:
        return [f"archivo ilegible o corrupto: {fallo}"], []
    flujos = datos.get("streams", [])
    video = next((s for s in flujos if s.get("codec_type") == "video"), None)
    audio = next((s for s in flujos if s.get("codec_type") == "audio"), None)
    if not video:
        return ["no contiene pista de vídeo"], []
    if video.get("codec_name") not in CODEC_VIDEO[ext]:
        errores.append(f"códec de vídeo {video.get('codec_name')} poco compatible en móvil para {ext}")
    if audio and audio.get("codec_name") not in CODEC_AUDIO[ext]:
        avisos.append(f"códec de audio {audio.get('codec_name')} poco habitual para {ext}")
    try:
        duracion = float(datos["format"]["duration"])
        if duracion < MIN_S or duracion > MAX_S:
            errores.append(f"duración {duracion:.1f}s fuera de {MIN_S}-{MAX_S}s")
    except (KeyError, ValueError):
        errores.append("no se puede leer la duración")
    mb = ruta.stat().st_size / 1_000_000
    if mb > MAX_MB:
        errores.append(f"tamaño {mb:.1f} MB supera {MAX_MB} MB")
    elif mb > AVISO_MB:
        avisos.append(f"tamaño {mb:.1f} MB: puede cargar lento en móvil")
    if int(video.get("height", 0)) < MIN_ALTO:
        errores.append(f"resolución {video.get('width')}x{video.get('height')} por debajo de {MIN_ALTO}p")
    tiene_subs = any(s.get("codec_type") == "subtitle" for s in flujos) or ruta.with_suffix(".vtt").exists()
    if not tiene_subs:
        avisos.append("sin subtítulos (pista incrustada o archivo .vtt del mismo nombre)")
    if not (datos.get("format", {}).get("tags") or {}).get("title"):
        avisos.append("sin metadato de título")
    return errores, avisos


def main(argv):
    carpeta = Path(argv[1] if len(argv) > 1 else "public/media")
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        print("ffprobe no está disponible. Instala FFmpeg (winget install Gyan.FFmpeg).")
        return 2
    if not carpeta.is_dir():
        print(f"No existe {carpeta}: todavía no hay vídeos. Nada que validar.")
        return 0
    videos = sorted(p for p in carpeta.rglob("*") if p.suffix.lower() in EXT)
    if not videos:
        print(f"{carpeta} no contiene vídeos (.mp4 o .webm). Nada que validar.")
        return 0
    hay_errores = False
    for v in videos:
        errores, avisos = revisar(ffprobe, v)
        estado = "ERROR" if errores else ("AVISO" if avisos else "OK")
        print(f"[{estado}] {v}")
        for e in errores:
            print(f"    error: {e}")
        for a in avisos:
            print(f"    aviso: {a}")
        hay_errores = hay_errores or bool(errores)
    print(f"{len(videos)} vídeo(s) revisado(s).")
    return 1 if hay_errores else 0


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")  # tildes correctas en la consola de Windows
    sys.exit(main(sys.argv))
