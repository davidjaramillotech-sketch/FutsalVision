/**
 * Ficha pedagógica de cada jugada de la cancha táctica (`escenas.ts`): para qué sirve, en qué fijarse
 * para decidir, los errores habituales y con qué ejercicios se practica. Práctica de campo [P].
 */

export type TipoJugada = "ataque" | "defensa" | "transicion" | "balon-parado" | "portero";

export const NOMBRE_TIPO_JUGADA: Record<TipoJugada, string> = {
  ataque: "Ataque",
  defensa: "Defensa",
  transicion: "Transición",
  "balon-parado": "Balón parado",
  portero: "Portero",
};

export interface FichaTactica {
  tipo: TipoJugada;
  objetivo: string;
  /** En qué fijarse para decidir bien. */
  claves: string[];
  errores: string[];
  /** Ejercicios de la biblioteca para practicarla. */
  ejercicios: string[];
}

export const FICHAS_TACTICAS: Readonly<Record<string, FichaTactica>> = {
  "pivot-girar-y-tirar": {
    tipo: "ataque",
    objetivo: "Que el pívot reciba de espaldas con un defensor encima, conserve el balón y gire hacia el lado libre para tirar, sin dejar al equipo expuesto a un contraataque.",
    claves: [
      "Cuerpo entre el defensor y el balón al recibir, con el brazo libre midiendo la distancia sin empujar.",
      "Girar hacia el lado por el que el defensor no puede cerrar, no hacia donde tiene el cuerpo.",
      "El jugador más retrasado se coloca atrás para cubrir si se pierde el balón.",
    ],
    errores: [
      "Girar de golpe antes de proteger el balón y dejárselo al defensor.",
      "Recibir con el cuerpo de frente al pase y sin ver la portería.",
      "Que nadie cubra atrás cuando el pívot gira.",
    ],
    ejercicios: ["jue-pivot-apoyo", "hab-giros-espalda", "hab-proteccion-cono"],
  },
  "marcaje-vaciar-y-entrar": {
    tipo: "ataque",
    objetivo: "Crear espacio contra un marcaje al hombre: uno se lleva a su marca fuera y otro entra en el hueco que deja.",
    claves: [
      "Quien se abre lo hace con convicción, para que su marca lo siga de verdad.",
      "El que entra arranca justo cuando el espacio se abre, no antes ni después.",
      "El pase va al hueco, a la carrera del compañero, y no a sus pies.",
    ],
    errores: [
      "Dos atacantes entran en el mismo espacio y se estorban.",
      "Abrirse despacio: la marca no sigue y no se crea el hueco.",
      "Pasar a los pies de quien entra, que frena y deja llegar a su marca.",
    ],
    ejercicios: ["tac-paralela-diagonal", "tac-pared", "jue-2v1-fijar"],
  },
  "zigzag-tiro": {
    tipo: "ataque",
    objetivo: "Conducir cambiando de dirección y terminar en tiro sin perder el control.",
    claves: ["Balón cerca del pie al girar.", "Cabeza arriba antes del último cono para mirar la portería."],
    errores: ["Toques largos entre conos.", "Frenar del todo antes de tirar."],
    ejercicios: ["reg-zigzag", "fin-tiro-conduccion"],
  },
  pared: {
    tipo: "ataque",
    objetivo: "Superar a un defensor combinando a un toque con un compañero.",
    claves: ["Acelerar nada más pasar.", "La devolución va al espacio, no a los pies."],
    errores: ["Esperar a ver llegar el pase para correr.", "Correr por el lado donde está el defensor."],
    ejercicios: ["tac-pared", "hab-paredes-movimiento"],
  },
  "pared-tiro": {
    tipo: "ataque",
    objetivo: "Usar al pívot como apoyo para llegar de cara a la portería y finalizar.",
    claves: ["El pívot deja el balón de cara.", "Mirar al portero antes de golpear."],
    errores: ["Pívot que controla y se la queda con el ala ya lanzada.", "Tirar siempre al primer palo."],
    ejercicios: ["fin-pared-tiro", "jue-pivot-apoyo"],
  },
  "paralela-diagonal": {
    tipo: "ataque",
    objetivo: "Abrir una línea de pase con dos desmarques distintos y complementarios.",
    claves: ["Leer dónde se coloca tu defensor.", "Moverse cuando el poseedor puede pasar."],
    errores: ["Los dos al mismo espacio.", "Desmarcarse demasiado pronto."],
    ejercicios: ["tac-paralela-diagonal"],
  },
  "rotacion-40": {
    tipo: "ataque",
    objetivo: "Mantener la posesión y abrir espacios sin un pívot fijo.",
    claves: ["Quien pasa se mueve y otro ocupa su sitio.", "Siempre hay alguien por detrás como seguridad."],
    errores: ["Rotar todos a la vez al mismo sitio.", "Pasar y quedarse."],
    ejercicios: ["tac-rotacion-40", "jue-4v4-condicionado"],
  },
  "cobertura-2v2": {
    tipo: "defensa",
    objetivo: "Defender en pareja: uno al balón y el otro protegiendo su espalda.",
    claves: ["El que cubre va en diagonal por detrás.", "Al pasar el balón, se intercambian los papeles."],
    errores: ["Los dos al balón.", "Cubrir en línea recta."],
    ejercicios: ["tac-cobertura", "def-cambio-marca"],
  },
  "uno-v-uno-porteros": {
    tipo: "transicion",
    objetivo: "Atacar y defender en continuidad con portero en las dos porterías.",
    claves: ["Reaccionar en cuanto cambia la posesión.", "El portero inicia rápido y mirando."],
    errores: ["Quedarse mirando tras el tiro.", "Sacar sin mirar al compañero."],
    ejercicios: ["tac-1v1-porteros", "jue-transicion-oleadas"],
  },
  "uno-contra-portero": {
    tipo: "ataque",
    objetivo: "Decidir entre tirar, picar o regatear cuando el portero sale.",
    claves: ["Mirar la salida del portero.", "Decidir antes de estar encima de él."],
    errores: ["Decidir tarde.", "Tirar siempre al mismo lado."],
    ejercicios: ["fin-1v-portero", "jue-finalizar-perseguido"],
  },
  "portero-desplazamientos": {
    tipo: "portero",
    objetivo: "Moverse entre los postes manteniendo la posición base y reduciendo el ángulo.",
    claves: ["Desplazarse sin cruzar los pies.", "Dar el paso adelante cuando el balón está controlado."],
    errores: ["Cruzar los pies.", "Salir demasiado y dejar la espalda."],
    ejercicios: ["por-desplazamientos"],
  },
  "dos-contra-uno": {
    tipo: "ataque",
    objetivo: "Convertir la ventaja de uno más en un remate claro.",
    claves: ["Fijar al defensor conduciendo hacia él.", "Pasar cuando se compromete, a unos 2 metros."],
    errores: ["Pasar sin atraer.", "Aguantar hasta chocar."],
    ejercicios: ["jue-2v1-fijar"],
  },
  "contraataque-3v2": {
    tipo: "transicion",
    objetivo: "Atacar rápido con tres calles antes de que la defensa se reordene.",
    claves: ["El central decide según qué defensor sale.", "El tercero llega al segundo palo."],
    errores: ["Meterse todos por el centro.", "Frenar para pensar: la defensa vuelve."],
    ejercicios: ["jue-3v2-finalizar", "jue-transicion-oleadas"],
  },
  "tercer-hombre": {
    tipo: "ataque",
    objetivo: "Llegar libre un jugador que no participa en el primer pase.",
    claves: ["El tercero arranca mientras el balón viaja al apoyo.", "El apoyo juega de primera."],
    errores: ["Esperar a que el apoyo controle para moverse.", "Mirar solo al balón y no ver al tercero."],
    ejercicios: ["jue-pivot-apoyo", "tac-pared"],
  },
  "sistema-31": {
    tipo: "ataque",
    objetivo: "Usar al pívot como referencia para hundir a la defensa y llegar desde atrás.",
    claves: ["Circular hasta abrir el pase al pívot.", "El que llega y el ala contraria se mueven a la vez."],
    errores: ["Pasar al pívot sin apoyo cercano.", "Nadie queda por detrás tras el pase."],
    ejercicios: ["jue-pivot-apoyo", "jue-4v3-superioridad"],
  },
  "sistema-22": {
    tipo: "ataque",
    objetivo: "Cambiar posiciones en un 2-2 sin perder el reparto en la pista.",
    claves: ["Corte en diagonal tras pasar.", "El delantero contrario baja a ocupar el sitio libre."],
    errores: ["Cortar los dos a la vez.", "Quedar tres arriba y uno atrás."],
    ejercicios: ["tac-rotacion-40", "jue-3v3-porteros"],
  },
  "presion-alta": {
    tipo: "defensa",
    objetivo: "Robar cerca de la portería rival forzando un pase interior arriesgado.",
    claves: ["Esperar fuera del área hasta que el balón está en juego.", "Orientar a la banda y tapar el centro."],
    errores: ["Presionar de uno en uno.", "Dejar sin vigilancia al jugador adelantado."],
    ejercicios: ["def-presion-salida", "jue-presion-tras-perdida"],
  },
  "corner-bloqueo": {
    tipo: "balon-parado",
    objetivo: "Liberar a un tirador en el saque de esquina con un arrastre y una pantalla.",
    claves: ["Cada uno sabe su papel antes de colocar el balón.", "La pantalla es quieta: sin empujar ni agarrar."],
    errores: ["Agotar los 4 segundos.", "Moverse todos al primer palo."],
    ejercicios: ["jue-corner-pantalla"],
  },
  "banda-pantalla": {
    tipo: "balon-parado",
    objetivo: "Crear un remate desde un saque de banda con una pantalla.",
    claves: ["Los rivales, a 5 metros.", "El tirador sale de la pantalla en el momento del saque."],
    errores: ["Pantalla en movimiento que choca: es falta.", "Sacar sin mirar quién ha quedado libre."],
    ejercicios: ["jue-banda-pantalla"],
  },
  "portero-jugador-5v4": {
    tipo: "ataque",
    objetivo: "Aprovechar la superioridad de cinco contra cuatro sin perder el balón.",
    claves: ["Circulación paciente hasta que aparezca el segundo palo.", "Tirar solo con ventaja clara."],
    errores: ["Pérdida en el centro con la portería vacía.", "Tiro lejano con un defensor delante."],
    ejercicios: ["jue-portero-jugador"],
  },
};
