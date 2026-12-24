import { crearAnimal } from './animal32.mjs'
// La mascota de cada personaje, hecha a mano: bulldog frances negro para 27, monito para 509 y 32. Lo sigue, se sienta y lo mira; tocarla abre su IA.
export function crearMascota(T, J, S, tipo) {
  const animal = crearAnimal(T, tipo === 'bulldog' ? 'bulldog' : 'mono'), g = new T.Group(); g.add(animal.g); S.add(g)
  const meta = new T.Vector3(); let lista = false
  return { g, paso(dt, visible) {
    g.visible = visible && !!J.obj.parent && J.obj.visible; if (!g.visible) { lista = false; return }
    const s = Math.sin(J.dir), c = Math.cos(J.dir); meta.set(J.pos.x - c * .75 - s * .35, J.pos.y, J.pos.z + s * .75 - c * .35)
    if (!lista || g.position.distanceTo(meta) > 9) { g.position.copy(meta); g.rotation.y = J.dir; lista = true }
    const dx = meta.x - g.position.x, dz = meta.z - g.position.z, d = Math.hypot(dx, dz), v = d > .25 ? Math.min(7, d * 3.2) : 0
    if (v) { g.position.x += dx / d * v * dt; g.position.z += dz / d * v * dt }
    g.position.y = J.pos.y
    const mira = v ? Math.atan2(dx, dz) : Math.atan2(J.pos.x - g.position.x, J.pos.z - g.position.z)
    g.rotation.y += Math.atan2(Math.sin(mira - g.rotation.y), Math.cos(mira - g.rotation.y)) * Math.min(1, dt * 8)
    animal.paso(dt, v)
  } }
}
