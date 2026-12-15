/**
 * Lote 117: lo que faltaba en las fichas de la guía táctica para decidir en el juego. Para cada tema estratégico:
 * - `evitar`: cuándo no conviene (sus riesgos o desventajas);
 * - `siFalla`: qué hacer si la primera opción no sale.
 *
 * Son criterios de entrenamiento generales (nivel de evidencia «P», práctica habitual), no reglas universales: cada
 * entrenador los adapta. Se guardan aparte para revisarlos juntos y se añaden a las entradas en `guia-tactica.ts`.
 */
export const DECISIONES_GUIA: Readonly<Record<string, { evitar?: string; siFalla: string }>> = {
  "pos-portero-jugador": {
    evitar: "Con el marcador a favor, sin haberlo entrenado o si vuestro pase no es seguro bajo presión: una pérdida suele acabar en gol en contra.",
    siFalla: "Si no aparece el pase de ventaja, se circula otra vez por fuera; si se pierde, todos vuelven por dentro y el más cercano tapa el tiro lejano a portería vacía.",
  },
  "at-circulacion": {
    evitar: "Cuando hay contraataque posible: circular le da tiempo al rival para colocarse.",
    siFalla: "Si tras varios cambios de lado no aparece la ventaja, créala con una pared, un bloqueo o un tercer hombre, o vuelve atrás y empieza de nuevo.",
  },
  "at-amplitud-profundidad": {
    evitar: "Abrirse siempre al máximo contra una presión muy alta: los pases se alargan y se pueden interceptar.",
    siFalla: "Si nadie recibe entre líneas, uno baja a apoyar o cambia de altura para que su defensor tenga que decidir.",
  },
  "at-fijar-y-cambiar": {
    evitar: "Cuando el defensor no sale: conducir hacia él sin que se comprometa solo te mete en su sitio.",
    siFalla: "Si el defensor no salta, sigue conduciendo y remata o encara; si te tapa a tiempo, asegura atrás.",
  },
  "at-desmarques": {
    evitar: "Desmarques de ruptura cuando el poseedor está presionado y no puede levantar la cabeza: necesita un apoyo cerca.",
    siFalla: "Si no te la pasan, no te quedes en ese espacio: sal para dejárselo a otro y vuelve a ofrecerte.",
  },
  "at-combinaciones": {
    evitar: "Con dos defensores junto al balón: la devolución se intercepta. Primero hay que dejar a uno de ellos fuera.",
    siFalla: "Si el defensor sigue al que corre, quien recibió tiene espacio para girarse o conducir: que mire antes de devolver.",
  },
  "at-tercer-hombre": {
    evitar: "Si el defensor del apoyo se anticipa siempre, el primer pase no llega: gana antes la posición o cambia de receptor.",
    siFalla: "Si el que llega desde atrás está vigilado, el apoyo puede girarse o devolver atrás y empezar de nuevo.",
  },
  "at-bloqueos": {
    evitar: "Contra una defensa en zona: no hay marcas que cruzar y quien bloquea solo resta un jugador al ataque.",
    siFalla: "Si los defensores cambian la marca, quien bloquea suele quedar libre al abrirse hacia el balón justo después del bloqueo.",
  },
  "at-rotaciones": {
    evitar: "Rotar por rotar contra una zona bien colocada (mueves jugadores, no defensores), y nunca si deja al equipo sin nadie por detrás del balón.",
    siFalla: "Si nadie queda libre, se conserva el balón con el pase seguro y se empieza otra rotación desde el otro lado.",
  },
  "at-contra-zona": {
    evitar: "Los tiros lejanos sin preparar y los pases interiores forzados por impaciencia: es lo que la zona espera.",
    siFalla: "Si la zona no se mueve, cambia el ritmo: una pausa y dos pases rápidos, o un tiro con el rechace preparado para obligarla a salir.",
  },
  "at-contra-presion": {
    evitar: "Insistir en la salida corta cuando el rival tiene más jugadores en tu campo y nadie está libre: pierdes cerca de tu portería.",
    siFalla: "Si no hay pase seguro, juega largo al pívot o a la banda contraria; mejor fuera de banda que perderla en el centro.",
  },
  "at-finalizacion": {
    evitar: "Rematar por rematar con un compañero mejor colocado o con el ángulo muy cerrado.",
    siFalla: "Si el portero adivina tu intención, el pase atrás o al segundo palo suele estar libre; si no hay remate, conserva el balón.",
  },
  "dm-coberturas-ayudas": {
    evitar: "Ayudar cuando tu atacante está solo y es más peligroso que el balón: dejar libre al del segundo palo es peor.",
    siFalla: "Si la ayuda llega tarde, quien está ante el balón temporiza retrocediendo hasta que vuelva el superado.",
  },
  "dm-basculacion": {
    evitar: "Moveros todos con cada pase cuando el rival cambia de lado muy rápido: llegaréis tarde. Contra eso, cerrad el centro y que salga solo el más cercano.",
    siFalla: "Si el cambio de lado os supera, el más cercano frena sin entrar y el resto se recoloca por dentro.",
  },
  "dm-lineas-pase": {
    evitar: "Anticipar sin cobertura detrás o contra un pasador que disimula bien: un amago te deja fuera de la jugada.",
    siFalla: "Si no llegas al corte, frena y vuelve a colocarte entre tu rival y la portería.",
  },
  "dm-presion": {
    evitar: "Con mucho cansancio, con faltas acumuladas o si el rival sale bien a un toque o con el portero: una presión descoordinada deja espacio a la espalda.",
    siFalla: "Si superan la primera línea, se deja de presionar y se repliega por dentro; el más cercano frena el balón.",
  },
  "dm-alturas": {
    evitar: "Elegir la altura por costumbre: contra un rival que sale bien con el portero, la presión en toda la pista le regala superioridades.",
    siFalla: "Si superan vuestra presión, bajad todos a la vez a la siguiente altura en vez de perseguir el balón.",
  },
  "dm-cambio-marca": {
    evitar: "Cambiar en todos los cruces cuando los atacantes son muy distintos (un pívot fuerte contra tu defensor más ligero): acordad excepciones.",
    siFalla: "Si el cambio sale mal y queda uno libre, el más cercano sale a él y el resto se cierra en la zona de remate.",
  },
  "dm-pivot": {
    evitar: "Anticiparse al pívot cuando el pasador tiene tiempo para el pase por encima o a la espalda.",
    siFalla: "Si el pívot se gira, oriéntalo hacia fuera mientras llega la ayuda del ala más cercano.",
  },
  "dm-superioridad-inferioridad": {
    evitar: "Salir a presionar en inferioridad sin una señal clara: dejas libre a quien remata.",
    siFalla: "Si el pase supera a quien frena, el siguiente sale al remate y el portero cubre el segundo palo.",
  },
  "tr-tras-perder": {
    evitar: "Presionar tras perder en inferioridad o lejos del balón: entonces conviene replegar.",
    siFalla: "Si la presión no roba en los primeros segundos, todos repliegan por dentro sin perseguir.",
  },
  "tr-tras-recuperar": {
    evitar: "Correr al contraataque cuando el rival ya ha vuelto con tantos como vosotros: perderéis el balón sin ventaja.",
    siFalla: "Si el primer pase adelante está tapado, asegura y empieza el ataque posicional.",
  },
  "tr-contraataque": {
    evitar: "Cuando la superioridad es solo aparente porque llegan defensores por detrás: mejor asegurar.",
    siFalla: "Si el defensor no sale a por el balón, quien conduce remata; si llegan más defensores, se para y se asegura.",
  },
  "tr-evitar-contras": {
    evitar: "Atacar con todos en campo rival antes de terminar la jugada, salvo con un portero-jugador decidido y entrenado.",
    siFalla: "Si se pierde, el más cercano tapa el primer pase y el cierre retrocede de cara al balón.",
  },
  "sis-31": {
    evitar: "Sin un pívot que aguante de espaldas, o contra un rival que siempre se anticipa al pase al pívot.",
    siFalla: "Si el pívot no recibe, pasad a 4-0 (el pívot baja) o cambiad quién hace de pívot.",
  },
  "sis-40": {
    evitar: "Con jugadores poco acostumbrados a rotar, o contra una zona baja que no persigue: las rotaciones no arrastran a nadie.",
    siFalla: "Si las rotaciones no crean espacio, meted un pívot (paso a 3-1) para tener una referencia.",
  },
  "sis-22": {
    evitar: "Contra un rival que sale rápido a la contra: con dos arriba, atrás solo quedan dos.",
    siFalla: "Si los de arriba no reciben, uno baja y el sistema se convierte en un 3-1.",
  },
  "abp-banda": {
    evitar: "Las jugadas complicadas en campo propio: ahí lo que importa es no perder el balón.",
    siFalla: "Si nadie se libera, pase seguro atrás antes de los cuatro segundos.",
  },
  "abp-corner": {
    evitar: "Jugadas ensayadas en las que suben todos: si se pierde, el rival sale a la contra.",
    siFalla: "Si la primera opción está tapada, pase atrás al jugador que queda de equilibrio y se empieza el ataque.",
  },
  "abp-faltas": {
    evitar: "Jugadas de muchos toques: la barrera y el portero tienen tiempo para recolocarse.",
    siFalla: "Si el hueco no se abre, tiro fuerte a portería con alguien preparado para el rechace.",
  },
  "abp-defender": {
    evitar: "Repartir las marcas una vez colocado el balón: con cuatro segundos no da tiempo a organizarse.",
    siFalla: "Si una pantalla deja libre al tirador, el más cercano sale a tapar el tiro y el portero se coloca para el rechace.",
  },
  "pt-salidas": {
    evitar: "Salir cuando el atacante tiene el balón controlado y un compañero libre: te supera con el pase.",
    siFalla: "Si llegas tarde, frena y hazte grande: no te tires.",
  },
  "dm-segun-sistema": {
    evitar: "Obsesionarse con el sistema rival y olvidar los principios: el balón, la cobertura y la zona de remate van primero.",
    siFalla: "Si no sabéis cómo os atacan, volved a lo básico (uno al balón, otro cubre, el resto protege el centro) y ajustad en el tiempo muerto.",
  },
  "lec-leer-rival": {
    siFalla: "Si no lo tenéis claro, provocadlo: un desmarque largo o un cambio de lado rápido muestran si os defienden al hombre o en zona.",
  },
  "lec-plan-partido": {
    siFalla: "Si el plan no funciona, volved a lo básico (equilibrio, pase seguro, defender el centro) y usad el tiempo muerto para cambiar una sola cosa.",
  },
  "lec-superioridad": {
    siFalla: "Si has contado mal, la siguiente acción lo corrige: asegura el balón o retrocede a temporizar hasta que lleguen los compañeros.",
  },
};
