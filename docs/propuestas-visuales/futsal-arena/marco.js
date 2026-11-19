/* Marco común de Futsal Arena. */
window.FUENTES_ARENA = "https://fonts.googleapis.com/css2?family=Archivo:wght@400..800&family=Big+Shoulders+Display:wght@700..900&display=swap";
window.marco = (actual, contenidoHtml) => {
  const enlaces = (lista) => lista.map((n) => `<a href="${n.href}"${n.id === actual ? ' aria-current="page"' : ""}>${icono(n.id)}${n.t}</a>`).join("");
  document.body.innerHTML = `
    <a class="sr" href="#principal">Saltar al contenido</a>
    <div class="app">
      <nav class="lateral" aria-label="Principal"><p class="marca rotulo">Futsal <span>Vision</span></p>${enlaces(NAV_ESCRITORIO)}</nav>
      <main id="principal" class="contenido">${contenidoHtml}</main>
    </div>
    <nav class="barra barra-fija" aria-label="Principal (móvil)">${enlaces(NAV)}</nav>`;
};
/** Fichas de la pizarra para decir con quién se hace un ejercicio (siempre acompañadas de texto). */
window.fichasQuien = (personas, portero) => {
  const campo = portero ? personas - 1 : personas;
  return `<span class="quienes" aria-hidden="true">${'<span class="ficha chica"></span>'.repeat(Math.min(campo, 4))}${portero ? '<span class="ficha chica portero"></span>' : ""}</span>`;
};
