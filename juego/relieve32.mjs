// Figura con volumen hecha desde la imagen original del dueno: frente identico a la imagen, lomo pintado, bordes redondeados.
export function crearFigura(T, nombre, alto, hondo) {
  const g = new T.Group(), cuerpo = new T.Group(); g.add(cuerpo)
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
      const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .32, roughness: .85, alphaTest: .5 }))
      m.castShadow = true; cuerpo.add(m)
    }
  }).catch(() => { })
  let f = 0
  return { g, lista, paso(dt, v) {
    f += dt * (v ? 6 + v : 2)
    const s = Math.abs(Math.sin(f)), k = v ? 1 : 0
    cuerpo.position.y = k * s * alto * .09
    cuerpo.rotation.z = k * Math.sin(f) * .09
    cuerpo.rotation.x = k * .08
    cuerpo.scale.y = 1 + (v ? (s - .5) * .05 : Math.sin(f) * .012)
  } }
}
