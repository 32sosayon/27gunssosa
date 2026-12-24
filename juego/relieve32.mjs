import { crearAnimo32 } from './animo32.mjs'
// Figura con volumen hecha desde la imagen original del dueno: frente identico a la imagen, lomo pintado, bordes redondeados.
export function crearFigura(T, nombre, alto, hondo) {
  const g = new T.Group(), cuerpo = new T.Group(); g.add(cuerpo); const partes = []
  const perro = nombre === 'pug', suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
  const carga = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = new URL(u, import.meta.url).href })
  const lista = Promise.all([carga(`masc/${nombre}-frente.png`), carga(`masc/${nombre}-lomo.png`)]).then(([fr, lo]) => {
    const nx = 110, ny = Math.round(nx * fr.height / fr.width), ancho = alto * fr.width / fr.height
    const c = document.createElement('canvas'); c.width = nx + 1; c.height = ny + 1; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(fr, 0, 0, nx + 1, ny + 1)
    const a = x.getImageData(0, 0, nx + 1, ny + 1).data, W = nx + 1, d = new Float32Array(W * (ny + 1))
    for (let i = 0; i < d.length; i++) d[i] = a[i * 4 + 3] > 110 ? 1e6 : 0
    const v = (i, j) => i < 0 || j < 0 || i > nx || j > ny ? 0 : d[j * W + i]
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) if (d[j * W + i]) d[j * W + i] = Math.min(v(i - 1, j) + 1, v(i, j - 1) + 1, v(i - 1, j - 1) + 1.41, v(i + 1, j - 1) + 1.41)
    for (let j = ny; j >= 0; j--) for (let i = nx; i >= 0; i--) if (d[j * W + i]) d[j * W + i] = Math.min(d[j * W + i], v(i + 1, j) + 1, v(i, j + 1) + 1, v(i + 1, j + 1) + 1.41, v(i - 1, j + 1) + 1.41)
    const R = nx * .22, z = i => { const t = Math.min(1, Math.max(0, d[i] - 1.6) / R); return Math.sqrt(t * (2 - t)) * hondo }
    for (const [img, lado] of [[fr, 1], [lo, -1]]) {
      const P = [], U = [], I = []
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { P.push((i / nx - .5) * ancho, (1 - j / ny) * alto, z(j * W + i) * lado); U.push(i / nx, 1 - j / ny) }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const p = j * W + i, q = p + 1, r = p + W, s = r + 1
        if (!(d[p] || d[q] || d[r] || d[s])) continue
        if (lado > 0) I.push(p, r, q, q, r, s); else I.push(p, q, r, q, s, r)
      }
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeVertexNormals()
      const t = new T.Texture(img); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true
      geo.userData.base = Float32Array.from(P); geo.userData.ancho = ancho; partes.push(geo)
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .18, roughness: .85, alphaTest: .5 }))
      m.castShadow = true; cuerpo.add(m)
    }
  }).catch(() => { })
  // articulaciones sobre la malla: patas o piernas, cabeza y brazo que saluda
  let f = 0, r = 0, gesto = '', gt = 0
  const animo = crearAnimo32()
  const mueve = (v, accion) => {
    const obra = accion === 'trabaja', anda = !!v
    const ladea = perro ? Math.sin(r * .9) * (anda ? .04 : .16) * (obra ? .3 : 1) + (gesto === 'mira' ? Math.sin(gt * 2.2) * .22 : gesto === 'rasca' ? .3 : 0) : Math.sin(r * .8) * .05 + (gesto === 'mira' ? Math.sin(gt * 2) * .18 : 0)
    const asiente = obra ? .28 + Math.sin(r * 9) * .05 : anda ? Math.sin(f * 2) * .05 : gesto === 'olfatea' ? .3 + Math.sin(gt * 9) * .04 : gesto === 'echado' ? .2 : 0
    const saluda = !perro && !anda && Math.sin(r * .5) > .35 ? Math.sin(r * 9) * .28 : 0
    const cab = perro ? .56 : .6, pie = perro ? .36 : .25
    for (const geo of partes) {
      const at = geo.attributes.position, A = at.array, B = geo.userData.base, ancho = geo.userData.ancho
      for (let i = 0; i < B.length; i += 3) {
        let x = B[i], y = B[i + 1], z = B[i + 2]; const u = x / ancho, h = y / alto
        if (h < pie) { const k = 1 - h / pie, lado = u < 0 ? 0 : Math.PI
          if (anda) { z += Math.sin(f + lado) * alto * .16 * k; y += Math.max(0, Math.cos(f + lado)) * alto * .07 * suave(0, .6, k) }
          else if (obra && Math.abs(u) < .28) { const toca = Math.max(0, Math.sin(r * 14 + lado)); z += alto * (.12 + .02 * toca) * k; y += toca * alto * .07 * k } }
        if (!perro && saluda && u < -.2 && h > .36 && h < .66) { const w = suave(.2, .3, -u), cx = -.19 * ancho, cy = .43 * alto, c = Math.cos(saluda * w), n = Math.sin(saluda * w), dx = x - cx, dy = y - cy; x = cx + dx * c - dy * n; y = cy + dx * n + dy * c }
        const w = suave(cab - .06, cab + .08, h)
        if (w) { const cy = cab * alto, c = Math.cos(ladea * w), n = Math.sin(ladea * w), dy = y - cy, dx = x; x = dx * c - dy * n; y = cy + dx * n + dy * c
          const c2 = Math.cos(asiente * w), n2 = Math.sin(asiente * w), e = y - cy, q = z; y = cy + e * c2 - q * n2; z = e * n2 + q * c2 }
        A[i] = x; A[i + 1] = y; A[i + 2] = z
      }
      at.needsUpdate = true
    }
  }
  return { g, lista, paso(dt, v, accion) {
    r += dt; f += dt * (v ? 7 + v * 1.4 : 2)
    const k = v ? 1 : 0
    cuerpo.position.y = k * Math.abs(Math.sin(f)) * alto * .045
    cuerpo.rotation.z = k * Math.sin(f) * .045
    cuerpo.rotation.x = k * .08
    cuerpo.scale.y = 1 + (v ? 0 : Math.sin(r * 2.4) * .012)
    ;({ gesto, t: gt } = animo(dt, v)); if (accion === 'trabaja') gesto = ''
    if (!v) {
      const salto = gesto === 'salta' ? Math.abs(Math.sin(gt * 5.7)) : 0
      cuerpo.position.y = salto * alto * .3
      cuerpo.rotation.z = gesto === 'sacude' ? Math.sin(gt * 34) * .1 : gesto === 'rasca' ? Math.sin(gt * 22) * .035 : 0
      cuerpo.rotation.x = gesto === 'sienta' || gesto === 'rasca' ? -.14 : -salto * .15
      if (gesto === 'sienta') cuerpo.scale.y *= .9; else if (gesto === 'echado') cuerpo.scale.y *= .72
    }
    mueve(v, accion)
  } }
}
