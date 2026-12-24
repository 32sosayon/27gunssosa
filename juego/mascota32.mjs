// La mascota de cada personaje, hecha a mano: bulldog frances negro para 27, monito para 509 y 32. Lo sigue, se sienta y lo mira; tocarla abre su IA.
export function crearMascota(T, J, S, tipo) {
  const g = new T.Group(), cuerpo = new T.Group(); g.add(cuerpo); S.add(g)
  const mat = (c, r = .75) => new T.MeshStandardMaterial({ color: c, roughness: r })
  const pieza = (geo, m, x, y, z, padre = cuerpo) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; padre.add(o); return o }
  const bola = (r, m, x, y, z, sx = 1, sy = 1, sz = 1, p) => { const o = pieza(new T.SphereGeometry(r, 24, 16), m, x, y, z, p); o.scale.set(sx, sy, sz); return o }
  const perro = tipo === 'bulldog', pelo = mat(perro ? 0x141316 : 0x6b4526, .6), piel = mat(perro ? 0x232025 : 0xd9ab7c), negro = mat(0x050505, .25), blanco = mat(0xf2efe8, .4)
  const patas = [], cabeza = new T.Group(); cuerpo.add(cabeza); let cola
  if (perro) {
    bola(.17, pelo, 0, .25, .06, 1.05, .95, 1.1); bola(.14, pelo, 0, .24, -.14, .95, .9, 1.1); bola(.09, pelo, 0, .31, .16)
    cabeza.position.set(0, .41, .22)
    bola(.125, pelo, 0, 0, 0, 1.15, 1, .95, cabeza); bola(.07, piel, 0, -.035, .1, 1.35, .85, .8, cabeza); bola(.028, negro, 0, -.01, .155, 1.3, .8, .8, cabeza); bola(.02, mat(0xb4545f), 0, -.078, .125, 1.1, .5, .9, cabeza)
    for (const s of [-1, 1]) { const o = pieza(new T.ConeGeometry(.055, .15, 16), pelo, s * .095, .135, -.01, cabeza); o.rotation.z = -s * .28; o.scale.z = .45; const d = pieza(new T.ConeGeometry(.032, .1, 12), mat(0x5a3b40), s * .095, .125, .012, cabeza); d.rotation.z = -s * .28; d.scale.z = .2; bola(.026, blanco, s * .065, .03, .105, 1, 1, .6, cabeza); bola(.019, negro, s * .066, .03, .122, 1, 1, .6, cabeza) }
    for (const [x, z] of [[-.11, .13], [.11, .13], [-.1, -.18], [.1, -.18]]) { const p = new T.Group(); p.position.set(x, .21, z); cuerpo.add(p); pieza(new T.CapsuleGeometry(.042, .1, 4, 10), pelo, 0, -.09, 0, p); bola(.048, pelo, 0, -.175, .018, 1, .65, 1.3, p); patas.push(p) }
    cola = bola(.035, pelo, 0, .3, -.3)
  } else {
    bola(.11, pelo, 0, .27, 0, .95, 1.25, .9); bola(.075, piel, 0, .26, .055, .9, 1.2, .7)
    cabeza.position.set(0, .48, .03)
    bola(.11, pelo, 0, 0, 0, 1.05, 1, .95, cabeza); bola(.072, piel, 0, -.005, .062, 1.15, 1.05, .7, cabeza); bola(.05, piel, 0, -.045, .095, 1.2, .8, .9, cabeza); bola(.011, negro, 0, -.025, .14, 1.6, .8, 1, cabeza)
    for (const s of [-1, 1]) { bola(.048, pelo, s * .12, .015, 0, 1, 1, .45, cabeza); bola(.031, piel, s * .123, .015, .016, 1, 1, .35, cabeza); bola(.019, blanco, s * .037, .018, .112, 1, 1, .5, cabeza); bola(.013, negro, s * .037, .018, .122, 1, 1, .5, cabeza) }
    for (const [x, y, l] of [[-.115, .34, .17], [.115, .34, .17], [-.06, .17, .12], [.06, .17, .12]]) { const p = new T.Group(); p.position.set(x, y, 0); cuerpo.add(p); pieza(new T.CapsuleGeometry(.028, l, 4, 8), pelo, 0, -l / 2 - .02, 0, p); bola(.032, piel, 0, -l - .045, .012, 1, .7, 1.3, p); patas.push(p) }
    cola = pieza(new T.TubeGeometry(new T.CatmullRomCurve3([[0, 0, 0], [0, -.02, -.14], [0, .1, -.24], [0, .26, -.2], [0, .25, -.11]].map(v => new T.Vector3(...v))), 30, .022, 8), pelo, 0, .2, -.08)
  }
  const meta = new T.Vector3(); let fase = 0, lista = false
  return { g, paso(dt, visible) {
    g.visible = visible && !!J.obj.parent && J.obj.visible; if (!g.visible) { lista = false; return }
    const s = Math.sin(J.dir), c = Math.cos(J.dir); meta.set(J.pos.x - c * .75 - s * .35, J.pos.y, J.pos.z + s * .75 - c * .35)
    if (!lista || g.position.distanceTo(meta) > 9) { g.position.copy(meta); g.rotation.y = J.dir; lista = true }
    const dx = meta.x - g.position.x, dz = meta.z - g.position.z, d = Math.hypot(dx, dz), v = d > .25 ? Math.min(7, d * 3.2) : 0
    if (v) { g.position.x += dx / d * v * dt; g.position.z += dz / d * v * dt }
    g.position.y = J.pos.y
    const mira = v ? Math.atan2(dx, dz) : Math.atan2(J.pos.x - g.position.x, J.pos.z - g.position.z)
    g.rotation.y += Math.atan2(Math.sin(mira - g.rotation.y), Math.cos(mira - g.rotation.y)) * Math.min(1, dt * 8)
    fase += dt * (v ? 6 + v * 2.4 : 2)
    patas.forEach((p, i) => p.rotation.x = v ? Math.sin(fase + (i === 0 || i === 3 ? 0 : Math.PI)) * .65 : 0)
    cuerpo.position.y = v ? Math.abs(Math.sin(fase)) * .035 : 0
    cabeza.rotation.x = v ? 0 : -.22 + Math.sin(fase * .7) * .04; cabeza.rotation.z = v ? 0 : Math.sin(fase * .35) * .12
    cola.rotation.y = Math.sin(fase * 2.2) * (v ? .25 : .4)
  } }
}
