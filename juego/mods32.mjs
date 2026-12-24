// Mods locos: meteoritos, pelotas, jauría, cabezón y bloques
export function crearMods32(T, S, J, Cargador, aviso) {
  const e = { meteoros: false, pelotas: false, perros: false, cabezon: false }
  const V = () => new T.Vector3(), M = new T.Matrix4(), col = new T.Color(), az = (a, b) => a + Math.random() * (b - a)
  const grupo = new T.Group(); S.add(grupo)
  // meteoritos
  const roca = new T.IcosahedronGeometry(.6, 1), fuego = new T.MeshBasicMaterial({ color: new T.Color(6, 2.2, .4) }), onda = new T.SphereGeometry(1, 20, 12)
  let met = [], boom = [], tM = 0
  // pelotas
  const NP = 90, bolas = new T.InstancedMesh(new T.SphereGeometry(.28, 16, 12), new T.MeshStandardMaterial({ roughness: .35 }), NP), P = []
  for (let i = 0; i < NP; i++) { P.push({ p: V(), v: V() }); bolas.setColorAt(i, col.setHSL(i / NP, .85, .55)) }
  bolas.visible = false; bolas.frustumCulled = false; grupo.add(bolas)
  const sueltaBola = q => { q.p.set(J.pos.x + az(-8, 8), J.pos.y + az(5, 18), J.pos.z + az(-8, 8)); q.v.set(az(-2, 2), 0, az(-2, 2)) }
  // jauría
  let perros = null
  function cargaPerros() { perros = []; for (let i = 0; i < 8; i++) new Cargador().load('./perro.glb', g => { const o = g.scene; o.scale.setScalar(.0095); const m = new T.AnimationMixer(o); const c = g.animations.find(a => /run|walk|corr|camin/i.test(a.name)) || g.animations[0]; if (c) m.clipAction(c).play(); o.position.set(J.pos.x + az(-5, 5), J.pos.y, J.pos.z + az(-5, 5)); o.visible = e.perros; o.traverse(x => { x.frustumCulled = false }); grupo.add(o); perros.push({ o, m, a: i / 8 * 6.28 }) }, undefined, () => aviso('No pude cargar los perros.')) }
  // bloques
  const cubo = new T.BoxGeometry(1, 1, 1), bloques = new Map(), tonos = [0x6a8f3c, 0x8a6a45, 0x9a9a9a, 0xb5523b, 0xd9b26a]
  let tono = 0
  return {
    e,
    pon(k, v) {
      e[k] = v; if (k === 'pelotas') { bolas.visible = v; if (v) P.forEach(sueltaBola) }
      if (k === 'perros') { if (v && !perros) cargaPerros(); for (const d of perros || []) d.o.visible = v }
      if (k === 'cabezon' && !v) J.h?.Head?.scale.setScalar(1)
    },
    bloque() {
      const x = Math.round(J.pos.x + Math.sin(J.dir) * 1.8), z = Math.round(J.pos.z + Math.cos(J.dir) * 1.8), k = x + ',' + z, l = bloques.get(k) || []
      if (l.length >= 12) return
      const m = new T.Mesh(cubo, new T.MeshStandardMaterial({ color: tonos[tono++ % tonos.length], roughness: .85 })); m.position.set(x, J.pos.y + .5 + l.length, z); grupo.add(m); l.push(m); bloques.set(k, l)
    },
    limpia() { for (const l of bloques.values()) for (const m of l) { grupo.remove(m); m.material.dispose() } bloques.clear(); for (const k in e) this.pon(k, false); for (const m of [...met, ...boom]) grupo.remove(m.o); met = []; boom = [] },
    paso(dt) {
      if (e.cabezon) J.h?.Head?.scale.setScalar(2.6)
      if (!dt) return
      if (e.meteoros && (tM -= dt) < 0) { tM = az(.25, .9); const o = new T.Mesh(roca, fuego), x = J.pos.x + az(-25, 25), z = J.pos.z + az(-25, 25); o.position.set(x + 14, J.pos.y + 40, z - 6); grupo.add(o); met.push({ o, v: new T.Vector3(-14, -40, 6).multiplyScalar(.7), y: J.pos.y }) }
      met = met.filter(m => { m.o.position.addScaledVector(m.v, dt); m.o.rotation.x += dt * 9; if (m.o.position.y > m.y) return true; grupo.remove(m.o); const o = new T.Mesh(onda, new T.MeshBasicMaterial({ color: new T.Color(5, 2.4, .6), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); o.position.copy(m.o.position); grupo.add(o); boom.push({ o, t: 0 }); return false })
      boom = boom.filter(b => { b.t += dt; b.o.scale.setScalar(.5 + b.t * 9); b.o.material.opacity = Math.max(0, 1 - b.t * 1.8); if (b.t < .56) return true; grupo.remove(b.o); b.o.material.dispose(); return false })
      if (e.pelotas) { P.forEach((q, i) => { q.v.y -= 9.8 * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < J.pos.y + .28) { q.p.y = J.pos.y + .28; q.v.y = Math.abs(q.v.y) * .78 } const dx = q.p.x - J.pos.x, dz = q.p.z - J.pos.z, d = Math.hypot(dx, dz); if (d < .65 && q.p.y < J.pos.y + 1.6) { q.v.x = dx / (d || 1) * 5; q.v.z = dz / (d || 1) * 5; q.v.y += 1.5 } if (d > 30) sueltaBola(q); bolas.setMatrixAt(i, M.makeTranslation(q.p.x, q.p.y, q.p.z)) }); bolas.instanceMatrix.needsUpdate = true }
      if (e.perros) for (const d of perros || []) { const tx = J.pos.x + Math.sin(d.a) * 2.4, tz = J.pos.z + Math.cos(d.a) * 2.4, dx = tx - d.o.position.x, dz = tz - d.o.position.z, l = Math.hypot(dx, dz); if (l > .3) { const s = Math.min(l, 4.6 * dt); d.o.position.x += dx / l * s; d.o.position.z += dz / l * s; d.o.rotation.y = Math.atan2(dx, dz); d.m.update(dt) } d.o.position.y = J.pos.y }
    }
  }
}
