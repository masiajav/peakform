import GuideDecision, { type Exercise } from './GuideDecision'

const drills = new Map<string, Exercise>([
  ['/heroes/doctrine', {
    title: 'Una ventana para seguir ayudando',
    situation: 'Juegas con Doctrine. Tu tanque, herido, se retira hacia un arco. Un rival con poca vida gira a la derecha. Si lo sigues, perderás de vista al tanque. Desde la ventana de la izquierda ves todo el recorrido de tu compañero.',
    choices: ['Sigo al rival', 'Me asomo a la ventana'],
    feedback: [
      'Al girar pierdes al tanque justo cuando cruza la zona abierta. Aunque consigas la baja, tu equipo puede quedarse sin quien sostenga el arco.',
      'La ventana te permite acompañar la retirada desde cobertura. Cuando tu tanque alcance el arco, vuelve a mirar si tienes espacio para presionar.',
    ],
    review: 'En una repetición, detén la imagen al cambiar de objetivo. Mira desde la cámara del tanque cuándo dejas de verlo y cuánto tramo le queda por cruzar.',
  }],
  ['/heroes/dmon', {
    title: '¿Dónde terminas la entrada con D.Mon?',
    situation: 'El rival retrocede por una esquina. Tú puedes alcanzarlo, pero tus dos apoyos están cruzando el puente y desde allí solo ven la puerta. Aún queda tiempo para atacar.',
    choices: ['Me detengo en la puerta', 'Doblo la esquina ahora'],
    feedback: [
      'Desde la puerta cortas el paso y conservas la ayuda del puente. Puedes decidir si avanzar cuando el primer compañero alcance el cruce.',
      'La pared te separa de tus apoyos. Si el rival recibe ayuda al otro lado, tendrás que volver por la misma esquina antes de que tu equipo pueda intervenir.',
    ],
    review: 'Pausa la repetición al iniciar la entrada y marca una llegada. Después comprueba desde la cámara de tu apoyo si podía verte en ese punto.',
  }],
  ['/deadlock/guides/como-jugar-deadlock', {
    title: '¿Persigues al rival herido?',
    situation: 'El rival retrocede hacia su guardián. Te queda media vida y tus soldados aún no han llegado a la defensa. Estás solo. Elige una ruta en este ejemplo.',
    choices: ['A · Intento rematarlo', 'B · Espero a mis soldados'],
    feedback: [
      'El rival puede ponerse a cubierto y dejarte al alcance del guardián. Si no logras el remate, volverás por la misma calle bajo fuego.',
      'Desde la cobertura puedes seguir recogiendo almas. Cuando lleguen tus soldados, comprueba dónde está el rival antes de avanzar con ellos.',
    ],
    review: 'Cuando un rival se retire, localiza a tu primer soldado antes de cruzar la siguiente esquina.',
  }],
  ['/deadlock/guides/fase-de-lineas', {
    title: 'Dos ángulos contra uno',
    situation: 'Tu compañero ha retrocedido a curarse. Un rival te apunta desde la calle y el otro desde un balcón. La columna de tu izquierda tapa el balcón y aún te deja ver a los soldados.',
    choices: ['Juego junto a la columna', 'Me quedo en el centro'],
    feedback: [
      'La columna te deja disputar la oleada contra un solo ángulo. Si el rival del balcón baja, vuelve a comprobar qué lado te protege.',
      'Desde el centro ves a los dos rivales, pero ambos pueden dispararte. Muévete hasta que la columna corte la línea del balcón.',
    ],
    review: 'Mira la repetición desde el balcón. Identifica el último punto de la calle donde dejas de ser visible.',
  }],
  ['/deadlock/guides/movimiento-aguante', {
    title: 'Una carga para dos cruces',
    situation: 'Te queda una carga de aguante. El primer tramo está protegido por un muro. El segundo es una calle abierta y un rival vigila la salida. Los dos tramos son cortos.',
    choices: ['Acelero junto al muro', 'Guardo el impulso para la calle'],
    feedback: [
      'Ahorras tiempo en el único tramo donde puedes caminar sin que te disparen. Si llegas sin aguante, tendrás que esperar antes del cruce.',
      'Mantienes una opción para acortar la exposición. Localiza la siguiente cobertura antes de salir y espera si el rival sigue apuntándote.',
    ],
    review: 'Repite el recorrido dos veces en práctica. Compara cuánto aguante conservas al llegar a la esquina.',
  }],
  ['/deadlock/guides/rotaciones-objetivos', {
    title: '¿Todavía llegas a tiempo?',
    situation: 'Dos compañeros se retiran de otra línea. Te separan varias calles y tus soldados acaban de caer junto a tu guardián. Ningún aliado está cerca de sustituirte.',
    choices: ['Defiendo la oleada', 'Corro hacia la pelea anterior'],
    feedback: [
      'Defender ahora evita que la línea quede libre. Al despejarla, mira si tus compañeros se han reagrupado y elige una salida hacia su siguiente objetivo.',
      'Corres el riesgo de llegar solo después de la retirada y dejar tu guardián expuesto. Comprueba si queda una pelea a la que puedas aportar algo.',
    ],
    review: 'En tu próxima rotación, compara la posición de tus aliados al salir y al llegar. ¿Seguía abierto el mismo acceso?',
  }],
  ['/deadlock/guides/economia-almas', {
    title: '¿Cuánto te falta para comprar?',
    situation: 'En este ejemplo tienes 1450 almas y quieres un objeto de 1600. Puedes gastar 800 en otra compra que no forma parte de la mejora. ¿Cuánto te faltaría después de hacerlo?',
    choices: ['150 almas', '950 almas'],
    feedback: [
      '150 es lo que falta si ahorras. Si gastas 800 te quedarás con 650 y necesitarás 950 para alcanzar 1600.',
      'Exacto. La compra intermedia retrasa tu objetivo en 800 almas. Puede compensar si te ayuda a sobrevivir y seguir consiguiendo recursos.',
    ],
    review: 'Antes de comprar por impulso, calcula qué saldo te quedaría y qué problema inmediato resuelve ese gasto.',
  }],
])

export function hasPractice(path: string) { return drills.has(path) }

export default function PracticeForGuide({ path }: { path: string }) {
  const exercise = drills.get(path)
  return exercise ? <GuideDecision key={path} exercise={exercise} diagram={path === '/deadlock/guides/como-jugar-deadlock'} /> : null
}
