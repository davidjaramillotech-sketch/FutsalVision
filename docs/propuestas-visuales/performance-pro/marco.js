/* Marco común de Performance Pro: barra lateral (escritorio), barra inferior (móvil) y salto al contenido. */
window.marco = (actual, contenidoHtml) => {
  const lateral = NAV_ESCRITORIO.map((n) => `<a href="${n.href}"${n.id === actual ? ' aria-current="page"' : ""}>${icono(n.id)}${n.t}</a>`).join("");
  const barra = NAV.map((n) => `<a href="${n.href}"${n.id === actual ? ' aria-current="page"' : ""}>${icono(n.id)}${n.t}</a>`).join("");
  document.body.innerHTML = `
    <a class="sr" href="#principal">Saltar al contenido</a>
    <div class="app">
      <nav class="lateral" aria-label="Principal"><p class="marca t2">Futsal <span>Vision</span></p>${lateral}</nav>
      <main id="principal" class="contenido">${contenidoHtml}</main>
    </div>
    <nav class="barra barra-fija" aria-label="Principal (móvil)">${barra}</nav>`;
};
