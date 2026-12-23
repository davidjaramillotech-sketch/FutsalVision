import { describe, expect, it } from "vitest";
import { PREGUNTAS } from "@/domain/preguntas-propia";
import { buscarSaber, esFuerte, normalizarSaber } from "@/domain/saber";

/**
 * Preguntas libres (expansión de la IA propia, 2026-12-21): un conjunto de control con preguntas que NO están en la
 * biblioteca, escritas como las escribe la gente (sin acentos, coloquiales, con erratas, con rodeos). Mide si la IA
 * propia entiende preguntas nuevas, no si reconoce las suyas. Si una falla, se mejora el buscador o las claves de la
 * ficha, nunca se copia la pregunta al catálogo.
 */
const CONTROL: [string, string][] = [
  // Táctica: sistemas
  ["q diferencia hay entre jugar con pivot y sin pivot", "guia:sis-31"],
  ["mi equipo juega en linea de cuatro, como hacemos para que se mueva bien el balon", "guia:sis-40"],
  ["el entrenador quiere que juguemos 2 2, eso para que sirve", "guia:sis-22"],
  ["tengo jugadores muy rapidos pero poco tecnicos, que dibujo uso", "guia:sis-elegir"],
  // Táctica: ataque
  ["como rompemos un equipo que se encierra atras", "guia:at-contra-zona"],
  ["nos aprietan arriba y perdemos el balon en la salida", "guia:at-contra-presion"],
  ["como hago para quedarme solo y que me la pasen", "guia:at-desmarques"],
  ["que es eso de dar y ir", "guia:at-combinaciones"],
  ["para que sirve poner una pantalla al defensor", "guia:at-bloqueos"],
  ["como se hacen las permutas en ataque", "guia:at-rotaciones"],
  ["llegamos al area pero no rematamos bien", "guia:at-finalizacion"],
  // Táctica: defensa
  ["si mi compañero sale a presionar quien le cubre la espalda", "guia:dm-coberturas-ayudas"],
  ["como nos movemos todos juntos hacia el lado del balon en defensa", "guia:dm-basculacion"],
  ["como robo mas balones cortando pases", "guia:dm-lineas-pase"],
  ["el pivot rival nos destroza de espaldas, como lo paro", "guia:dm-pivot"],
  ["cuando el rival saca al portero de jugador como lo defendemos", "guia:dm-superioridad-inferioridad"],
  ["nos meten muchos goles a la contra", "guia:tr-evitar-contras"],
  ["que hago justo despues de perder la pelota", "guia:tr-tras-perder"],
  ["vamos dos contra uno hacia la porteria, que hago", "guia:tr-contraataque"],
  // Posiciones
  ["juego de ultimo hombre, que tengo que hacer", "guia:pos-cierre"],
  ["soy extremo, cual es mi trabajo en defensa", "guia:pos-ala"],
  ["que caracteristicas tiene que tener el delantero de espaldas", "guia:pos-pivot"],
  // Porteros
  ["donde me pongo bajo palos cuando tiran desde la banda", "guia:pt-colocacion"],
  ["el delantero viene solo contra mi, salgo o espero", "guia:pt-salidas"],
  ["como saco rapido con la mano siendo arquero", "guia:pt-juego-pies"],
  ["como mejoro los reflejos bajo palos", "por-lectura-reflejos"],
  // Técnica
  ["como paro el balon con la planta del pie", "tec-recepcion"],
  ["como recibo ya orientado hacia donde quiero ir", "tec-control-orientado"],
  ["como paso mejor el balon a un compañero", "tec-pase"],
  ["quiero aprender a driblar mejor en el uno contra uno", "tec-regate"],
  ["como engaño al defensa con el cuerpo", "tec-fintas"],
  ["como aguanto la pelota de espaldas sin que me la quiten", "tec-proteccion"],
  ["como chuto mas fuerte y colocado", "tec-tiro"],
  ["solo se jugar con la derecha", "tec-pierna-menos-habil"],
  ["como llevo el balon pegado al pie corriendo", "tec-conduccion"],
  // Físico
  ["como me pongo mas fuerte para el futsal", "fis-fuerza"],
  ["quiero arrancar mas rapido en los primeros metros", "fis-velocidad"],
  ["me canso mucho en la segunda parte", "fis-resistencia"],
  ["como evito lesionarme el tobillo", "fis-prevencion"],
  ["que hago el dia despues de un partido para recuperar", "fis-recuperacion"],
  ["como cambio de direccion mas rapido", "fis-agilidad"],
  // Entrenamiento
  ["como organizo un entrenamiento de hora y media", "ent-sesion"],
  ["que hago antes de empezar para no lesionarme y calentar bien", "ent-calentamiento"],
  ["como reparto la carga entre el lunes y el partido del sabado", "ent-semana"],
  ["hoy solo vinieron tres jugadores, que entreno", "ent-pocos-recursos"],
  ["tengo 20 minutos libres en casa, que hago", "ent-solo"],
  // Balón parado
  ["que jugadas puedo preparar para los corners", "guia:abp-corner"],
  ["como sacamos de banda para generar peligro", "guia:abp-banda"],
  ["como se tira el doble penal", "guia:abp-sin-barrera"],
  // Reglamento
  ["cuanto tiempo tengo para sacar de banda", "reg-saques"],
  ["que pasa si me sacan la roja", "reg-tarjetas"],
  ["puede el portero coger con la mano un pase de un compañero", "reg-portero"],
  ["cuanto dura un partido de futsal", "reg-basicas"],
  ["cuantos tiempos muertos hay por parte", "reg-cambios-tiempo"],
  // Análisis
  ["que miro cuando veo un partido de mi rival", "an-partido"],
  ["como evaluo a un jugador viendo el partido", "an-jugador"],
  // Mentalidad
  ["cuando fallo me hundo y juego peor", "men-errores"],
  ["me despisto mucho durante el partido", "men-concentracion"],
  ["tengo miedo antes de la final", "men-nervios"],
  // Entrenadores
  ["como corrijo a un jugador sin que se desmotive", "ent-corregir"],
  ["entreno a niños de 10 años, que priorizo", "ent-jovenes"],
  // Historia
  ["donde nacio el futbol sala", "his-origen"],
  ["que paises han ganado mas mundiales", "his-mundiales"],
  // Erratas
  ["como defiendo un 4-0 sin acer faltas", "guia:dm-segun-sistema"],
  ["que ace un buen pivote", "guia:pos-pivot"],
  ["como se hase una pared", "guia:at-combinaciones"],
  ["como juego de cierr", "guia:pos-cierre"],
];

/**
 * Segundo conjunto (2026-12-21): se escribió a ciegas después de ajustar el primero y dio un 53 % al medirlo por
 * primera vez. Sus fallos llevaron a tres arreglos generales (frases por raíz, peso por especificidad, palabras
 * compuestas enteras) y a claves nuevas en las fichas; ya no es ciego, pero vigila que esas mejoras no se pierdan.
 */
const CONTROL_2: [string, string][] = [
  ["mi equipo pierde muchos balones en el centro, como lo arreglo", "tec-bajo-presion"],
  ["que es una diagonal en futsal", "guia:at-desmarques"],
  ["como presionamos sin que nos superen con un pase", "guia:dm-presion"],
  ["cuando conviene meter un quinto jugador de campo", "guia:pos-portero-jugador"],
  ["que hago si el portero rival sale a jugar", "guia:dm-superioridad-inferioridad"],
  ["como juega el ala cuando el equipo defiende", "guia:pos-ala"],
  ["como bajo el balon que viene por arriba", "tec-recepcion"],
  ["consejos para tirar penaltis", "tec-tiro"],
  ["como saco al portero de la porteria para marcar", "tec-finalizacion"],
  ["que ejercicios hago para ser mas explosivo", "fis-fuerza"],
  ["tengo agujetas despues del partido, que hago", "fis-recuperacion"],
  ["cuantos dias a la semana deberia entrenar", "ent-semana"],
  ["como preparo la pretemporada", "ent-temporada"],
  ["que entreno si no tenemos portero", "ent-pocos-recursos"],
  ["mi portero no sabe jugar con los pies", "guia:pt-juego-pies"],
  ["el portero se tira antes de tiempo", "por-lectura-reflejos"],
  ["como colocamos la barrera en una falta", "por-comunicacion"],
  ["cual es la mejor jugada de estrategia para un corner", "guia:abp-corner"],
  ["como defendemos los saques de esquina del rival", "guia:abp-defender"],
  ["cuando se pita doble penalti", "reg-faltas"],
  ["se puede cambiar a un jugador en cualquier momento", "reg-cambios-tiempo"],
  ["el portero puede salir de su area", "reg-portero"],
  ["que significa la ley de la ventaja", "reg-arbitros"],
  ["como hago un informe del rival", "an-partido"],
  ["que cambio en el descanso si vamos perdiendo", "an-ajustes"],
  ["como no me agobio cuando el publico grita", "men-nervios"],
  ["como recupero la confianza tras una mala racha", "men-errores"],
  ["como motivo a mis jugadores", "men-preparacion"],
  ["como debo hablar a mis jugadores en un tiempo muerto", "ent-corregir"],
  ["como defino la forma de jugar de mi equipo", "ent-modelo-juego"],
  ["como gestiono que todos jueguen minutos", "ent-grupo"],
  ["cuando empezo el mundial de futsal", "his-mundiales"],
  ["por que brasil juega tan bien al futsal", "his-escuelas"],
  ["como gano un 1 contra 1 por banda", "tec-regate"],
  ["como me giro con el defensor pegado", "tec-giros"],
  ["como hacemos para no perder la posicion al atacar", "guia:tr-evitar-contras"],
  ["que es la amplitud en ataque", "guia:at-amplitud-profundidad"],
  ["como juego cuando hay superioridad numerica", "guia:lec-superioridad"],
  ["como miro antes de recibir", "guia:lec-mirar-antes"],
  ["como bloqueamos para liberar al tirador", "guia:at-bloqueos"],
];

/**
 * Tercer conjunto (2026-12-22): escrito a ciegas tras ampliar el conocimiento a 129 fichas; dio un 65 % al medirlo por
 * primera vez. Destapó dos defectos generales (una clave sin palabras con contenido, «comer», casaba con «cómo»; el
 * lematizador confundía «partido» con «parte») y dos huecos de conocimiento (defender el 1 contra 1 y la mano), ya
 * cubiertos. Quedan tres preguntas ambiguas sin resolver a propósito: se miden, no se fuerzan.
 */
const CONTROL_3: [string, string][] = [
  ["como hago para que mi equipo no se parta en dos", "guia:tr-evitar-contras"],
  ["el rival nos hace presion en toda la pista, que hacemos", "guia:at-contra-presion"],
  ["que significa fijar a un defensor", "guia:at-fijar-y-cambiar"],
  ["como se juega el 1 2 1", "guia:sis-31"],
  ["que hace el pivot cuando el equipo no tiene el balon", "guia:pos-pivot"],
  ["como presiona bien un ala", "guia:pos-ala"],
  ["que hago cuando me encaran rapido por banda", "def-1v1"],
  ["como bloco un tiro raso", "guia:pt-paradas"],
  ["el portero debe quedarse en la linea o adelantarse", "guia:pt-colocacion"],
  ["como juego de espaldas a la porteria", "tec-giros"],
  ["como golpeo con el exterior", "tec-pase"],
  ["como recibo un balon fuerte sin que se me escape", "tec-recepcion"],
  ["ejercicios de fuerza en casa sin pesas", "fis-fuerza"],
  ["como estiro despues de entrenar", "fis-recuperacion"],
  ["que como la noche antes del partido", "fis-alimentacion"],
  ["cuanto debe durar un calentamiento", "ent-calentamiento"],
  ["como planifico un mes de entrenamientos", "ent-temporada"],
  ["como entreno la tactica con solo seis jugadores", "ent-pocos-recursos"],
  ["que gana un equipo con la estrategia a balon parado", "guia:abp-faltas"],
  ["como tiro el penalti si estoy nervioso", "bp-penalti"],
  ["cuantos jugadores puede tener un equipo en pista", "reg-basicas"],
  ["que pasa si un jugador toca el balon con la mano", "reg-faltas"],
  ["cuanto dura un tiempo muerto", "reg-cambios-tiempo"],
  ["cuando acaba el castigo de la expulsion", "reg-tarjetas"],
  ["que apunto cuando veo jugar a mi equipo", "an-datos"],
  ["merece la pena grabar los partidos", "an-video"],
  ["como reviso mis errores despues de jugar", "an-autoanalisis"],
  ["como me motivo cuando no juego", "men-suplente"],
  ["siempre discuto con el arbitro", "men-emociones"],
  ["llevamos cinco partidos sin ganar", "men-derrotas"],
  ["como me pongo metas realistas", "men-objetivos"],
  ["como hago que el grupo este unido", "men-comunicacion"],
  ["que ejercicio hago si los jugadores se aburren", "ent-disenar-tareas"],
  ["cuantos jugadores convoco y como roto", "ent-dirigir-partido"],
  ["con que edad se empieza a especializar", "ent-jovenes"],
  ["que le digo a los padres que gritan", "ent-familias"],
  ["hay mundial de futsal para mujeres", "his-femenino"],
  ["desde cuando existe el mundial de la fifa", "his-mundiales"],
  ["que jugador necesita un 4-0", "pos-universal"],
  ["el portero tiene miedo cuando le chutan", "por-valentia"],
];

describe("preguntas libres (fuera del catálogo)", () => {
  it("los conjuntos de control no están copiados en la biblioteca", () => {
    const catalogo = new Set(PREGUNTAS.map((p) => normalizarSaber(p.texto)));
    expect([...CONTROL, ...CONTROL_2, ...CONTROL_3].filter(([q]) => catalogo.has(normalizarSaber(q)))).toEqual([]);
  });

  it.each([
    ["primer conjunto", CONTROL],
    ["segundo conjunto", CONTROL_2],
    ["tercer conjunto", CONTROL_3],
  ] as const)("entiende al menos el 90 %% de las preguntas nuevas del %s con su ficha correcta", (_, conjunto) => {
    const fallos = conjunto.filter(([q, id]) => {
      const [c] = buscarSaber(q, 1);
      return c?.ficha.id !== id || !esFuerte(c);
    }).map(([q, id]) => {
      const [c] = buscarSaber(q, 1);
      return `${q} → ${c?.ficha.id ?? "nada"} (${c?.puntos ?? 0}) esperado ${id}`;
    });
    const acierto = 1 - fallos.length / conjunto.length;
    expect(acierto, fallos.join("\n")).toBeGreaterThanOrEqual(0.9);
  });
});
