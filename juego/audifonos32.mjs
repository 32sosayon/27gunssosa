// Audífonos de diseño propio, puestos en el hueso de la cabeza. Tres modelos y varios colores.
const TIPOS = { '': 'Sin audífonos', intra: 'Intraurales', diadema: 'De diadema', estudio: 'De estudio' }
const COLORES = { Negro: 0x14151a, Blanco: 0xeceae4, Rojo: 0xb3202c, Azul: 0x1d4ed8, Dorado: 0xc99a3b }
export function crearAudifonos32(T, J, num) {
  const clave = 'audifonos32.' + num; let e = { tipo: '', color: 'Negro' }, g = null, cabeza = null, raiz = null
  try { e = { ...e, ...JSON.parse(localStorage.getItem(clave)) } } catch { }
  function armar() {
    if (g) { g.removeFromParent(); g.traverse(m => { m.geometry?.dispose(); m.material?.dispose() }); g = null }
    if (!cabeza || !e.tipo) return
    g = new T.Group(); const mat = new T.MeshStandardMaterial({ color: COLORES[e.color] ?? COLORES.Negro, roughness: .32, metalness: .35 }), goma = new T.MeshStandardMaterial({ color: 0x0b0b0d, roughness: .85 })
    const pon = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o }
    for (const l of [-1, 1]) {
      if (e.tipo === 'intra') { pon(new T.SphereGeometry(.013, 14, 10), mat, l * .09, 1.672, .037); pon(new T.CapsuleGeometry(.0045, .032, 4, 8), mat, l * .094, 1.648, .043); continue }
      const r = e.tipo === 'estudio' ? .044 : .032
      pon(new T.TorusGeometry(r * .78, r * .3, 10, 24), goma, l * .095, 1.68, .034).rotation.y = Math.PI / 2
      pon(new T.CylinderGeometry(r, r * .92, .024, 28), mat, l * .109, 1.68, .034).rotation.z = Math.PI / 2
    }
    if (e.tipo !== 'intra') { const v = (x, y) => new T.Vector3(x, y, .025); pon(new T.TubeGeometry(new T.CatmullRomCurve3([v(-.108, 1.70), v(-.103, 1.77), v(-.06, 1.815), v(0, 1.828), v(.06, 1.815), v(.103, 1.77), v(.108, 1.70)]), 40, e.tipo === 'estudio' ? .009 : .0065, 10), mat, 0, 0, 0) }
    // coordenadas del modelo en reposo -> hueso de la cabeza, para que sigan sus movimientos
    const inv = new T.Matrix4(); const malla = []; raiz.traverse(o => { if (o.isSkinnedMesh) malla.push(o) })
    const sk = malla[0]?.skeleton, i = sk ? sk.bones.indexOf(cabeza) : -1; if (i < 0) return
    inv.multiplyMatrices(sk.boneInverses[i], malla[0].bindMatrix); g.applyMatrix4(inv); cabeza.add(g)
  }
  return {
    viste(r, h) { raiz = r; cabeza = h; armar() },
    estado: () => ({ ...e }),
    pon(v) { Object.assign(e, v); try { localStorage.setItem(clave, JSON.stringify(e)) } catch { } armar() },
    app(q, { el, texto, boton }, re, musica) {
      for (const [titulo, lista, k] of [['Modelo', Object.entries(TIPOS), 'tipo'], ['Color', Object.keys(COLORES).map(c => [c, c]), 'color']]) { const f = el('div', { className: 'fil' }); for (const [v, n] of lista) f.append(boton(n, () => { this.pon({ [k]: v }); re() }, e[k] === v)); q.append(texto(titulo), f) }
      q.append(texto('Música de los artistas, desde su reproductor oficial'), el('div', { className: 'fil' }, boton('Poner una canción', () => { musica.azar(String(num)); re() }), boton('Apagar', () => { musica.apaga(); re() })))
    }
  }
}
