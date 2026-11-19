/* Marco común de Athlete Studio. */
window.marco = (actual, contenidoHtml) => {
  const enlaces = (lista) => lista.map((n) => `<a href="${n.href}"${n.id === actual ? ' aria-current="page"' : ""}>${icono(n.id)}${n.t}</a>`).join("");
  document.body.innerHTML = `
    <a class="sr" href="#principal">Saltar al contenido</a>
    <div class="app">
      <nav class="lateral" aria-label="Principal"><p class="marca t2">Futsal Vision</p>${enlaces(NAV_ESCRITORIO)}</nav>
      <main id="principal" class="contenido">${contenidoHtml}</main>
    </div>
    <nav class="barra barra-fija" aria-label="Principal (móvil)">${enlaces(NAV)}</nav>`;
};
/** Grupo (clase de color) de cada fundamento. */
window.grupoDe = (id) => FV.grupos.find((g) => g.fundamentos.includes(id)).id;
