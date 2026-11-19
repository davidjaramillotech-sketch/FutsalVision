/*
 * Datos de las maquetas. Son los REALES de la biblioteca (2026-11-19, 63 ejercicios), calculados desde
 * src/domain con la organización por fundamentos aprobada. Lo único de ejemplo es el perfil de «Dani»,
 * su plan y su progreso. «Posibles hoy» = una persona, sin portero, con balón, conos, pared y portería.
 */
window.FV = {
  perfil: { nombre: "Dani", posicion: "Ala", nivel: "Intermedio" },
  hoy: { fecha: "Jueves 19 de noviembre", semana: 3, semanas: 8, fundamento: "Pase", minutos: 31, quien: "Solo · sin portero" },
  progreso: { sesiones: 9, minutos: 275, racha: 3, semanaHechas: 2, semanaPrevistas: 4 },
  semana: [
    { d: "lun", n: 16, e: "hecha" }, { d: "mar", n: 17, e: "" }, { d: "mié", n: 18, e: "hecha" },
    { d: "jue", n: 19, e: "hoy" }, { d: "vie", n: 20, e: "" }, { d: "sáb", n: 21, e: "prevista" }, { d: "dom", n: 22, e: "" },
  ],
  /** Sesión de Pase que el generador puede montar hoy para una persona sola (minutos reales de cada ficha). */
  sesion: [
    { t: "Activación general", min: 7, int: "baja", bloque: "Activación" },
    { t: "Pases contra la pared", min: 6, int: "media", bloque: "Pase" },
    { t: "Paredes con la pared en movimiento", min: 6, int: "media", bloque: "Pase" },
    { t: "Circuito solo con la pierna menos hábil", min: 7, int: "baja", bloque: "Pase" },
    { t: "Vuelta a la calma", min: 5, int: "baja", bloque: "Calma" },
  ],
  grupos: [
    { id: "balon", nombre: "Con balón", fundamentos: ["control", "pase", "regate", "tiro"] },
    { id: "equipo", nombre: "Sin balón y en equipo", fundamentos: ["defensa", "tactica", "juego"] },
    { id: "especifico", nombre: "Específico", fundamentos: ["portero", "fisico"] },
  ],
  fundamentos: {
    control: { nombre: "Control y dominio", corto: "Control", total: 11, hoy: 8, desc: "Recibir, dominar, proteger y girar." },
    pase: { nombre: "Pase", corto: "Pase", total: 6, hoy: 3, desc: "Corto, largo, de primera, paredes y con las dos piernas." },
    regate: { nombre: "Regate y conducción", corto: "Regate", total: 7, hoy: 6, desc: "Conducir, fintar y superar al rival." },
    tiro: { nombre: "Tiro al arco", corto: "Tiro", total: 12, hoy: 8, desc: "Superficies, precisión y definición." },
    defensa: { nombre: "Defensa", corto: "Defensa", total: 1, hoy: 0, desc: "Posición, temporizar, robar y cubrir.", pocos: true },
    tactica: { nombre: "Táctica", corto: "Táctica", total: 5, hoy: 0, desc: "Paredes, rotaciones y transiciones con compañeros." },
    juego: { nombre: "Juego real", corto: "Juego real", total: 8, hoy: 0, desc: "1 contra 1, rondos y juegos reducidos." },
    portero: { nombre: "Portero", corto: "Portero", total: 5, hoy: 0, desc: "Posición, blocajes, salidas y juego con los pies." },
    fisico: { nombre: "Físico", corto: "Físico", total: 26, hoy: 23, desc: "Fuerza, velocidad, resistencia y prevención." },
  },
  /** Los 10 apartados de Pase con los ejercicios que ya los cubren (versión principal). */
  apartadosPase: [
    { n: "Pase corto", c: 4 }, { n: "Pase largo", c: 0 }, { n: "Interior", c: 1 }, { n: "Exterior", c: 0 }, { n: "Suela", c: 0 },
    { n: "De primera", c: 2 }, { n: "Paredes", c: 3 }, { n: "Precisión", c: 1 }, { n: "Bajo presión", c: 1 }, { n: "Ambas piernas", c: 2 },
  ],
  /** Ejercicios de Pase (todos los reales). personas = mínimo de personas; portero = lo exige. */
  ejerciciosPase: [
    { t: "Pases contra la pared", modo: "Solo", personas: 1, nivel: "Iniciación", min: 6, ayuda: "Esquema", apartados: ["Pase corto", "Interior", "Precisión", "Ambas piernas"] },
    { t: "Paredes con la pared en movimiento", modo: "Solo", personas: 1, nivel: "Intermedio", min: 6, ayuda: "Esquema", apartados: ["Pase corto", "Paredes"] },
    { t: "Circuito solo con la pierna menos hábil", modo: "Solo", personas: 1, nivel: "Iniciación", min: 7, ayuda: "Esquema", apartados: ["Ambas piernas"] },
    { t: "Pared y desmarque", modo: "En pareja", personas: 2, nivel: "Iniciación", min: 6, ayuda: "Jugada animada", apartados: ["Pase corto", "Paredes", "De primera"] },
    { t: "Rondo 3 contra 1", modo: "En grupo", personas: 4, nivel: "Intermedio", min: 9, ayuda: "Esquema", apartados: ["Pase corto", "Bajo presión"] },
    { t: "Pared y tiro", modo: "En grupo", personas: 3, portero: true, nivel: "Intermedio", min: 8, ayuda: "Jugada animada", apartados: ["Paredes", "De primera"] },
  ],
  modalidades: { solo: 45, pareja: 11, grupo: 7, portero: 9 },
};

/** Pictogramas (24 × 24, trazo). Ninguno es el único indicador: siempre van con el nombre. */
window.FV_ICONOS = {
  control: '<circle cx="12" cy="16" r="4.5"/><path d="M5 9.5c2-1.6 4.4-2.4 7-2.4s5 .8 7 2.4M8.5 4.5h7"/>',
  pase: '<circle cx="5" cy="17" r="2.5"/><circle cx="19" cy="7" r="2.5"/><path d="M7.5 15.5 16 9M12.5 8.5 16 9l-.6 3.6"/>',
  regate: '<path d="M4 19c3 0 3-5 6-5s3 5 6 5M14 9l3-5 3 5z"/><circle cx="5" cy="9" r="2.2"/>',
  tiro: '<path d="M14 4h7v16h-7M14 8h3M14 16h3"/><circle cx="5" cy="12" r="2.5"/><path d="M8 12h5M11 10l2 2-2 2"/>',
  defensa: '<circle cx="7" cy="6" r="2.2"/><path d="M7 8.5v5l-2 6M7 13.5l2 6M3.5 11h7"/><circle cx="17" cy="17" r="2.5"/><path d="M14 11.5h6"/>',
  tactica: '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M12 4v16"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 8.5l3 2M15 15l3-2.5"/>',
  juego: '<circle cx="6" cy="7" r="2.2"/><circle cx="6" cy="17" r="2.2"/><rect x="15.5" y="9.8" width="4.4" height="4.4"/><path d="M9 7h4M9 17h4"/>',
  portero: '<path d="M3 20V5h18v15"/><path d="M12 8.5v5M9 11l3-2.5 3 2.5M12 13.5l-2 4M12 13.5l2 4"/>',
  fisico: '<path d="M3 12h4l2-5 3 10 2-5h7"/>',
  mente: '<path d="M12 20.5c-4.7 0-8.5-3.4-8.5-7.8C3.5 8 7.3 3.5 12 3.5s8.5 4.5 8.5 9.2c0 4.4-3.8 7.8-8.5 7.8z"/><path d="M8 13.5c1.3 1.4 2.6 2 4 2s2.7-.6 4-2"/>',
  inicio: '<path d="M3.5 11.5 12 4l8.5 7.5"/><path d="M5.5 10v9.5h13V10"/>',
  entrenar: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 3h5"/>',
  biblioteca: '<path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/>',
  cancha: '<rect x="3" y="6" width="18" height="12" rx="1"/><path d="M12 6v12"/><circle cx="12" cy="12" r="2.2"/><path d="M3 10h2v4H3M21 10h-2v4h2"/>',
  mas: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  buscar: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  persona: '<circle cx="12" cy="7.5" r="3.5"/><path d="M5 20c.6-3.8 3.4-6 7-6s6.4 2.2 7 6"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  guante: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
};

/** Devuelve un <svg> con el pictograma. `clase` para el tamaño; siempre decorativo (aria-hidden). */
window.icono = (nombre, clase = "ico") =>
  `<svg class="${clase}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${window.FV_ICONOS[nombre] ?? ""}</svg>`;

/** Navegación común (la misma estructura en las tres propuestas: cambia solo el aspecto). */
window.NAV = [
  { id: "inicio", t: "Inicio", href: "inicio.html" },
  { id: "entrenar", t: "Entrenar", href: "entrenar.html" },
  { id: "biblioteca", t: "Biblioteca", href: "biblioteca.html" },
  { id: "cancha", t: "Cancha", href: "#" },
  { id: "mas", t: "Más", href: "#" },
];
window.NAV_ESCRITORIO = [
  ...window.NAV.slice(0, 4),
  { id: "mente", t: "Mente y Flow", href: "#" },
  { id: "persona", t: "Perfil", href: "#" },
];
window.minutos = (m) => (m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`);
