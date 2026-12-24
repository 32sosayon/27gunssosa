// Garaje: bicicleta, moto, cuatrimoto y motocross. Van bajo el personaje y cambian velocidad y salto.
export const VEHICULOS = { bici: { n: 'Bicicleta', vel: 2, salto: 3.7, r: .34, color: 0x2aa198 }, moto: { n: 'Moto', vel: 4.5, salto: 3.7, r: .31, color: 0xc01830 }, cuatri: { n: 'Cuatrimoto', vel: 3.4, salto: 4.4, r: .3, color: 0xe58e00, cuatro: 1 }, cross: { n: 'Motocross', vel: 4, salto: 7.5, r: .36, color: 0x2f9e44 } }
export function crearVehiculos(T, J, S, TR) {
  let tipo = null, g = null, ruedas = []; const antes = new T.Vector3()
  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .35, metalness: .5, ...o })
  const goma = mat(0x0d0d0f, { roughness: .9, metalness: 0 }), cromo = mat(0xc9ced6, { metalness: .9, roughness: .2 })
  const V = (x, y, z) => new T.Vector3(x, y, z)
  const tubo = (a, b, r, m) => { const d = b.clone().sub(a), q = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 10), m); q.position.copy(a).addScaledVector(d, .5); q.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(q) }
  const pieza = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.scale.set(sx, sy, sz); g.add(q); return q }
  function arma(k) {
    const v = VEHICULOS[k], pintura = mat(v.color), bici = k === 'bici'; g = new T.Group(); ruedas = []
    for (const z of [-.6, .62]) for (const x of v.cuatro ? [-.36, .36] : [0]) { const w = new T.Group(); w.position.set(x, v.r, z); const ll = new T.Mesh(new T.TorusGeometry(v.r - .06, bici ? .03 : .085, 10, 28), goma); ll.rotation.y = Math.PI / 2; w.add(ll); for (let i = 0; i < (bici ? 8 : 5); i++) { const r = new T.Mesh(new T.CylinderGeometry(.008, .008, (v.r - .08) * 2, 6), cromo); r.rotation.x = i * Math.PI / (bici ? 8 : 5); w.add(r) } g.add(w); ruedas.push(w)
      tubo(V(x, v.r, z), V(x * .3, .72, z * .75), .025, cromo) }
    const tb = bici ? .022 : .05
    tubo(V(0, .42, -.35), V(0, .74, -.18), tb, pintura); tubo(V(0, .74, -.18), V(0, .76, .34), tb, pintura); tubo(V(0, .42, -.35), V(0, .76, .34), tb, pintura); tubo(V(0, .76, .34), V(0, 1.02, .42), .025, cromo)
    tubo(V(-.3, 1.03, .42), V(.3, 1.03, .42), .018, goma); pieza(new T.CapsuleGeometry(.07, .3, 6, 12), goma, 0, .8, -.24).rotation.x = Math.PI / 2
    if (!bici) { pieza(new T.SphereGeometry(.17, 20, 14), pintura, 0, .77, .16, .85, .75, 1.35); pieza(new T.CylinderGeometry(.13, .13, .3, 16), mat(0x333940), 0, .45, 0).rotation.z = Math.PI / 2; tubo(V(.14, .36, 0), V(.16, .5, -.75), .04, cromo)
      pieza(new T.SphereGeometry(.07, 14, 10), mat(0xffffff, { emissive: 0xfff2c4, emissiveIntensity: 1.2 }), 0, .92, .52); for (const z of [-.66, k === 'cross' ? .66 : .6]) pieza(new T.CapsuleGeometry(.11, .28, 6, 12), pintura, 0, v.r * 2 + .05, z, v.cuatro ? 3 : 1, 1, .35).rotation.x = Math.PI / 2 }
    g.traverse(m => m.isMesh && (m.castShadow = true)); S.add(g)
  }
  const api = { get actual() { return tipo },
    elige(k) { if (g) { g.removeFromParent(); g.traverse(m => m.geometry?.dispose()); g = null } tipo = VEHICULOS[k] ? k : null; window.montado32 = !!tipo; TR.vel = tipo ? VEHICULOS[tipo].vel : 1; TR.salto = tipo ? VEHICULOS[tipo].salto : 3.7; if (tipo) { arma(tipo); antes.copy(J.pos) } },
    paso(activo) { if (!g) return; g.visible = activo && J.obj.visible; const d = Math.hypot(J.pos.x - antes.x, J.pos.z - antes.z); antes.copy(J.pos); g.position.copy(J.pos); g.position.y += J.alt || 0; g.rotation.y = J.dir; if (d < 3) for (const w of ruedas) w.rotation.x += d / VEHICULOS[tipo].r }
  }
  return api
}
