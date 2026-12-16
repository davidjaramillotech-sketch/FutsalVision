// Lote 124: carga cada vídeo en el reproductor oficial insertado, desde la app, y lee lo que muestra el reproductor.
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
const [,, entrada, salida, desde = "0", hasta = "9999"] = process.argv;
const lista = JSON.parse(readFileSync(entrada, "utf8")).filter((v) => v.src).slice(Number(desde), Number(hasta));
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 800, height: 600 }, locale: "es-ES" });
await p.goto("http://localhost:3200/biblioteca/videos");
const res = [];
for (const v of lista) {
  await p.evaluate((src) => {
    document.getElementById("zz-prueba")?.remove();
    const f = document.createElement("iframe");
    f.id = "zz-prueba"; f.src = src; f.width = "640"; f.height = "360";
    f.allow = "encrypted-media"; f.referrerPolicy = "strict-origin-when-cross-origin";
    document.body.prepend(f);
  }, v.src);
  let estado = "sin-respuesta", motivo = "";
  for (let i = 0; i < 20; i++) {
    await p.waitForTimeout(500);
    const fr = p.frames().find((f) => f.url().includes(v.src.split("?")[0].split("/embed/")[1]));
    if (!fr) continue;
    const r = await fr.evaluate(() => {
      const t = document.body?.innerText ?? "";
      if (/Video no disponible|Video unavailable|no se puede reproducir|Se ha producido un error|An error occurred|bloqueó su reproducción|Inicia sesión para confirmar/i.test(t)) return { estado: "error", motivo: t.replace(/\s+/g, " ").trim().slice(0, 220) };
      if (document.querySelector(".html5-video-player")) return { estado: "listo", motivo: "" };
      return null;
    }).catch(() => null);
    if (r) { estado = r.estado; motivo = r.motivo; if (estado === "error") break; if (i > 9) break; }
  }
  res.push({ id: v.id, estado, motivo });
  console.log(v.id, estado, motivo.slice(0, 90));
}
writeFileSync(salida, JSON.stringify(res, null, 0));
await b.close();
