// Muro: la red social del juego. Los vecinos cuentan su historia por capitulos y cualquier imagen se puede sacar al mundo.
import { crearMundo } from './cine32.mjs'
const VECINOS = [
  ['La Javi · repartidora', 0, ['Primer turno de noche. La avenida parece otra con los neones.', 'Una moto roja me pasó tres veces. La misma patente.', 'La seguí. Dejó un casco en mi puerta.', 'Era mi hermano. Volvió y no sabía cómo tocar el timbre.']],
  ['Don Rulo · almacenero', 1, ['Juro que algo grande se paró detrás de los edificios.', 'Volvió al atardecer. Los perros ni ladran.', 'Se agachó a mirar el almacén. Le ofrecí pan.', 'Ahora cuida la cuadra. Fío no le doy, sí.']],
  ['Cata · estudiante', 2, ['El último tren va sobre agua. Nadie me cree.', 'No hay estaciones, solo postes.', 'Me bajé en la nada y el cielo estaba abajo también.', 'Volví con una foto. Si entras, me cuentas qué ves.']],
  ['El Nico · carpintero', 3, ['Le puse patas a la cabaña. Por probar.', 'Se fue caminando sin mí.', 'La encontré en el cerro tomando sol.', 'Hicimos un trato: pasea de día y vuelve de noche.']],
  ['Mila · cantante', 4, ['Hay un bar que solo abre si llegas sin apuro.', 'Canté para seis bancos vacíos y un planeta.', 'Alguien aplaudió desde la puerta de luz.', 'Este viernes canto allá. Crucen el portal.']],
]
let fotos = null
function retratos(T) {
  if (fotos) return fotos
  try {
    const R = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(360, 270, false)
    const cam = new T.PerspectiveCamera(68, 4 / 3, .1, 900); cam.position.set(0, 2.5, 8); cam.rotation.x = .1
    fotos = VECINOS.map(v => { const m = crearMundo(T, v[1]); m.paso(3, .05); R.render(m.S, cam); const u = R.domElement.toDataURL('image/jpeg', .8); m.S.traverse(o => { o.geometry?.dispose(); o.material?.dispose() }); return u })
    R.dispose(); R.forceContextLoss()
  } catch { fotos = [] }
  return fotos
}
export function appMuro(T, el, texto, boton) {
  return (q, re) => {
    const cine = window.cine32api; if (!cine) return q.append(texto('El muro funciona en la ciudad.'))
    let ini = Date.now(); try { ini = +localStorage.getItem('muro32') || ini; localStorage.setItem('muro32', ini) } catch { }
    const cap = Math.floor((Date.now() - ini) / 180000), f = retratos(T)
    const elige = el('input', { type: 'file', accept: 'image/*', hidden: true, onchange: () => { const a = elige.files[0]; if (!a) return; const i = new Image(); i.onload = () => { const c = document.createElement('canvas'), k = Math.min(1, 640 / i.width); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); cine.pon(c.toDataURL('image/jpeg', .8)); URL.revokeObjectURL(i.src) }; i.src = URL.createObjectURL(a) } })
    q.append(boton('Sacar una foto mía al mundo', () => elige.click()), elige)
    if (cine.cuantas()) q.append(boton('Borrar las imágenes del mundo (' + cine.cuantas() + ')', () => { cine.quita(); re() }))
    q.append(boton(window.sinAgua32 ? 'Devolver el agua' : 'Borrar el agua', () => { cine.agua(!!window.sinAgua32); re() }))
    VECINOS.forEach(([quien, , historia], k) => {
      const n = Math.min(historia.length - 1, Math.max(0, cap - (k % 3))), u = f[k]
      const carta = el('article', { st: 'display:grid;gap:6px;padding:8px 0;border-top:1px solid #ffffff22' }, el('b', { textContent: quien }))
      if (u) carta.append(el('img', { src: u, alt: historia[n], st: 'width:100%;border-radius:12px;touch-action:pan-y' }))
      carta.append(texto(historia[n]), el('small', { textContent: `Capítulo ${n + 1} de ${historia.length}`, st: 'opacity:.7' }))
      if (u) carta.append(boton('Sacar al mundo', () => cine.pon(u)))
      q.append(carta)
    })
  }
}
