import { crearAnimal } from './animal32.mjs'
import { crearFigura } from './relieve32.mjs'
// La mascota de cada personaje, hecha a mano: bulldog frances negro para 27, monito para 509 y 32. Lo sigue, se sienta y lo mira; tocarla abre su IA.
export function crearMascota(T, J, S, tipo, cam) {
  if (tipo === 'pug') return crearDuo(T, J, S, cam)
  const animal = crearAnimal(T, tipo === 'bulldog' ? 'bulldog' : 'mono'), g = new T.Group(); g.add(animal.g); S.add(g)
  const meta = new T.Vector3(); let lista = false
  return { g, ocupado: false, paso(dt, visible) {
    g.visible = visible && !!J.obj.parent && J.obj.visible; if (!g.visible) { lista = false; return }
    const s = Math.sin(J.dir), c = Math.cos(J.dir); meta.set(J.pos.x - c * .75 - s * .35, J.pos.y, J.pos.z + s * .75 - c * .35)
    if (!lista || g.position.distanceTo(meta) > 9) { g.position.copy(meta); g.rotation.y = J.dir; lista = true }
    const dx = meta.x - g.position.x, dz = meta.z - g.position.z, d = Math.hypot(dx, dz), v = d > .25 && !this.ocupado ? Math.min(7, d * 3.2) : 0
    if (v) { g.position.x += dx / d * v * dt; g.position.z += dz / d * v * dt }
    g.position.y = J.pos.y
    const mira = v ? Math.atan2(dx, dz) : Math.atan2(J.pos.x - g.position.x, J.pos.z - g.position.z)
    g.rotation.y += Math.atan2(Math.sin(mira - g.rotation.y), Math.cos(mira - g.rotation.y)) * Math.min(1, dt * 8)
    animal.paso(dt, v)
  } }
}
// En 32SOSAYON: el pug trota a tus pies y el monito (su munequito) va sentado en tu hombro. El pug es la puerta a la IA.
function crearDuo(T, J, S, cam) {
  const pug = crearFigura(T, 'pug', .44, .11), mono = crearFigura(T, 'mono', .4, .07), g = new T.Group(), g2 = new T.Group()
  g.add(pug.g); g2.add(mono.g); S.add(g, g2)
  // sombra de contacto: sin ella parece una calcomania
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 4, 32, 32, 31); gr.addColorStop(0, '#000c'); gr.addColorStop(1, '#0000'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64)
  const sombra = new T.Mesh(new T.PlaneGeometry(.55, .4), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); sombra.rotation.x = -Math.PI / 2; sombra.position.y = .012; g.add(sombra)
  const gira = (o, a, dt) => o.rotation.y += Math.atan2(Math.sin(a - o.rotation.y), Math.cos(a - o.rotation.y)) * Math.min(1, dt * 7)
  const antes = new T.Vector3(); let lista = false
  return { g, ocupado: false, paso(dt, visible) {
    g.visible = g2.visible = visible && !!J.obj.parent && J.obj.visible; if (!g.visible) { lista = false; return }
    const s = Math.sin(J.dir), co = Math.cos(J.dir), corre = lista && Math.hypot(J.pos.x - antes.x, J.pos.z - antes.z) > dt * .4; antes.copy(J.pos)
    // en movimiento va un poco adelante; quieto se acomoda a tu lado
    const lejos = corre ? .55 : .15, mx = J.pos.x + s * lejos - co * .6, mz = J.pos.z + co * lejos + s * .6
    if (!lista || Math.hypot(mx - g.position.x, mz - g.position.z) > 9) { g.position.set(mx, J.pos.y, mz); g.rotation.y = J.dir }
    const dx = mx - g.position.x, dz = mz - g.position.z, d = Math.hypot(dx, dz), v = d > .15 && !this.ocupado ? Math.min(8, d * 4) : 0
    if (v) { g.position.x += dx / d * Math.min(d, v * dt); g.position.z += dz / d * Math.min(d, v * dt) }
    g.position.y = J.pos.y
    const mirame = o => cam ? Math.atan2(cam.position.x - o.x, cam.position.z - o.z) : J.dir
    gira(g, v > .6 ? Math.atan2(dx, dz) : mirame(g.position), dt)
    pug.paso(dt, v > .6 ? v : 0, this.ocupado ? 'trabaja' : '')
    g2.position.set(J.pos.x + co * .2, J.obj.position.y + 1.27, J.pos.z - s * .2); gira(g2, mirame(g2.position), lista ? dt : 1)
    mono.paso(dt, 0, ''); lista = true
  } }
}
