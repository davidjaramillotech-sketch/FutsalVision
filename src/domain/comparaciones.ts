/**
 * Comparaciones «así sí / así no» (lote 103). Son EXPLICACIONES ESCRITAS, no grabaciones: no hay vídeo propio ni con
 * permiso que muestre la ejecución correcta frente a la incorrecta. Cada una parafrasea los pasos y los errores de la
 * ficha del ejercicio (la prueba comprueba que el «así no» corresponde a un error de la ficha) y añade por qué importa
 * y cómo corregirlo, sin datos nuevos de carga ni consejos médicos.
 */

export interface Comparacion {
  ejercicioId: string;
  /** El detalle que se compara. */
  aspecto: string;
  asi: string;
  asiNo: string;
  porque: string;
  corregir: string;
  /** Hoy todas son texto; si algún día hay vídeo o ilustración propia del error, se indicará aquí. */
  tipo: "explicacion-escrita";
}

const c = (x: Omit<Comparacion, "tipo">): Comparacion => ({ ...x, tipo: "explicacion-escrita" });

export const COMPARACIONES: readonly Comparacion[] = [
  c({
    ejercicioId: "pas-interior-diana",
    aspecto: "Tobillo y pie de apoyo",
    asi: "Pie de apoyo al lado del balón, apuntando a la diana; tobillo firme y la pierna sigue hacia el objetivo.",
    asiNo: "Tobillo blando y el pie de apoyo delante o detrás del balón.",
    porque: "El tobillo firme transmite la fuerza y el pie de apoyo orienta el pase: si fallan, el pase sale flojo o desviado.",
    corregir: "Vuelve a 4 metros con el balón parado y no alargues la distancia hasta acertar 8 de 10.",
  }),
  c({
    ejercicioId: "tec-control-orientado",
    aspecto: "Hacia dónde va el primer toque",
    asi: "Mirar antes de recibir y controlar con la suela o el interior hacia el lado del cono.",
    asiNo: "Parar el balón debajo del cuerpo, sin haber mirado antes de recibir.",
    porque: "El control orientado ya te deja jugando; parado debajo del cuerpo necesitas otro toque y el rival llega.",
    corregir: "Gira la cabeza antes de cada pase para elegir cono, y alterna el lado y la pierna en cada repetición.",
  }),
  c({
    ejercicioId: "reg-zigzag",
    aspecto: "Balón cerca y vista arriba",
    asi: "Toques cortos con el interior y el exterior, el balón cerca del pie y la vista alternando entre el balón y lo que hay delante.",
    asiNo: "Mirar siempre al balón y alejarlo del pie al acelerar.",
    porque: "Con el balón lejos lo pierdes en cuanto aparece un rival, y sin levantar la vista no ves a quién pasar.",
    corregir: "Ve más despacio hasta que el balón no se separe del pie; acelera solo después.",
  }),
  c({
    ejercicioId: "reg-pie-a-pie",
    aspecto: "El cambio de ritmo",
    asi: "Toques cortos de un interior a otro con las rodillas flexionadas y, al recortar, un toque largo y acelerar.",
    asiNo: "Hacer el recorte al mismo ritmo, sin acelerar.",
    porque: "Lo que supera al defensor es el cambio de ritmo: al mismo ritmo, te acompaña.",
    corregir: "Elige una marca para el recorte y da tres pasos rápidos justo después.",
  }),
  c({
    ejercicioId: "fin-potencia-empeine",
    aspecto: "Cuerpo y superficie de golpeo",
    asi: "Pie de apoyo junto al balón, tobillo firme, punta del pie hacia abajo y golpeo con el empeine.",
    asiNo: "Echar el cuerpo hacia atrás al golpear, o golpear con la punta.",
    porque: "Con el cuerpo atrás el balón sale alto; con la punta se pierde el control del tiro.",
    corregir: "Busca un tiro raso a un lado de la portería; si se va alto, adelanta el pecho sobre el balón.",
  }),
  c({
    ejercicioId: "por-blocaje",
    aspecto: "Las manos y el primer paso",
    asi: "Ir hacia el balón; si va raso, rodilla al suelo y manos por detrás; a media altura, recogerlo contra el pecho.",
    asiNo: "Esperar el balón con las manos separadas.",
    porque: "Con las manos separadas el balón se cuela o rebota delante, donde llega el rival.",
    corregir: "Empieza con lanzamientos suaves con la mano y da un paso hacia cada balón.",
  }),
  c({
    ejercicioId: "por-caidas",
    aspecto: "El orden de los apoyos",
    asi: "Caer de lado apoyando muslo, cadera y costado, en ese orden, con las manos al balón.",
    asiNo: "Caer sobre el codo o la rodilla, o de espaldas en lugar de lado.",
    porque: "Caer de lado reparte el golpe y te deja de cara al juego; sobre el codo o la rodilla te haces daño.",
    corregir: "Practica primero sin balón y sobre una superficie blanda; pasa a cuclillas solo cuando la caída salga limpia.",
  }),
  c({
    ejercicioId: "rec-cadera-90-90",
    aspecto: "Dónde nace el movimiento",
    asi: "Girar las rodillas despacio y, al inclinarte, hacerlo desde la cadera con la espalda larga.",
    asiNo: "Forzar las rodillas hacia el suelo o encorvar la espalda al inclinarse.",
    porque: "Se busca mover la cadera sin dolor; forzar o encorvarse traslada la tensión a las rodillas y a la espalda.",
    corregir: "Llega solo hasta donde no duela, respira lento y apoya más las manos detrás si lo necesitas.",
  }),
  c({
    ejercicioId: "vel-frenada-controlada",
    aspecto: "La frenada",
    asi: "Pasos cortos y rápidos, cadera baja y el pie de delante con la rodilla flexionada; quieto dentro de la zona.",
    asiNo: "Frenar con una sola zancada larga y rígida, con el cuerpo echado hacia atrás.",
    porque: "Repartir la frenada en varios pasos cortos te da control para el siguiente movimiento; con una zancada rígida no lo tienes.",
    corregir: "Baja la velocidad hasta frenar siempre dentro de la zona, y súbela solo después.",
  }),
];

export function comparacionesDe(ejercicioId: string): Comparacion[] {
  return COMPARACIONES.filter((x) => x.ejercicioId === ejercicioId);
}
