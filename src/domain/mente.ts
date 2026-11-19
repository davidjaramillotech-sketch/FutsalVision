/**
 * Mente y Flow: preparación mental para fútbol sala.
 *
 * Contenido original de práctica de campo [P], escrito para jugadores y porteros. Son herramientas de
 * preparación deportiva: no garantizan ningún estado (tampoco el «flow») y no sustituyen a la ayuda de
 * un profesional de la salud. Los textos lo dicen así y las pruebas vigilan que no prometan nada.
 *
 * Dos tipos de sesión:
 * - «guia»: práctica guiada paso a paso, con silencios para hacerla.
 * - «podcast»: episodio hablado para escuchar o leer.
 * Ninguna tiene todavía audio grabado: se pueden leer, seguir con temporizador o escuchar con la voz
 * sintética del propio dispositivo. Si algún día se añade un archivo de audio, va en `audio`.
 */

export type TemaMente = "concentracion" | "visualizacion" | "confianza" | "respiracion" | "errores" | "rutinas";
export type Momento = "antes-entrenar" | "antes-partido" | "descanso-partido" | "despues";
export type Objetivo = "concentracion" | "calma" | "confianza" | "activacion";

export interface Segmento {
  texto: string;
  /** Silencio después del texto, para hacer lo que se ha pedido (segundos). */
  pausaSeg?: number;
}

export interface SesionMente {
  id: string;
  tipo: "guia" | "podcast";
  titulo: string;
  tema: TemaMente;
  momentos: Momento[];
  resumen: string;
  segmentos: Segmento[];
  /** Solo si existe de verdad un archivo de audio grabado en `public/`. */
  audio?: { src: string; duracionSeg: number; voz: string };
}

/** Ritmo pausado de lectura en voz alta, para estimar la duración real de un guion. */
export const PALABRAS_POR_MINUTO = 130;

export const palabras = (texto: string) => texto.trim().split(/\s+/).filter(Boolean).length;

export function duracionEstimadaSeg(s: Pick<SesionMente, "segmentos">): number {
  return totalGuionSeg(s.segmentos, 1);
}

/** Lectura de una frase a ritmo pausado, dividida por la velocidad, más su silencio (que no se acelera). */
export function tiempoSegmentoSeg(seg: Segmento, velocidad: number): number {
  return (palabras(seg.texto) / PALABRAS_POR_MINUTO) * 60 / velocidad + (seg.pausaSeg ?? 0);
}

export function totalGuionSeg(segmentos: Segmento[], velocidad: number): number {
  return limitesGuion(segmentos, velocidad).total;
}

/**
 * Límites acumulados de cada frase: `inicio[i]` y el final de su lectura. Un único cálculo para el inicio,
 * el total y la posición: así nunca discrepan por redondeo (una frase saltada o un final que no llega).
 */
function limitesGuion(segmentos: Segmento[], velocidad: number): { inicio: number[]; finLectura: number[]; total: number } {
  const inicio: number[] = [];
  const finLectura: number[] = [];
  let t = 0;
  for (const s of segmentos) {
    inicio.push(t);
    const lectura = (palabras(s.texto) / PALABRAS_POR_MINUTO) * 60 / velocidad;
    finLectura.push(t + lectura);
    t = t + lectura + (s.pausaSeg ?? 0);
  }
  return { inicio, finLectura, total: t };
}

/** Segundo en que empieza la frase `indice` (con `indice` = número de frases, el total). */
export function inicioSegmentoSeg(segmentos: Segmento[], indice: number, velocidad: number): number {
  const l = limitesGuion(segmentos, velocidad);
  return indice >= segmentos.length ? l.total : l.inicio[Math.max(0, indice)];
}

/** Frase en la que va la lectura guiada tras `transcurridoSeg`, y si está en su silencio. Al final, `indice` = número de frases. */
export function posicionEnGuion(segmentos: Segmento[], transcurridoSeg: number, velocidad: number): { indice: number; enSilencio: boolean } {
  const l = limitesGuion(segmentos, velocidad);
  if (transcurridoSeg >= l.total - 1e-6) return { indice: segmentos.length, enSilencio: false };
  let i = segmentos.length - 1;
  while (i > 0 && transcurridoSeg < l.inicio[i]) i--;
  return { indice: i, enSilencio: transcurridoSeg >= l.finLectura[i] };
}

export const TEMAS_MENTE: Record<TemaMente, { nombre: string; descripcion: string; claves: string[] }> = {
  concentracion: {
    nombre: "Concentración",
    descripcion: "Dónde pones la atención en cada momento: el balón, el compañero libre, el espacio, la siguiente acción.",
    claves: [
      "Mira antes de recibir: un vistazo a los lados y a la espalda.",
      "Una sola cosa a la vez: la acción que toca, no la anterior ni el marcador.",
      "Una palabra clave te devuelve al presente, por ejemplo «mira» o «apoyo».",
    ],
  },
  visualizacion: {
    nombre: "Visualización",
    descripcion: "Imaginar con detalle una acción antes de hacerla: lo que ves, lo que oyes y lo que notas en el cuerpo.",
    claves: [
      "Imagina desde tus propios ojos, como si estuvieras en la pista.",
      "Incluye detalles: el bote del balón, la voz del compañero, el apoyo del pie.",
      "Imagina la acción bien hecha y termina siempre a velocidad real.",
    ],
  },
  confianza: {
    nombre: "Confianza",
    descripcion: "Apoyarte en lo que ya sabes hacer y en lo que depende de ti, no en el resultado.",
    claves: [
      "Recuerda acciones concretas que te salieron bien.",
      "Fíjate en lo que controlas: esfuerzo, colocación, comunicación.",
      "Habla contigo como hablarías a un compañero: claro y en positivo.",
    ],
  },
  respiracion: {
    nombre: "Respiración",
    descripcion: "Respirar más despacio para calmarte, o con algo más de energía para activarte antes de empezar.",
    claves: [
      "Para calmarte, suelta el aire más despacio de lo que lo tomas.",
      "Respira por la nariz si puedes, sin forzar.",
      "Si te mareas, vuelve a respirar con normalidad.",
    ],
  },
  errores: {
    nombre: "Manejo de errores",
    descripcion: "Qué hacer en el segundo siguiente a un fallo para volver a la jugada sin arrastrarlo.",
    claves: [
      "Reconoce el error sin castigarte: «ha pasado».",
      "Un gesto para soltarlo: una respiración, una palmada, mirar el balón.",
      "La siguiente acción es la importante: colócate y pide el balón.",
    ],
  },
  rutinas: {
    nombre: "Rutinas",
    descripcion: "Pequeños pasos fijos antes de entrenar o competir, para llegar con la cabeza en la pista.",
    claves: [
      "Repite siempre los mismos pasos, en el mismo orden.",
      "Que sea corta: de 3 a 10 minutos.",
      "Termina con una intención clara para la sesión o el partido.",
    ],
  },
};

export const MOMENTOS: { id: Momento; nombre: string; objetivos: Objetivo[]; duraciones: number[] }[] = [
  { id: "antes-entrenar", nombre: "Antes de entrenar", objetivos: ["concentracion", "calma", "confianza", "activacion"], duraciones: [3, 5, 10] },
  { id: "antes-partido", nombre: "Antes de un partido", objetivos: ["concentracion", "calma", "confianza", "activacion"], duraciones: [3, 5, 10] },
  // El descanso es corto y buena parte es del entrenador: como mucho 5 minutos.
  { id: "descanso-partido", nombre: "En el descanso del partido", objetivos: ["concentracion", "calma", "confianza", "activacion"], duraciones: [3, 5] },
  // Después no se busca activarse ni concentrarse: se baja de revoluciones y se repasa.
  { id: "despues", nombre: "Después de entrenar o jugar", objetivos: ["calma", "confianza"], duraciones: [3, 5, 10] },
];

export const OBJETIVOS: { id: Objetivo; nombre: string }[] = [
  { id: "concentracion", nombre: "Concentración" },
  { id: "calma", nombre: "Calma" },
  { id: "confianza", nombre: "Confianza" },
  { id: "activacion", nombre: "Activación" },
];

// ── Sesiones ──

const R = (texto: string, pausaSeg?: number): Segmento => (pausaSeg ? { texto, pausaSeg } : { texto });

export const SESIONES_MENTE: SesionMente[] = [
  // Guías prácticas
  {
    id: "respiracion-4-6",
    tipo: "guia",
    titulo: "Respiración 4-6 para bajar revoluciones",
    tema: "respiracion",
    momentos: ["antes-partido", "descanso-partido", "despues"],
    resumen: "Diez respiraciones tomando el aire en cuatro tiempos y soltándolo en seis.",
    segmentos: [
      R("Busca un sitio donde puedas estar quieto un par de minutos. De pie o sentado en el banquillo, como estés más cómodo.", 3),
      R("Deja caer los hombros. Apoya bien los pies en el suelo."),
      R("Vamos a tomar el aire en cuatro tiempos y a soltarlo en seis. A muchos jugadores, soltar el aire más despacio de lo que lo toman les ayuda a bajar el ritmo."),
      R("Hazlo sin forzar. Si te mareas o te falta el aire, vuelve a respirar con normalidad. Y si aún vas muy agitado, empieza con tres y cinco y ve alargando."),
      R("Toma aire por la nariz.", 4),
      R("Suéltalo despacio.", 6),
      R("Toma aire.", 4),
      R("Suéltalo despacio.", 6),
      R("Sigue tú solo con ese ritmo, contando en silencio: cuatro para tomar el aire, seis para soltarlo.", 50),
      R("Última respiración. Toma aire.", 4),
      R("Suéltalo despacio.", 6),
      R("Vuelve a respirar normal. Fíjate en cómo están ahora tus hombros y tu respiración. Cuando quieras, abre la atención a la pista."),
    ],
  },
  {
    id: "anclaje-pista",
    tipo: "guia",
    titulo: "Anclaje en la pista: cinco cosas que ves",
    tema: "concentracion",
    momentos: ["antes-entrenar", "antes-partido", "descanso-partido"],
    resumen: "Volver al presente nombrando lo que ves, oyes y notas en la pista.",
    segmentos: [
      R("Esta práctica sirve para dejar fuera lo de antes y llegar a la pista con la cabeza en lo que vas a hacer."),
      R("Mira a tu alrededor y nombra en silencio cinco cosas que ves: las líneas, la portería, un balón, un compañero, el color del suelo.", 15),
      R("Ahora cuatro cosas que oyes: el bote de un balón, una voz, tus zapatillas, el eco del pabellón.", 12),
      R("Tres cosas que notas en el cuerpo: los pies en el suelo, la respiración, la temperatura de las manos.", 10),
      R("Dos cosas que vas a hacer bien hoy. Concretas: «mirar antes de recibir», «hablar en defensa».", 10),
      R("Y una palabra clave para la primera acción. Algo corto, que puedas decirte en la pista: «mira», «apoyo», «rápido».", 8),
      R("Repítela una vez en voz baja. Ya estás aquí. A la pista."),
    ],
  },
  {
    id: "visualizacion-primera-accion",
    tipo: "guia",
    titulo: "Visualización: tu primera acción",
    tema: "visualizacion",
    momentos: ["antes-entrenar", "antes-partido"],
    resumen: "Imaginar con detalle y a velocidad real la primera acción que vas a hacer.",
    segmentos: [
      R("Cierra los ojos si te resulta cómodo. Si no, mira un punto fijo del suelo."),
      R("Imagina la pista desde tus propios ojos, no como si te vieras en la tele. Ves las líneas, la portería, a tus compañeros colocados.", 8),
      R("Elige una acción típica de tu posición. Si eres ala, recibir en banda. Si eres cierre, el primer pase de salida. Si eres pívot, recibir de espaldas. Si eres portero, la primera parada o el primer pase.", 6),
      R("Antes de que te llegue el balón, miras: a un lado, al otro, a tu espalda. Ves dónde está el defensor y dónde está el compañero libre.", 10),
      R("Te llega el balón. Notas el contacto con la planta o el interior del pie. El primer toque te deja el balón orientado, donde quieres.", 10),
      R("Haces la acción: el pase, el regate o el tiro. Ves cómo sale el balón y cómo llega. Ahora repítela a velocidad real, como en el partido.", 12),
      R("Imagínala una vez más, completa, desde que miras hasta que termina.", 15),
      R("Abre los ojos. Esa es tu primera acción. Cuando llegue en la pista, ya la has hecho una vez."),
    ],
  },
  {
    id: "confianza-tres-acciones",
    tipo: "guia",
    titulo: "Tres acciones bien hechas",
    tema: "confianza",
    momentos: ["antes-entrenar", "antes-partido", "descanso-partido", "despues"],
    resumen: "Recordar con detalle tres acciones concretas que te salieron bien.",
    segmentos: [
      R("La confianza que sirve en la pista se apoya en cosas que ya has hecho. Vamos a recordar tres."),
      R("Piensa en una acción reciente que te salió bien. Un control, un pase, una parada, una ayuda en defensa. Una concreta.", 10),
      R("Recuérdala con detalle: dónde estabas, qué viste antes, cómo lo hiciste. Nota cómo te sentiste al hacerlo.", 15),
      R("Ahora una segunda acción. Puede ser de otro partido o de un entrenamiento.", 15),
      R("Y una tercera. Si te cuesta, vale una acción pequeña: un buen apoyo, una carrera para ayudar a un compañero.", 15),
      R("Esas tres acciones las hiciste tú. Hoy vas a tener más ocasiones de hacer cosas así."),
      R("Antes de seguir, elige una de las tres y dite en una frase qué hiciste bien: «miré antes de recibir», «llegué a tiempo a la ayuda».", 8),
    ],
  },
  {
    id: "reset-error",
    tipo: "guia",
    titulo: "Soltar el error y volver a la jugada",
    tema: "errores",
    momentos: ["antes-entrenar", "antes-partido", "descanso-partido"],
    resumen: "Una rutina de pocos segundos para después de un fallo: reconocer, soltar y volver.",
    segmentos: [
      R("En fútbol sala la siguiente jugada llega en segundos. Por eso conviene tener ensayada una rutina corta para después de un error."),
      R("Tiene tres pasos: reconocer, soltar y volver."),
      R("Reconocer: dite en una palabra lo que ha pasado, sin insultarte. «Pase largo». «Llegué tarde». Ya está.", 5),
      R("Soltar: haz un gesto que elijas tú. Una respiración larga soltando el aire, una palmada, pasar la mano por la camiseta.", 5),
      R("Volver: mira dónde está el balón y colócate. La pregunta es: «¿dónde tengo que estar ahora?».", 5),
      R("Vamos a ensayarla. Imagina un error típico tuyo en un partido. Velo pasar.", 8),
      R("Reconoce: una palabra.", 4),
      R("Suelta: tu gesto.", 4),
      R("Vuelve: mira el balón y colócate.", 4),
      R("Repite el ensayo con otro error, a velocidad real: reconocer, soltar, volver. Tres segundos.", 10),
      R("Cuanto más la ensayes en los entrenamientos, más fácil te será tenerla a mano en el partido."),
    ],
  },
  {
    id: "rutina-previa-partido",
    tipo: "guia",
    titulo: "Rutina antes del partido",
    tema: "rutinas",
    momentos: ["antes-partido"],
    resumen: "Una rutina corta y siempre igual para llegar al inicio del partido con la cabeza en la pista.",
    segmentos: [
      R("Esta rutina dura unos minutos y se hace siempre en el mismo orden. Puedes adaptarla, pero que sea tuya y que no cambie de un partido a otro."),
      R("Paso uno: ordena lo que no es el partido. Móvil guardado, material preparado, botellas llenas. Lo que no depende de ti, fuera.", 15),
      R("Paso dos: respira despacio un minuto, tomando el aire en cuatro tiempos y soltándolo en seis.", 45),
      R("Paso tres: repasa tu tarea. ¿Qué te ha pedido el entrenador? ¿Qué vas a hacer en la primera defensa y en el primer ataque?", 20),
      R("Paso cuatro: imagina tu primera acción, desde que miras hasta que termina.", 20),
      R("Paso cinco: elige tu palabra clave para el partido.", 8),
      R("Paso seis: actívate con el calentamiento del equipo. La cabeza va con el cuerpo: cada ejercicio, con la misma atención que en el partido."),
      R("Antes de salir, dite la palabra clave una vez. A partir de aquí, solo la siguiente acción."),
    ],
  },
  {
    id: "bajar-revoluciones",
    tipo: "guia",
    titulo: "Bajar revoluciones después de entrenar",
    tema: "respiracion",
    momentos: ["despues"],
    resumen: "Respirar despacio, notar el cuerpo y cerrar la sesión con un repaso corto.",
    segmentos: [
      R("Has terminado. Antes de irte, dedica unos minutos a bajar revoluciones."),
      R("Sentado o tumbado, deja que la respiración vaya a su ritmo. Solo obsérvala unos segundos.", 15),
      R("Ahora alarga un poco la salida del aire. Toma aire en cuatro tiempos y suéltalo en seis, varias veces.", 40),
      R("Recorre el cuerpo con la atención, de abajo arriba: pies, gemelos, rodillas, muslos, cadera. Donde notes tensión, suelta un poco al echar el aire.", 25),
      R("Sigue por la espalda, los hombros, los brazos, las manos, el cuello y la cara.", 25),
      R("Ahora un repaso corto: dos cosas que hiciste bien hoy y una que quieres mejorar en el próximo entrenamiento.", 20),
      R("Si notas alguna molestia física, anótala al registrar la sesión."),
      R("Respira una vez más despacio. Sesión cerrada."),
    ],
  },

  // Podcasts
  {
    id: "podcast-flow-que-es",
    tipo: "podcast",
    titulo: "Qué es el flow y qué no es",
    tema: "concentracion",
    momentos: ["antes-entrenar", "despues"],
    resumen: "De qué hablamos cuando hablamos de flow en el deporte, y por qué no se puede encender como un interruptor.",
    segmentos: [
      R("Seguro que te ha pasado alguna vez. Un partido en el que todo fluye: ves los pases antes de que se abran, el balón te obedece, el tiempo parece ir a otra velocidad. Al terminar, casi no recuerdas haber pensado. En el deporte a eso se le suele llamar flow, o estar en la zona."),
      R("Antes de seguir, una advertencia honesta: nadie puede prometerte que vas a entrar en ese estado. Ni este episodio, ni una respiración, ni una canción antes del partido. Lo que sí podemos hacer es cuidar algunas condiciones que, según cuentan muchos deportistas, aparecen a menudo cuando lo viven."),
      R("La primera condición es que el reto esté a tu altura. Si el partido es demasiado fácil, te aburres y te desconectas. Si es demasiado difícil, te agobias. Muchos jugadores cuentan que sus mejores sensaciones llegan cuando el juego pide un poco más de lo que saben hacer. Y aun así se ven capaces."),
      R("La segunda condición es tener claro qué tienes que hacer en cada momento. No el resultado final, sino la tarea: presionar al cierre rival, abrir línea de pase, cerrar el segundo palo. Cuando la tarea está clara, la atención no se dispersa."),
      R("La tercera es recibir información de cómo lo estás haciendo mientras juegas. En fútbol sala la tienes constantemente: si el pase llega, si el control sale orientado, si la ayuda llega a tiempo. Aprovecharla en lugar de pensar en el error de hace dos minutos te mantiene en la jugada."),
      R("Esas condiciones también se pueden ajustar en los entrenamientos. Si un ejercicio te resulta demasiado fácil, súbele el reto: juega a dos toques, reduce el espacio, añade un defensor o usa tu pierna menos hábil. Si te resulta demasiado difícil, simplifícalo un poco hasta que te veas capaz. Buscar ese punto en el que el ejercicio te exige, pero puedes con él, es una forma práctica de acercarte a esas sensaciones."),
      R("Y hay cosas que suelen ir en contra. Pensar en el marcador cada pocos segundos. Mirar a la grada. Discutir cada decisión arbitral. Jugar para no fallar en lugar de jugar para hacer cosas. No se trata de no sentir nada, sino de no quedarse enganchado ahí."),
      R("¿Qué puedes hacer tú, entonces? Preparar las condiciones. Llegar con una rutina corta que te ponga en la pista. Llevar una o dos tareas claras para el partido. Tener una palabra clave que te devuelva al presente. Y ensayar qué hacer después de un error, para que no te saque del partido."),
      R("En esta sección tienes prácticas para cada una de esas cosas: respiración, anclaje en la pista, visualización y una rutina para soltar los errores. Úsalas como entrenamiento, igual que un ejercicio técnico. Se notan más cuanto más se repiten."),
      R("Si algún día sales de un partido con esa sensación de que todo fluyó, disfrútala. Y si no llega, no significa que lo hayas hecho mal. El objetivo de esta preparación no es un estado concreto, sino estar más presente en lo que haces en la pista."),
      R("Gracias por escuchar. En el próximo episodio hablamos de una de las claves de la concentración en fútbol sala: mirar antes de recibir."),
    ],
  },
  {
    id: "podcast-mirar-antes",
    tipo: "podcast",
    titulo: "Mirar antes de recibir: la atención en fútbol sala",
    tema: "concentracion",
    momentos: ["antes-entrenar", "antes-partido"],
    resumen: "Por qué la concentración en fútbol sala empieza antes de tocar el balón, y cómo entrenarla.",
    segmentos: [
      R("En fútbol sala todo pasa cerca y rápido. La pista es pequeña, los defensores llegan enseguida y el tiempo para decidir con el balón en los pies es muy corto. Por eso, en este deporte, la concentración empieza antes de recibir."),
      R("Piensa en un ala que recibe en banda. Si mira por primera vez cuando ya tiene el balón, el defensor ya está encima y la única opción suele ser proteger o volver atrás. Si ha mirado antes, sabe dónde está el pívot, si el cierre está libre y si tiene espacio para girar. Recibe con la decisión tomada."),
      R("A mirar alrededor antes de recibir se le llama escanear o chequear. Va unido a perfilarse: orientar el cuerpo para ver el máximo campo y recibir hacia donde quieres jugar. Es un vistazo rápido: un lado, el otro, la espalda. Lo importante es hacerlo justo antes de que llegue el balón, cuando la información todavía te sirve."),
      R("Hay una forma sencilla de entrenarlo. En cualquier ejercicio de pases, antes de cada recepción, gira la cabeza a los dos lados. Al principio te parecerá exagerado. Con el tiempo se vuelve automático, y es entonces cuando empieza a ayudarte en los partidos."),
      R("La atención también se puede dirigir con palabras. Una palabra clave corta, como «mira», «apoyo» o «perfil», te recuerda lo que quieres hacer sin llenarte la cabeza de instrucciones. Una o dos palabras suelen ser más fáciles de usar en la pista que una lista de cinco cosas."),
      R("En defensa pasa lo mismo. El buen defensor de fútbol sala se coloca para ver a la vez el balón y a su par, y cambia la atención en cuanto el balón se mueve. Si te quedas mirando solo a tu par, te sorprenden con el pase; si miras solo el balón, te pierden la espalda."),
      R("¿Y el portero? Su atención tiene otra exigencia: pasar minutos sin tocar el balón y estar listo en un segundo. Le dedicamos un episodio propio."),
      R("Un ejercicio para esta semana. En cada entrenamiento, elige un ejercicio y cuenta cuántas veces has mirado antes de recibir. No hace falta ser perfecto. La idea es convertir la mirada en hábito."),
      R("La fatiga también afecta a la atención. Al final de un turno largo en pista, cuando estás cansado, es fácil dejar de mirar y jugar en automático. Muchos jugadores notan que, con turnos cortos, les cuesta menos mantener la atención. Si notas que llegas tarde a todo, pide el cambio o, si no es posible, vuelve a lo básico: mira antes de recibir y juega simple."),
      R("Otra trampa habitual es tener la atención en el pasado o en el futuro. Pensar en la ocasión que fallaste hace dos minutos, o en lo que pasará si perdéis, te saca de la jugada que está ocurriendo. Cuando te pase, usa tu palabra clave para volver: mira el balón, mira a tu par, mira el espacio. Tres miradas y estás de vuelta."),
      R("Recuerda que la concentración no es estar tenso ni pensar mucho. Es tener la atención en el sitio correcto en el momento correcto. Y en fútbol sala, ese momento suele ser un segundo antes de que te llegue el balón."),
      R("Gracias por escuchar. En el próximo episodio: qué hacer en el segundo siguiente a un error."),
    ],
  },
  {
    id: "podcast-error",
    tipo: "podcast",
    titulo: "El segundo después del error",
    tema: "errores",
    momentos: ["antes-partido", "descanso-partido", "despues"],
    resumen: "Por qué lo que haces justo después de fallar pesa tanto en fútbol sala, y una rutina para entrenarlo.",
    segmentos: [
      R("Un pase que se va largo. Un control que se escapa. Un tiro que sale por encima. En fútbol sala vas a fallar muchas veces por partido, también si eres de los mejores. Lo que cambia mucho de unos jugadores a otros es lo que hacen en el segundo siguiente."),
      R("En este deporte el error tiene consecuencias inmediatas. Si pierdes el balón, el rival puede estar en tu portería en tres o cuatro segundos. Si te quedas lamentándote, llegas tarde a defender y un error se convierte en dos."),
      R("Por eso merece la pena tener una rutina para después del error, ensayada como cualquier gesto técnico. La que te proponemos tiene tres pasos: reconocer, soltar y volver."),
      R("Reconocer es ponerle nombre a lo que ha pasado, sin insultos ni dramas. «Pase largo». «Me han ganado la espalda». Una palabra. Reconocerlo puede ayudarte a que la cabeza no se quede dándole vueltas."),
      R("Soltar es hacer un gesto que marque el final del error. Muchos deportistas usan una respiración larga soltando el aire, una palmada o tocarse la camiseta. Lo importante es que sea siempre el mismo, para que con el tiempo funcione como una señal: esto ya pasó."),
      R("Volver es la parte más importante. Mira dónde está el balón y pregúntate dónde tienes que estar ahora. Corre a tu sitio, pide el balón, habla con un compañero. La siguiente acción es la que puedes cambiar."),
      R("Todo eso dura unos tres segundos. Parece poco, pero hay que ensayarlo. En los entrenamientos, cuando falles, hazlo en serio. Cuando llegue el partido, suele salir con más naturalidad."),
      R("Los compañeros también forman parte de la rutina. Un «venga, siguiente» de un compañero suele ayudar más que un reproche, y lo mismo vale al revés. Acordar en el equipo cómo reaccionar ante los errores, sin dramatizar y volviendo rápido a la jugada, puede ayudar a que todos se atrevan más."),
      R("Hay errores que vienen de arriesgar y errores que vienen de despistes. Los primeros forman parte del juego: si intentas un pase difícil y sale mal, la decisión puede haber sido buena. Los segundos se trabajan con atención y con rutinas. Distinguirlos te ayuda a no castigarte por intentar cosas."),
      R("Un ejercicio para el próximo entrenamiento: elige tu gesto para soltar el error y úsalo cada vez que falles, también en los ejercicios fáciles. Al final de la sesión, piensa cuántas veces lo has usado y si te ha ayudado a volver más rápido. Si te sirve, apúntalo en las notas de la sesión."),
      R("Una nota para después del partido. Analizar los errores es útil, pero en frío. Al terminar, apunta uno o dos que quieras trabajar y qué vas a hacer distinto. En la pista no es el momento."),
      R("Y si los errores te pesan mucho más allá del partido, habla con alguien de confianza. Por ejemplo, si te quitan las ganas de jugar o te afectan fuera de la pista. Puede ser tu entrenador, tu familia o un profesional de la salud. Pedir ayuda también es parte de cuidarse."),
      R("Para terminar, un resumen que puedes llevarte a la pista: el error ya ha pasado y no se puede cambiar; la siguiente acción todavía no ha pasado y sí depende de ti. Reconoce, suelta y vuelve. Tres segundos, siempre iguales."),
      R("Gracias por escuchar. En la sección tienes una práctica guiada para ensayar esta rutina."),
    ],
  },
  {
    id: "podcast-visualizar",
    tipo: "podcast",
    titulo: "Imaginar para preparar: cómo visualizar bien",
    tema: "visualizacion",
    momentos: ["antes-entrenar", "antes-partido"],
    resumen: "Qué es visualizar, qué detalles incluir y cómo usarlo antes de entrenar o competir.",
    segmentos: [
      R("Visualizar es imaginar con detalle una acción antes de hacerla. No es soñar despierto con ganar el partido, sino ensayar en la cabeza gestos y decisiones concretas, como si estuvieras en la pista."),
      R("Suele servir más cuanto más se parece a la realidad. Por eso conviene imaginarla desde tus propios ojos, no como si te vieras en una grabación. Ves la portería que tienes delante, al defensor que se acerca, al compañero que te pide el balón."),
      R("Incluye detalles de todos los sentidos. El bote del balón en la pista, el sonido de las zapatillas, la voz del portero ordenando la defensa. Y lo que notas en el cuerpo: el apoyo del pie, el contacto con la planta, el giro de la cadera."),
      R("Imagina la acción a velocidad real. Puedes empezar despacio para fijarte en algo concreto, pero termina siempre a la velocidad del partido. En fútbol sala todo es rápido, y la imagen también tiene que serlo."),
      R("Imagina la acción bien hecha. Si en la imagen te sale mal, para y vuelve a empezar. No se trata de engañarte, sino de ensayar el gesto correcto."),
      R("¿Qué visualizar? Lo más útil suele ser lo que se repite mucho en tu posición. Si eres ala, recibir orientado y encarar. Si eres cierre, la salida de balón ante presión. Si eres pívot, recibir de espaldas y girar o descargar. Si eres portero, la colocación y la salida en uno contra uno."),
      R("¿Cuándo? Unos minutos antes de entrenar o en la rutina previa al partido. También en el descanso, para preparar la primera acción de la segunda parte. Con dos o tres repeticiones de una acción suele bastar."),
      R("Un error frecuente es visualizar solo el resultado: el balón entrando en la portería, la celebración. Eso puede motivar, pero ensaya poco. Lo útil es el proceso: lo que miras, la decisión, el gesto. El resultado viene después."),
      R("También puedes visualizar situaciones difíciles para prepararte: una presión alta del rival, un saque de banda en tu campo con poco tiempo, un balón dividido. Imagínate resolviéndolas con calma y con la decisión correcta. Si en la pista aparece esa situación, ya la habrás ensayado."),
      R("Si te cuesta imaginar, empieza por algo más sencillo: tu propio calentamiento, paso a paso. Después pasa a acciones con balón y, por último, a situaciones de partido. Y no pasa nada si la imagen no es nítida: con la práctica suele ganar detalle."),
      R("Para los porteros funciona igual: la colocación según el balón, el paso adelante para reducir el ángulo, la caída hacia el lado correcto. Imaginarlo antes puede ayudarte a reconocerlo cuando llega."),
      R("Igual que la técnica, la visualización mejora con la práctica. Las primeras veces cuesta mantener la imagen o se mezclan pensamientos. Es normal. Vuelve a la imagen con calma, sin enfadarte."),
      R("Un último consejo: combina la visualización con la práctica real. Si hoy has imaginado tu control orientado, búscalo en el primer ejercicio del entrenamiento y comprueba cómo sale. La imagen y el gesto se ayudan entre sí."),
      R("En esta sección tienes una práctica guiada para visualizar tu primera acción. Úsala unas cuantas veces y ve ajustándola a tu posición."),
      R("Gracias por escuchar. En el próximo episodio hablamos de confianza y de lo que depende de ti."),
    ],
  },
  {
    id: "podcast-confianza",
    tipo: "podcast",
    titulo: "Confianza: lo que depende de ti",
    tema: "confianza",
    momentos: ["antes-partido", "despues"],
    resumen: "Una confianza que se apoya en lo que haces y en lo que controlas, no solo en los resultados.",
    segmentos: [
      R("Se habla mucho de confianza, como si fuera algo que se tiene o no se tiene. En la práctica, la confianza que sirve en la pista se parece más a una conclusión: «he hecho esto antes, puedo volver a hacerlo»."),
      R("Por eso conviene apoyarla en cosas concretas. No en «soy bueno» o «hoy vamos a ganar», sino en acciones que ya has hecho: el control orientado que te salió en el último entrenamiento, el pase entre líneas que diste el sábado, la parada en el uno contra uno."),
      R("Un ejercicio sencillo: al terminar cada entrenamiento, apunta dos acciones que te salieron bien. Concretas, con detalle. Antes de un partido, repasa esa lista. Es tu propia prueba de lo que sabes hacer."),
      R("La segunda base de la confianza es fijarte en lo que depende de ti. El resultado depende de muchas cosas: el rival, el árbitro, la suerte. Tu esfuerzo, tu colocación, tu comunicación con los compañeros y tu actitud después de un error dependen de ti."),
      R("Pon un objetivo que controles. Por ejemplo: presionar fuerte al primer pase. O hablar en cada defensa. Así sientes que haces tu parte, aunque el marcador no acompañe."),
      R("La tercera base es cómo te hablas. Muchos jugadores se dicen en la pista cosas que nunca le dirían a un compañero. Prueba a hablarte como hablarías a un amigo del equipo: claro, corto y en positivo. «Venga, siguiente». «Bien la ayuda». «Mira antes»."),
      R("Los entrenamientos son el mejor sitio para construir confianza. Cada vez que repites un gesto con atención, añades una prueba más a tu lista. Por eso merece la pena entrenar con intención, aunque el ejercicio parezca sencillo: la confianza del sábado se fabrica entre semana."),
      R("Compararte con otros suele restar. Siempre habrá alguien más rápido o más técnico. Es más útil compararte contigo mismo: cómo controlabas hace un mes y cómo controlas ahora, cuántas veces miras antes de recibir, cuánto hablas en defensa. Esos avances son tuyos."),
      R("Los errores no borran la confianza si la tienes apoyada en cosas concretas. Un mal pase no anula los cien buenos de las últimas semanas. Cuando dudes en un partido, vuelve a una acción sencilla que domines: un pase corto seguro, un control con la planta. Recupera el ritmo desde lo fácil."),
      R("Y ayuda a tus compañeros a sentirse capaces: reconoce en voz alta lo que hacen bien. Un equipo que se habla así suele jugar más suelto. La confianza se entrena, igual que el pase."),
      R("La confianza también tiene días malos. Una racha de fallos, un partido en el banquillo, una crítica. En esos días, vuelve a lo concreto: tu lista de acciones bien hechas y tus tareas para el próximo entrenamiento."),
      R("Y si lo que sientes va más allá de un mal día, si te cuesta disfrutar del deporte durante mucho tiempo, cuéntaselo a alguien de confianza o a un profesional de la salud."),
      R("En la sección tienes la práctica guiada «Tres acciones bien hechas», pensada para hacerla antes de entrenar, en el descanso o al terminar. Hazla unos días seguidos y mira si te ayuda a llegar con otra cara al entrenamiento."),
      R("Gracias por escuchar."),
    ],
  },
  {
    id: "podcast-portero",
    tipo: "podcast",
    titulo: "Porteros: estar dentro del partido sin tocar balón",
    tema: "concentracion",
    momentos: ["antes-partido", "descanso-partido"],
    resumen: "Cómo mantener la atención durante los minutos sin acción y estar listo para el momento decisivo.",
    segmentos: [
      R("El portero de fútbol sala vive una situación particular. Puede pasar varios minutos sin tocar el balón y, de repente, tener que resolver un uno contra uno en menos de un segundo. Mantenerse dentro del partido en esos minutos es parte de su trabajo."),
      R("Una forma de hacerlo es tener tareas también cuando el balón está lejos. Colocarse según dónde está el balón. Hablar con la defensa: quién toma al pívot, quién cubre la espalda. Anticipar dónde puede terminar la jugada."),
      R("Hablar es especialmente útil. Ordenar a los compañeros te obliga a seguir la jugada, y además ayuda al equipo. Hablar te ayuda a no desconectarte."),
      R("Otra herramienta es una pequeña rutina de activación cuando el balón entra en tu campo. Por ejemplo: pies en posición base, peso hacia delante, una respiración corta y la mirada en el balón. Repetida siempre igual, se convierte en una señal: ahora me toca."),
      R("Después de un gol en contra, el portero necesita su propia rutina para el error. Reconocer lo que ha pasado sin castigarse, soltarlo con un gesto y volver: colocarse, hablar con la defensa y preparar la siguiente jugada."),
      R("En el descanso, aprovecha para revisar dos cosas: qué está haciendo el rival en ataque y qué tienes que ordenar en la segunda parte. Y prepara tu primera acción: la primera salida o el primer pase."),
      R("Antes del partido, además del calentamiento con balón, dedica un par de minutos a visualizar situaciones típicas: un tiro desde el lateral, un uno contra uno, un saque rápido para iniciar un ataque."),
      R("Una idea práctica es dividir el partido en pequeñas tareas. Cada vez que el balón cambia de campo, comprueba tres cosas: dónde está el balón, dónde está el pívot rival y cómo están colocados tus defensores. Esa revisión rápida te mantiene conectado aunque no toques el balón durante minutos."),
      R("El portero también participa en el ataque. Pide el balón para iniciar la jugada y ofrece una línea de pase atrás, dentro de lo que permite el reglamento: cuatro segundos con el balón en tu mitad y sin volver a recibirlo de un compañero en tu campo hasta que lo toque un rival. Y piensa en el saque rápido cuando atrapas el balón. Tener esas tareas en la cabeza evita la desconexión y te da protagonismo con los pies."),
      R("El frío también juega en contra: si pasas mucho tiempo sin moverte, puedes notar el cuerpo frío y más lento. Muévete dentro del área, cambia el peso de un pie a otro y mantén las manos activas, sin cansarte."),
      R("Trabaja tu rutina de activación igual que trabajas las paradas: en los entrenamientos, cada vez que el balón entra en tu campo, haz la misma secuencia. Así te será más fácil que salga en el partido."),
      R("Ser portero también es convivir con errores muy visibles. Recuerda que una parada no te define, ni un gol en contra tampoco. Lo que depende de ti es tu preparación, tu colocación y lo que haces en la siguiente jugada."),
      R("Y cuida tu propia confianza: después de cada entrenamiento, recuerda una parada, una salida o un pase con el pie que te salieron bien. Apóyate en esas acciones concretas cuando el partido se complique, igual que un jugador de campo se apoya en su control o en su pase seguro."),
      R("En la sección tienes prácticas de anclaje y de rutina para el error que puedes adaptar a tu posición. Pruébalas en los entrenamientos antes de usarlas en un partido."),
      R("Gracias por escuchar."),
    ],
  },
];

const POR_ID = new Map(SESIONES_MENTE.map((s) => [s.id, s]));

export function sesionMentePorId(id: string): SesionMente | undefined {
  return POR_ID.get(id);
}

// ── Prepararme para Flow ──

export interface Bloque {
  id: string;
  titulo: string;
  objetivos: Objetivo[];
  momentos: Momento[];
  duracionSeg: number;
  pasos: string[];
  /** Es un bloque de respiración: la rutina empieza siempre por uno. */
  respiracion?: boolean;
  /** Práctica guiada relacionada, para hacerla con más detalle. */
  sesionId?: string;
  /** Bloques que dicen casi lo mismo: no van en la misma rutina. */
  excluye?: string[];
  /** Bloque de activación: con ese objetivo, va justo antes del cierre para llegar activado. */
  activo?: boolean;
}

const TODOS: Momento[] = ["antes-entrenar", "antes-partido", "descanso-partido", "despues"];
const ANTES: Momento[] = ["antes-entrenar", "antes-partido"];

export const BLOQUES: Bloque[] = [
  {
    id: "respiracion-4-6",
    titulo: "Respiración 4-6",
    objetivos: ["calma", "concentracion"],
    momentos: TODOS,
    duracionSeg: 60,
    respiracion: true,
    pasos: ["Toma aire por la nariz en cuatro tiempos.", "Suéltalo despacio en seis.", "Repite seis veces. Si te mareas, vuelve a respirar normal."],
    sesionId: "respiracion-4-6",
  },
  {
    id: "respiracion-activacion",
    titulo: "Respiraciones para activarte",
    objetivos: ["activacion"],
    activo: true,
    momentos: ["antes-entrenar", "antes-partido", "descanso-partido"],
    duracionSeg: 45,
    respiracion: true,
    pasos: [
      "Tres respiraciones, solo tres: toma aire rápido por la nariz y suéltalo con fuerza por la boca.",
      "Si notas hormigueo o mareo, para y respira normal.",
      "Sacude brazos y piernas.",
    ],
  },
  {
    id: "anclaje",
    titulo: "Anclaje en la pista",
    objetivos: ["concentracion", "calma"],
    momentos: ["antes-entrenar", "antes-partido", "descanso-partido"],
    duracionSeg: 60,
    pasos: ["Nombra en silencio cinco cosas que ves, cuatro que oyes y tres que notas en el cuerpo.", "Termina con dos cosas que vas a hacer bien hoy."],
    sesionId: "anclaje-pista",
  },
  {
    id: "palabra-clave",
    titulo: "Palabra clave",
    objetivos: ["concentracion", "confianza"],
    momentos: ["antes-entrenar", "antes-partido", "descanso-partido"],
    duracionSeg: 30,
    pasos: ["Elige una palabra corta para tu primera acción: «mira», «apoyo», «rápido».", "Dítela una vez en voz baja."],
  },
  {
    id: "visualizar-primera-accion",
    titulo: "Visualiza tu primera acción",
    objetivos: ["confianza", "concentracion"],
    momentos: ANTES,
    duracionSeg: 90,
    pasos: ["Imagina, desde tus propios ojos, tu primera acción del día.", "Mira antes de recibir, controla orientado y termina la acción.", "Repítela a velocidad real."],
    sesionId: "visualizacion-primera-accion",
  },
  {
    id: "visualizar-situaciones",
    titulo: "Visualiza dos situaciones del partido",
    objetivos: ["concentracion", "confianza"],
    momentos: ["antes-partido"],
    duracionSeg: 120,
    pasos: ["Elige una situación de ataque y otra de defensa típicas de tu posición.", "Imagina cada una dos veces, bien hecha y a velocidad real."],
  },
  {
    id: "tres-acciones",
    titulo: "Tres acciones bien hechas",
    objetivos: ["confianza"],
    momentos: TODOS,
    duracionSeg: 60,
    pasos: ["Recuerda tres acciones concretas que te salieron bien.", "Elige una y dite en una frase qué hiciste bien."],
    sesionId: "confianza-tres-acciones",
  },
  {
    id: "plan-descanso",
    titulo: "Una cosa a mantener y una a cambiar",
    // Cierre fijo del descanso: vale para cualquier objetivo.
    objetivos: ["concentracion", "calma", "confianza", "activacion"],
    momentos: ["descanso-partido"],
    duracionSeg: 60,
    pasos: ["Piensa en una cosa que está saliendo bien y que quieres mantener.", "Y en una que quieres cambiar en la segunda parte. Concreta: dónde colocarte, a quién ayudar."],
  },
  {
    id: "reset-error",
    titulo: "Ensaya la rutina para el error",
    objetivos: ["calma", "concentracion"],
    momentos: ["antes-entrenar", "antes-partido", "descanso-partido"],
    duracionSeg: 45,
    pasos: ["Imagina un error típico tuyo.", "Reconoce con una palabra, suelta con tu gesto y vuelve: mira el balón y colócate."],
    sesionId: "reset-error",
  },
  {
    id: "activacion-movimiento",
    titulo: "Activa el cuerpo",
    objetivos: ["activacion"],
    activo: true,
    momentos: ["antes-entrenar", "antes-partido", "descanso-partido"],
    duracionSeg: 90,
    pasos: [
      "Movilidad dinámica suave: tobillos, cadera y hombros.",
      "Si tienes espacio libre y buen suelo: dos salidas cortas de 5 metros a ritmo progresivo, sin llegar al máximo.",
      "No sustituye al calentamiento del equipo.",
    ],
  },
  {
    id: "escaneo",
    titulo: "Recorre el cuerpo y suelta tensión",
    objetivos: ["calma"],
    momentos: ["despues"],
    duracionSeg: 120,
    pasos: ["Recorre el cuerpo de los pies a la cabeza con la atención.", "Donde notes tensión, suéltala un poco al echar el aire."],
    sesionId: "bajar-revoluciones",
  },
  {
    id: "repaso",
    titulo: "Repaso de la sesión",
    objetivos: ["confianza", "calma"],
    excluye: ["tres-acciones"],
    momentos: ["despues"],
    duracionSeg: 90,
    pasos: ["Dos cosas que hiciste bien hoy.", "Una que quieres mejorar en el próximo entrenamiento y cómo vas a hacerlo."],
  },
  {
    id: "intencion",
    titulo: "Tu intención para hoy",
    objetivos: ["concentracion", "confianza", "calma", "activacion"],
    momentos: ANTES,
    duracionSeg: 30,
    pasos: ["Dite en una frase qué quieres hacer hoy en la pista. Algo que dependa de ti.", "A partir de aquí, solo la siguiente acción."],
  },
];

export interface Rutina {
  bloques: Bloque[];
  totalSeg: number;
  aviso?: string;
}

/**
 * Rutina «Prepararme para Flow». Empieza con la respiración 4-6, prioriza los bloques del objetivo
 * elegido sin pasarse del tiempo y los ordena con sentido:
 * - lo tranquilo primero (anclaje, visualización…), la palabra clave al final, y con el objetivo
 *   «activación» los bloques activos justo antes del cierre, para llegar activado;
 * - antes de entrenar o de un partido cierra con la intención; en el descanso, con una cosa a mantener y
 *   otra a cambiar.
 * Determinista: la misma elección da la misma rutina.
 */
export function prepararmeParaFlow({ momento, minutos, objetivo }: { momento: Momento; minutos: number; objetivo: Objetivo }): Rutina {
  const presupuesto = minutos * 60;
  const tope = presupuesto + 15;
  const compatibles = BLOQUES.filter((b) => b.momentos.includes(momento));
  const inicio = compatibles.find((b) => b.id === "respiracion-4-6")!;
  const idCierre = momento === "descanso-partido" ? "plan-descanso" : momento === "despues" ? undefined : "intencion";
  const cierre = idCierre ? compatibles.find((b) => b.id === idCierre) : undefined;

  const elegidos: Bloque[] = [];
  let total = inicio.duracionSeg + (cierre?.duracionSeg ?? 0);
  const excluido = (b: Bloque) =>
    elegidos.some((x) => x.excluye?.includes(b.id) || b.excluye?.includes(x.id)) ||
    // La activación solo entra si es el objetivo: no se activa a quien busca calma.
    (b.activo === true && objetivo !== "activacion");
  const candidatos = compatibles
    .filter((b) => b !== inicio && b !== cierre)
    .map((b, i) => ({ b, i, encaja: b.objetivos.includes(objetivo) ? 0 : 1 }))
    .sort((x, y) => x.encaja - y.encaja || x.i - y.i)
    .map((x) => x.b);
  for (const b of candidatos) {
    if (total + b.duracionSeg <= tope && !excluido(b)) {
      elegidos.push(b);
      total += b.duracionSeg;
    }
  }
  // Orden: tranquilos (en el orden del catálogo), palabra clave y, por último, los activos.
  const orden = (b: Bloque) => (b.activo ? 2 : b.id === "palabra-clave" ? 1 : 0);
  const medio = [...elegidos].sort((a, b) => orden(a) - orden(b) || BLOQUES.indexOf(a) - BLOQUES.indexOf(b));
  const bloques = [inicio, ...medio, ...(cierre ? [cierre] : [])];
  const aviso =
    total < presupuesto * 0.7
      ? objetivo === "activacion"
        ? `Con este momento y objetivo hay prácticas para unos ${Math.round(total / 60)} minutos.`
        : `Con este momento y objetivo hay prácticas para unos ${Math.round(total / 60)} minutos; puedes repetir la respiración 4-6 hasta completar el tiempo.`
      : undefined;
  return { bloques, totalSeg: total, ...(aviso ? { aviso } : {}) };
}
