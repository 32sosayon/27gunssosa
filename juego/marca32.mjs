// marcas propias: el logo de SOSAYON (original de Zyon) y propuestas para los otros dos artistas
const MARCAS = [
  { tela: '#d9bd98', tinta: '#4f3120', logo: 'sosayon.png' },
  { tela: '#e9e4d6', tinta: '#14402c', letras: ['G', 'S'] }, // propuesta 27gunssosa
  { tela: '#17161a', tinta: '#d8b36a', letras: ['L', 'F'] } // propuesta LaFnn509
]
function emblema (marca) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d')
  const pinta = img => {
    x.clearRect(0, 0, 512, 512)
    if (img) { x.drawImage(img, 0, 0, 512, 512); x.globalCompositeOperation = 'source-in'; x.fillStyle = marca.tinta; x.fillRect(0, 0, 512, 512); x.globalCompositeOperation = 'source-over'; return }
    x.fillStyle = marca.tinta; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '400 350px Georgia, "Times New Roman", serif'
    x.fillText(marca.letras[0], 200, 235); x.fillText(marca.letras[1], 312, 290)
    x.lineWidth = 16; x.strokeStyle = marca.tinta; for (const [a, b] of [[256, 52], [256, 462]]) { x.beginPath(); x.moveTo(a - 26, b - 26); x.lineTo(a + 26, b + 26); x.moveTo(a + 26, b - 26); x.lineTo(a - 26, b + 26); x.stroke() }
  }
  return new Promise(ok => { if (!marca.logo) { pinta(); return ok(c) } const i = new Image(); i.onload = () => { pinta(i); ok(c) }; i.onerror = () => ok(c); i.src = new URL(marca.logo, import.meta.url).href })
}
// lona con el monograma repetido en tresbolillo
function lona (marca, e) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d')
  x.fillStyle = marca.tela; x.fillRect(0, 0, 512, 512)
  for (const [a, b] of [[128, 128], [384, 384]]) x.drawImage(e, a - 132, b - 132, 264, 264)
  x.fillStyle = marca.tinta; for (const [a, b] of [[384, 128], [128, 384]]) { x.save(); x.translate(a, b); x.rotate(Math.PI / 4); x.fillRect(-22, -5, 44, 10); x.fillRect(-5, -22, 10, 44); x.restore() }
  return c
}
export async function vestir (T, o, i) {
  const marca = MARCAS[i], e = await emblema(marca)
  const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t }
  const tL = tex(lona(marca, e)); tL.wrapS = tL.wrapT = T.RepeatWrapping
  const placa = document.createElement('canvas'); placa.width = placa.height = 512
  { const x = placa.getContext('2d'); x.fillStyle = marca.tela; x.beginPath(); x.roundRect(8, 8, 496, 496, 76); x.fill(); x.lineWidth = 24; x.strokeStyle = marca.tinta; x.stroke(); x.drawImage(e, 40, 40, 432, 432) }
  const mP = new T.MeshStandardMaterial({ map: tex(placa), transparent: true, roughness: .65, polygonOffset: true, polygonOffsetFactor: -4 })
  o.updateMatrixWorld(true)
  const huesos = {}; o.traverse(n => { if (n.isBone) huesos[n.name.replace(/^mixamorig:?/, '')] = n })
  const numeros = []
  o.traverse(m => {
    if (!m.isMesh) return
    const n = m.material.name
    if (n === 'JockeyNumero') numeros.push(m)
    if (n === 'Poleron' || n === 'JockeyTela' || n === 'Gorro') {
      const antes = m.material.onBeforeCompile, mat = m.material
      mat.color.set(0xffffff); mat.map = null; mat.roughness = .78
      // tres planos sobre la pose de reposo: el dibujo queda pegado a la tela aunque el cuerpo se mueva
      m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox, alto = bb.max.y - bb.min.y, k = (n === 'Poleron' ? 7 : 3.6) / Math.max(alto, 1e-6)
      mat.onBeforeCompile = (s, r) => {
        antes.call(mat, s, r); Object.assign(s.uniforms, { uLona: { value: tL }, uK: { value: k } })
        s.vertexShader = 'varying vec3 vQ,vQn;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;vQn=normal;')
        s.fragmentShader = 'varying vec3 vQ,vQn;uniform sampler2D uLona;uniform float uK;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec3 w3=pow(abs(normalize(vQn)),vec3(4.));w3/=w3.x+w3.y+w3.z;vec3 q3=vQ*uK;diffuseColor.rgb*=texture2D(uLona,vec2(vQn.x<0.?q3.z:-q3.z,q3.y)).rgb*w3.x+texture2D(uLona,q3.xz).rgb*w3.y+texture2D(uLona,vec2(vQn.z<0.?-q3.x:q3.x,q3.y)).rgb*w3.z;')
      }
      mat.customProgramCacheKey = () => 'lona' + n; mat.needsUpdate = true
    }
  })
  // el número del jockey se cambia por la placa con la marca, en el mismo sitio
  const cabeza = huesos.Head
  if (numeros.length && cabeza) {
    const caja = new T.Box3(), v = new T.Vector3()
    for (const m of numeros) { const p = m.geometry.attributes.position; for (let j = 0; j < p.count; j++) { v.fromBufferAttribute(p, j); if (m.isSkinnedMesh) m.applyBoneTransform(j, v); caja.expandByPoint(v.applyMatrix4(m.matrixWorld)) } m.visible = false }
    const c = caja.getCenter(new T.Vector3()), t = caja.getSize(new T.Vector3()), l = Math.max(t.x, t.y) * .78
    const d = new T.Mesh(new T.PlaneGeometry(l, l), mP); d.position.set(c.x, c.y + (i === 1 ? t.y * 1.05 : 0), caja.max.z + l * (i === 1 ? -.04 : .02)); d.frustumCulled = false; d.userData.prenda = numeros[0].userData.prenda; o.add(d); d.updateMatrixWorld(true); cabeza.attach(d)
  }
}
