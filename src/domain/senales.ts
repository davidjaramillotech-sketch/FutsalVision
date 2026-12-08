/**
 * Segunda forma de explicar cada lección: «si ves esto → haz esto». Resumen propio de lo que la lección ya dice
 * (no añade reglas ni afirmaciones nuevas); comparte su nivel de evidencia. Sirve de tarjetas de repaso.
 */

export interface Senal {
  /** La situación que se reconoce en la pista. */
  si: string;
  /** Qué conviene hacer. */
  haz: string;
}

const s = (si: string, haz: string): Senal => ({ si, haz });

export const SENALES: Readonly<Record<string, readonly Senal[]>> = {
  "perfil-corporal": [
    s("El balón viaja hacia ti y aún no has mirado.", "Mira por encima del hombro antes de que llegue."),
    s("Estás de espaldas al juego.", "Colócate de lado para ver el balón y el campo a la vez."),
    s("Un rival se acerca por un lado.", "Controla hacia el otro, con el pie ya abierto en esa dirección."),
  ],
  "pase-a-la-pierna": [
    s("Tu compañero tiene un rival pegado por un lado.", "Pásale al pie alejado del rival."),
    s("Tu compañero corre hacia un espacio libre.", "Pon el balón por delante, en su carrera."),
    s("Hay rivales cerca de la línea de pase.", "Pasa raso y firme: un pase flojo se intercepta."),
  ],
  "la-suela": [
    s("Necesitas parar el balón en seco y tenerlo cerca.", "Písalo con la suela, sin aplastarlo."),
    s("Un rival llega por un lado.", "Pisa y arrastra el balón al otro, con tu cuerpo en medio."),
    s("Al pisar el balón pierdes el equilibrio.", "Deja el peso en la pierna de apoyo."),
  ],
  "apoyo-sin-balon": [
    s("Hay un rival entre el balón y tú.", "Muévete a un lado hasta ver el balón libre."),
    s("Estás pegado a quien tiene el balón.", "Sepárate: si no, un solo rival os tapa a los dos."),
    s("Acabas de pasar.", "Vuelve a moverte para ofrecer otra línea de pase."),
  ],
  "saques-cuatro-segundos": [
    s("Vais a sacar de banda, esquina o meta.", "Acordad quién pide antes de colocar el balón: hay 4 segundos."),
    s("Saca el rival.", "Quédate a 5 metros como mínimo."),
    s("Sacas de banda y ves la portería sin portero.", "No tires directo: de saque de banda no vale el gol sin que otro toque el balón."),
  ],
  "entre-balon-y-porteria": [
    s("Tu atacante tiene el balón.", "Colócate en la línea entre el balón y el centro de tu portería."),
    s("Conduce hacia un lado.", "Ponte un poco por dentro y déjale la banda."),
    s("Te encara y quieres lanzarte.", "Flexiona las rodillas, ponte de lado y acompáñale."),
  ],
  "control-orientado": [
    s("Va a llegarte el balón.", "Mira antes dónde hay sitio."),
    s("Ves un espacio libre a un lado.", "Saca el primer toque hacia allí, a un paso."),
    s("Siempre orientas hacia el mismo lado.", "Alterna según dónde esté el rival."),
  ],
  "portero-angulo": [
    s("El balón se mueve de una zona a otra.", "Desplázate en arco, sin cruzar los pies."),
    s("Van a tirar.", "Párate en posición base antes del golpeo."),
    s("Estás pegado a la línea de gol.", "Adelántate un poco: queda menos portería libre."),
  ],
  "la-pared": [
    s("Tienes un defensor delante y un compañero cerca.", "Pasa y corre al espacio por el otro lado del defensor."),
    s("Acabas de soltar el balón.", "Acelera ya, sin esperar a ver cómo llega."),
    s("Eres quien devuelve.", "Devuelve a un toque y al espacio, no a los pies."),
  ],
  "paralela-y-diagonal": [
    s("Tu defensor te deja la banda.", "Corre en paralela."),
    s("Tu defensor te deja el centro.", "Corta en diagonal."),
    s("Tu compañero todavía no puede pasar.", "Espera: desmárcate cuando pueda dártela."),
  ],
  "amplitud-y-profundidad": [
    s("Estáis todos cerca del balón.", "Separaos: las dos bandas ocupadas y alguien adelantado."),
    s("Un compañero está a tu misma altura.", "Cambia de altura para abrir otra línea de pase."),
    s("Estás tan abierto que el pase no llega bien.", "Acércate lo justo para que llegue con garantías."),
  ],
  "presionar-y-cubrir": [
    s("Eres el más cercano al balón.", "Presiona y avisa: «voy»."),
    s("Tu compañero presiona.", "Colócate en diagonal por detrás, viendo balón y atacante."),
    s("El balón cambia de atacante.", "Intercambiad los papeles."),
  ],
  temporizar: [
    s("Defiendes tú solo contra dos.", "No salgas a por quien conduce: protege el centro."),
    s("Avanzan hacia tu portería.", "Retrocede despacio y amaga para que duden."),
    s("Llega un compañero.", "Has ganado el tiempo que buscabas: repartid las marcas."),
  ],
  "primer-segundo": [
    s("Acabas de perder el balón y eres el más cercano.", "Presiona de inmediato para frenar la salida."),
    s("Perdéis el balón y estás lejos.", "Vuelve por el centro."),
    s("Recuperáis y tenéis ventaja delante.", "Atacad antes de que se ordenen."),
  ],
  "faltas-acumuladas": [
    s("Vuestro equipo lleva cinco faltas.", "Defended con distancia: desde la sexta el tiro libre va sin barrera."),
    s("El rival contraataca lejos y ya lleváis cinco.", "No cortes la jugada con falta."),
    s("No sabes cuántas faltas lleváis.", "Pregúntalo: cambia cómo conviene defender."),
  ],
  "portero-pies-y-reloj": [
    s("Tienes el balón en tu mitad.", "Juégalo antes de 4 segundos, con las manos o con los pies."),
    s("Ya lo has jugado y un compañero te lo devuelve a propósito.", "No lo toques en tu mitad si no lo ha tocado antes un rival."),
    s("Vas a bloquear o recibir el balón.", "Mira antes para saber a quién jugar."),
  ],
  "uno-contra-uno-defensivo": [
    s("Sales hacia el atacante.", "Acércate rápido y frena a un paso largo."),
    s("Controla bien el balón.", "Aguanta de lado y cierra el centro: no metas el pie."),
    s("Se le separa el balón.", "Ahora sí: entra a robarlo."),
  ],
  interceptar: [
    s("Marcas a un posible receptor.", "Ponte algo fuera de la línea, viendo balón y receptor."),
    s("Llega un pase lento o anunciado.", "Da el paso adelante y córtalo."),
    s("No estás seguro de llegar.", "No saltes: dejarías tu espalda libre."),
  ],
  "cuando-regatear": [
    s("Ganar el duelo deja una línea de tiro o un compañero libre, y hay cobertura detrás.", "Regatea: frena o amaga y arranca antes que él."),
    s("Eres el último jugador de campo.", "No regatees: pasa o protege hasta tener apoyo."),
    s("Ya hay un compañero libre.", "Suéltala."),
  ],
  "elegir-remate": [
    s("Tienes un instante y ves al portero colocado.", "Interior, raso y hacia el poste contrario."),
    s("El defensor ya está encima.", "Golpeo corto y rápido, sin armar mucho la pierna."),
    s("El ángulo es muy cerrado y hay un compañero solo en el segundo palo.", "Pásasela."),
  ],
  repliegue: [
    s("Perdéis el balón y estás por delante de él.", "Retrocede por el centro, escalonado y sin lanzarte."),
    s("Estás por detrás de la jugada.", "Vuelve por el camino más corto a tu portería."),
    s("El segundo palo está vacío.", "Ocúpalo."),
  ],
  "corner-ensayado": [
    s("Tenéis un córner a favor.", "Acordad señal y papeles antes de colocar el balón."),
    s("Te toca hacer la pantalla.", "Ocupa el sitio y quédate quieto, sin empujar."),
    s("Te toca arrastrar a un defensor.", "Corre de verdad para abrir el hueco al tirador."),
  ],
  superioridad: [
    s("Atacáis con un jugador más y conduces tú.", "Avanza hacia un defensor hasta que salga."),
    s("El defensor se compromete contigo.", "Pasa al compañero que ha quedado libre."),
    s("No tienes el balón.", "Quédate separado: no acerques tu defensor al balón."),
  ],
  "sistemas-juego": [
    s("Queréis una referencia arriba.", "3-1: un pívot adelantado y tres que circulan."),
    s("Vuestro pívot está marcado muy de cerca.", "Probad el 4-0 para sacar a su defensor del área."),
    s("Todos se quedan en su posición de salida.", "Rotad, pero no todos hacia el mismo sitio."),
  ],
  "jugar-con-pivot": [
    s("Vas a pasar al pívot.", "Dásela al pie alejado del defensor."),
    s("Eres pívot y recibes de espaldas.", "Protege con el cuerpo y decide: girar o descargar."),
    s("Acabas de dársela al pívot.", "Sigue la jugada: acércate para la descarga."),
  ],
  basculacion: [
    s("El balón va hacia una banda.", "Moved el equipo hacia ese lado mientras viaja el pase."),
    s("Estás en el lado contrario al balón.", "Métete al centro, viendo a tu marca y el balón."),
    s("Los tres quedáis en la misma línea.", "Escalonaos: uno presiona y otros cubren."),
  ],
  "presion-alta": [
    s("Veis la señal acordada: saque a banda o mal control.", "Salta quien está cerca, orientando hacia la banda."),
    s("Tu compañero salta.", "Tapa la línea de pase cercana; que alguien vigile atrás."),
    s("No llegáis todos.", "Avisad y replegad juntos."),
  ],
  "salida-de-presion": [
    s("El rival presiona vuestra salida.", "Abrid la pista para que tenga que correr más."),
    s("Vas a recibir.", "Perfílate y busca un apoyo cercano y otro adelantado."),
    s("No hay ventaja para pasar por dentro.", "No arriesgues ese pase."),
  ],
  "segundo-palo": [
    s("Un compañero llega al fondo por la banda contraria.", "Ve al palo lejano."),
    s("Vas a llegar antes de tiempo.", "Frena: llega en carrera, no te quedes quieto junto al defensor."),
    s("Defiendes en el lado contrario al balón.", "Abre el cuerpo para ver balón y atacante."),
  ],
  "pivot-proteger-girar": [
    s("Recibes con el defensor a la espalda.", "Primero protege: tu cuerpo entre él y el balón."),
    s("El defensor se va a un lado.", "Gira hacia el lado libre y tira."),
    s("Un compañero llega de cara.", "Descárgale el balón."),
  ],
  "marcaje-al-hombre": [
    s("Tu marca te sigue a todas partes.", "Ábrete con decisión para vaciar una zona."),
    s("Un compañero se abre y deja un hueco.", "Entra justo entonces."),
    s("Vas a pasar a quien entra.", "Pon el balón en el hueco, no en sus pies."),
  ],
  "tercer-hombre": [
    s("Un compañero pasa a un apoyo.", "Corre al espacio mientras ese pase viaja."),
    s("Eres el apoyo y llega el tercero.", "Pónsela de primera."),
    s("Vas a correr hacia el balón.", "Corre al espacio, no al balón."),
  ],
  "defender-pivot": [
    s("Marcas al pívot.", "Entre él y la portería, medio paso hacia el lado del balón."),
    s("El pívot recibe de espaldas.", "Aguanta sin meter la pierna ni agarrarlo mientras llega la ayuda."),
    s("Presionas a quien pasa.", "Que el pase al pívot no salga cómodo."),
  ],
  "defender-inferioridad": [
    s("Os atacan con uno más.", "Proteged el centro; antes se deja la banda que el medio."),
    s("El balón se acerca.", "Sale uno; el otro cubre el pase al segundo palo."),
    s("Quieres entrar al balón sin ayuda detrás.", "No entres: gana tiempo."),
  ],
  "portero-desplazamientos": [
    s("El balón cambia de lado.", "Pasos laterales cortos, sin cruzar las piernas."),
    s("El rival prepara el golpeo.", "Para y apóyate en los dos pies, en posición base."),
  ],
  "portero-blocar-desviar": [
    s("El tiro llega a tu cuerpo y puedes controlarlo.", "Atrápalo con las manos detrás del balón y llévalo al pecho."),
    s("Llega fuerte o hay un rival esperando el rechace.", "Desvíalo hacia la banda, nunca al centro."),
    s("Vas a caer.", "Cae de lado, sobre el costado y la cadera, y levántate rápido."),
  ],
  "portero-uno-contra-uno": [
    s("El balón se separa del pie del atacante.", "Sal en ese momento."),
    s("Va a golpear.", "Frena antes y hazte grande, sin tirarte pronto."),
    s("Llega un compañero a ayudar.", "Hablad para decidir quién va."),
  ],
  "leer-el-juego": [
    s("Todavía no te han pasado.", "Mira: ¿rival encima? ¿quién está libre? ¿dónde hay espacio?"),
    s("Has visto llegar a un rival.", "Haz que tu primer toque ya sea la respuesta."),
    s("Quieres cambiar de decisión.", "Vuelve a mirar antes."),
  ],
  "portero-jugador": [
    s("Atacáis 5 contra 4 con el portero arriba.", "Circulad con paciencia y tirad solo con ventaja clara."),
    s("Vais a tirar.", "Que alguien quede preparado para replegar."),
    s("El portero tiene el balón en su propia mitad.", "Allí siguen los 4 segundos y la limitación de las cesiones."),
  ],
  "gestionar-el-final": [
    s("El balón está fuera y quieres que pase el tiempo.", "No sirve: el reloj está parado."),
    s("Quedan pocos segundos con ventaja.", "Posesión con apoyos y sin faltas innecesarias."),
    s("Tenéis el tiempo muerto del periodo.", "Úsalo con un plan para la última jugada."),
  ],
};

export function senalesDe(leccionId: string): readonly Senal[] {
  return SENALES[leccionId] ?? [];
}
