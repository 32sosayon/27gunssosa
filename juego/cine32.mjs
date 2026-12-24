// Cine 32: una pantalla gigante en la ciudad. Si te acercas, entras en la pelicula. Mundos originales con aire de anime, sin personajes ni disenos de nadie.
const MUNDOS = [
  { n: 'Neón nocturno', cielo: [0x05021a, 0x8a1450], suelo: 0x14101f },
  { n: 'El coloso al atardecer', cielo: [0x2a0a1a, 0xff5a1f], suelo: 0x1c1418 },
  { n: 'El tren sobre el agua', cielo: [0x2f7fd6, 0xcfeeff], suelo: 0x4fa3d8 },
  { n: 'La casa que camina', cielo: [0x4b90e0, 0xfff1cf], suelo: 0x5faa48 },
  { n: 'Bar entre estrellas', cielo: [0x000005, 0x101a3a], suelo: 0x2a1c14 },
]

export function crearMundo(T, i) {
  const M = MUNDOS[i], S = new T.Scene(), vivos = []
  S.fog = new T.Fog(M.cielo[1], 40, 220)
  const domo = new T.Mesh(new T.SphereGeometry(400, 24, 12), new T.ShaderMaterial({ side: T.BackSide, fog: false, uniforms: { a: { value: new T.Color(M.cielo[0]) }, b: { value: new T.Color(M.cielo[1]) } }, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b;varying float h;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(0.,.55,h)),1.);\n#include <colorspace_fragment>\n}' }))
  S.add(domo, new T.HemisphereLight(0xffffff, 0x443344, 1.5)); const sol = new T.DirectionalLight(0xfff0dd, 1.6); sol.position.set(20, 40, 10); S.add(sol)
  const toon = c => new T.MeshToonMaterial({ color: c }), luz = c => new T.MeshBasicMaterial({ color: c })
  const pon = (g, m, x, y, z, padre = S) => { const q = new T.Mesh(g, m); q.position.set(x, y, z); padre.add(q); return q }
  const caja = (w, h, d, m, x, y, z, p) => pon(new T.BoxGeometry(w, h, d), m, x, y, z, p)
  const bola = (r, m, x, y, z, p) => pon(new T.SphereGeometry(r, 20, 14), m, x, y, z, p)
  const cil = (a, b, h, m, x, y, z, p) => pon(new T.CylinderGeometry(a, b, h, 14), m, x, y, z, p)
  const al = (a, b) => a + Math.random() * (b - a)
  const suelo = pon(new T.PlaneGeometry(900, 900), i === 2 ? new T.MeshStandardMaterial({ color: M.suelo, metalness: .7, roughness: .12 }) : toon(M.suelo), 0, 0, 0); suelo.rotation.x = -Math.PI / 2
  if (i === 0) {
    for (let k = 0; k < 90; k++) { const x = (k % 2 ? 1 : -1) * al(9, 40), z = al(-140, 20), h = al(8, 45); caja(al(4, 8), h, al(4, 8), toon(0x171230), x, h / 2, z); for (let v = 0; v < 6; v++) caja(.3, al(.4, 2.5), al(.6, 2.4), luz([0xff2d78, 0x27e0ff, 0xffd23e][v % 3]), x + (x > 0 ? -4.1 : 4.1), al(2, h), z + al(-2, 2)) }
    for (let k = -30; k < 8; k++) caja(.25, .02, 2, luz(0xffd23e), 0, .02, k * 5)
    for (let k = 0; k < 6; k++) { const m = new T.Group(); S.add(m); caja(.7, .5, 2.2, toon(0xd61f2c), 0, .8, 0, m); for (const z of [-.9, .9]) { const r = pon(new T.TorusGeometry(.45, .16, 10, 20), toon(0x101014), 0, .5, z, m); r.rotation.y = Math.PI / 2 } const estela = caja(.12, .12, 7, luz(0xff2d55), 0, .8, 4.6, m); estela.material.transparent = true; estela.material.opacity = .6; m.position.set(k % 2 ? 3 : -3, 0, -k * 26); vivos.push((t, dt) => { m.position.z -= dt * (26 + k * 3); if (m.position.z < -150) m.position.z = 30 }) }
  }
  if (i === 1) {
    for (let k = 0; k < 160; k++) { const x = al(-90, 90), z = al(-150, -15), h = al(2, 12); if (Math.abs(x) > 5) caja(al(3, 7), h, al(3, 7), toon(0x3a2430), x, h / 2, z) }
    const g = new T.Group(); g.position.set(0, 0, -110); S.add(g); const a = toon(0x2e3550), b = toon(0x4f5d86), o = luz(0xff9a2e)
    for (const s of [-1, 1]) { caja(7, 26, 8, a, s * 8, 13, 0, g); caja(9, 5, 11, b, s * 8, 2.5, 1, g); caja(5, 24, 5, b, s * 19, 38, 0, g); bola(5, a, s * 18, 52, 0, g) }
    cil(12, 8, 26, a, 0, 39, 0, g); caja(30, 8, 12, b, 0, 52, 0, g); cil(3.5, 4.5, 7, a, 0, 60, 0, g); caja(5, 1, .5, o, 0, 61, 4.3, g); bola(3, o, 0, 46, 10, g)
    pon(new T.SphereGeometry(34, 32, 20), new T.MeshBasicMaterial({ color: 0xffc46b, fog: false }), 30, 30, -240)
    vivos.push(t => { g.position.y = Math.sin(t * .6) * .8 })
  }
  if (i === 2) {
    caja(3.2, .35, 320, toon(0x8a7a68), 0, .15, -120); for (const x of [-.8, .8]) caja(.12, .14, 320, toon(0x3a3a40), x, .4, -120)
    for (let k = 0; k < 26; k++) { const z = 10 - k * 11; cil(.12, .16, 7, toon(0x5a4a3a), -4, 3.5, z); caja(1.6, .12, .12, toon(0x5a4a3a), -4, 6.6, z) }
    const tren = new T.Group(); tren.position.set(8, 0, -60); S.add(tren); for (let v = 0; v < 4; v++) { caja(3, 2.6, 9, toon(0xb8412f), 0, 2.2, v * 9.6, tren); caja(3.1, .4, 9.2, toon(0xf2e3c4), 0, 3.7, v * 9.6, tren); for (let w = -3; w <= 3; w += 2) caja(3.05, 1, 1.2, luz(0xfff2b0), 0, 2.5, v * 9.6 + w, tren) }
    vivos.push((t, dt) => { tren.position.z += dt * 7; if (tren.position.z > 40) tren.position.z = -180 })
    for (let k = 0; k < 40; k++) bola(al(2, 7), luz(0xffffff), al(-200, 200), al(30, 90), al(-260, -90)).scale.y = .45
  }
  if (i === 3) {
    for (let k = 0; k < 18; k++) bola(al(10, 34), toon(k % 2 ? 0x4f9440 : 0x6fbb52), al(-160, 160), -4, al(-240, -70)).scale.y = .4
    for (let k = 0; k < 700; k++) { const x = al(-35, 35), z = al(-70, 15); bola(.09, luz([0xffffff, 0xffd23e, 0xff7aa8, 0x9a7bff][k % 4]), x, .2, z) }
    for (let k = 0; k < 30; k++) bola(al(3, 9), luz(0xffffff), al(-200, 200), al(40, 90), al(-260, -100)).scale.y = .5
    // una cabana de madera sobre cuatro zancos, con globo de tela
    const c = new T.Group(); c.position.set(0, 0, -42); S.add(c); const madera = toon(0x9a623a), techo = toon(0xd8574a)
    caja(9, 6, 8, madera, 0, 13, 0, c); const t1 = pon(new T.ConeGeometry(7.4, 4.5, 4), techo, 0, 18.2, 0, c); t1.rotation.y = Math.PI / 4
    for (const x of [-2.4, 2.4]) caja(1.5, 1.8, .2, luz(0xffe59a), x, 13.4, 4.1, c); caja(1.8, 3, .2, toon(0x4a2c1c), 0, 11.5, 4.1, c)
    bola(5, toon(0x3fb6b0), 0, 30, 0, c).scale.y = 1.2; for (const x of [-3, 3]) cil(.05, .05, 8, toon(0x4a2c1c), x, 22, 0, c)
    const patas = []; for (const [x, z] of [[-3.5, -3], [3.5, -3], [-3.5, 3], [3.5, 3]]) { const p = new T.Group(); p.position.set(x, 10, z); c.add(p); cil(.45, .3, 10, madera, 0, -5, 0, p); caja(1.6, .5, 2.2, toon(0x4a2c1c), 0, -9.8, .4, p); patas.push(p) }
    vivos.push(t => { patas.forEach((p, k) => p.rotation.x = Math.sin(t * 1.6 + (k === 0 || k === 3 ? 0 : Math.PI)) * .2); c.position.x = Math.sin(t * .15) * 14; c.position.y = Math.abs(Math.cos(t * 1.6)) * .4 })
  }
  if (i === 4) {
    suelo.geometry.dispose(); suelo.geometry = new T.CircleGeometry(16, 40); suelo.position.z = -8
    const est = []; for (let k = 0; k < 1500; k++) { const v = new T.Vector3().randomDirection().multiplyScalar(al(150, 350)); est.push(v.x, v.y, v.z) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(est, 3)); S.add(new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 1.1, fog: false })))
    caja(12, 1.4, 1.4, toon(0x6b3a22), 0, .7, -12); caja(12.4, .15, 1.8, toon(0xc98a4a), 0, 1.45, -12)
    for (let x = -5; x <= 5; x += 2) { cil(.45, .45, .15, toon(0xb0302a), x, .9, -10.3); cil(.08, .08, .9, toon(0x222228), x, .45, -10.3) }
    for (let k = 0; k < 24; k++) cil(.13, .16, .6, luz([0x39e58c, 0xffb13d, 0x59b8ff][k % 3]), -5.5 + (k % 12), 2.7 + Math.floor(k / 12) * 1.1, -14)
    for (const y of [2.3, 3.4]) caja(12.6, .12, .6, toon(0x6b3a22), 0, y, -14)
    const planeta = bola(24, toon(0xd98c5f), -55, 22, -130); const aro = pon(new T.TorusGeometry(36, 2, 6, 64), toon(0xe8cfa0), -55, 22, -130); aro.rotation.x = 1.25; vivos.push((t, dt) => planeta.rotation.y += dt * .05)
  }
  // la puerta de luz al final lleva a la pelicula siguiente
  const zp = i === 4 ? -5 : -24, puerta = new T.Group(); puerta.position.set(i === 4 ? 9 : 0, 0, zp); S.add(puerta)
  const aro = pon(new T.TorusGeometry(2, .18, 10, 40), luz(0xffffff), 0, 2.2, 0, puerta), velo = pon(new T.CircleGeometry(1.85, 40), new T.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: .35, side: T.DoubleSide }), 0, 2.2, 0, puerta)
  vivos.push(t => { velo.material.opacity = .3 + Math.sin(t * 3) * .12; aro.rotation.z = t })
  return { S, puerta: puerta.position, nombre: M.n, paso: (t, dt) => { for (const f of vivos) f(t, dt) } }
}

export async function entrar(T, primero = 0, alSalir = () => { }, imagen = null) {
  if (document.getElementById('cine32')) return
  const caja = document.createElement('div'); caja.id = 'cine32'
  caja.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#000;touch-action:none;color:#fff;font:700 15px system-ui;text-align:center'
  caja.innerHTML = '<div style="position:absolute;top:14px;left:0;right:0;text-shadow:0 1px 8px #000;pointer-events:none"></div><div style="position:absolute;bottom:18px;left:12px;right:12px;opacity:.85;text-shadow:0 1px 8px #000;pointer-events:none">Mantén para caminar · arrastra para mirar · cruza el portal · dos dedos para salir</div>'
  const [titulo] = caja.children
  let R
  try { R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }) } catch { return alSalir() }
  R.setPixelRatio(Math.min(devicePixelRatio, 1.5)); caja.prepend(R.domElement); document.body.append(caja)
  const cam = new T.PerspectiveCamera(68, 1, .1, 900); cam.rotation.order = 'YXZ'
  const talla = () => { R.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix() }; talla()
  let n, mundo, id, ant = performance.now()
  const limpia = () => mundo?.S.traverse(o => { o.geometry?.dispose(); o.material?.dispose() })
  const carga = k => { limpia(); n = (k + MUNDOS.length) % MUNDOS.length; mundo = imagen ? crearImagen(T, imagen) : crearMundo(T, n); imagen = null; titulo.textContent = mundo.nombre; cam.position.set(0, 1.7, 6); cam.rotation.set(.08, 0, 0) }
  const dedos = new Map(), teclas = new Set()
  const sale = () => { cancelAnimationFrame(id); limpia(); R.dispose(); R.forceContextLoss(); caja.remove(); removeEventListener('resize', talla); removeEventListener('keydown', baja, true); removeEventListener('keyup', sube, true); alSalir() }
  const baja = e => { e.stopPropagation(); if (e.code === 'Escape') return sale(); teclas.add(e.code) }, sube = e => { e.stopPropagation(); teclas.delete(e.code) }
  caja.addEventListener('pointerdown', e => { e.stopPropagation(); dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size > 1) sale() })
  caja.addEventListener('pointermove', e => { const d = dedos.get(e.pointerId); if (!d) return; cam.rotation.y += (e.clientX - d[0]) * .005; cam.rotation.x = Math.max(-1, Math.min(1, cam.rotation.x + (e.clientY - d[1]) * .004)); d[0] = e.clientX; d[1] = e.clientY })
  for (const ev of ['pointerup', 'pointercancel']) caja.addEventListener(ev, e => dedos.delete(e.pointerId))
  addEventListener('resize', talla); addEventListener('keydown', baja, true); addEventListener('keyup', sube, true)
  carga(primero)
  const cuadro = ahora => {
    id = requestAnimationFrame(cuadro); const dt = Math.min(.05, (ahora - ant) / 1000); ant = ahora
    if (dedos.size === 1 || teclas.has('KeyW') || teclas.has('ArrowUp')) { cam.position.x -= Math.sin(cam.rotation.y) * 6 * dt; cam.position.z -= Math.cos(cam.rotation.y) * 6 * dt }
    if (Math.hypot(cam.position.x - mundo.puerta.x, cam.position.z - mundo.puerta.z) < 1.8) carga(n + 1)
    mundo.paso(ahora / 1000, dt); R.render(mundo.S, cam)
  }
  id = requestAnimationFrame(cuadro)
}

// dentro de una imagen: la foto te rodea y el suelo la refleja
function crearImagen(T, url) {
  const S = new T.Scene(); S.background = new T.Color(0x05050a)
  const tex = new T.TextureLoader().load(url); tex.colorSpace = T.SRGBColorSpace; tex.wrapS = T.MirroredRepeatWrapping; tex.repeat.x = -4
  const pared = (y, o) => { const m = new T.Mesh(new T.CylinderGeometry(30, 30, 30, 64, 1, true), new T.MeshBasicMaterial({ map: tex, side: T.BackSide, transparent: o < 1, opacity: o })); m.position.y = y; S.add(m); return m }
  pared(15, 1); pared(-15, .35).scale.y = -1
  const puerta = new T.Vector3(0, 0, -22), aro = new T.Mesh(new T.TorusGeometry(2, .18, 10, 40), new T.MeshBasicMaterial({ color: 0xffffff })); aro.position.set(0, 2.2, -22); S.add(aro)
  return { S, puerta, nombre: 'Dentro de la imagen', paso: t => { aro.rotation.z = t } }
}

// la pantalla gigante dentro del juego
export function crearCine(T, J, S, puede) {
  const lienzo = Object.assign(document.createElement('canvas'), { width: 512, height: 288 }), x = lienzo.getContext('2d'), tex = new T.CanvasTexture(lienzo); tex.colorSpace = T.SRGBColorSpace
  const g = new T.Group(); g.visible = false; S.add(g)
  const marco = new T.Mesh(new T.BoxGeometry(8.4, 4.9, .3), new T.MeshStandardMaterial({ color: 0x15151c })); marco.position.y = 3.2
  const tela = new T.Mesh(new T.PlaneGeometry(8, 4.5), new T.MeshBasicMaterial({ map: tex, toneMapped: false })); tela.position.set(0, 3.2, .17); g.add(marco, tela)
  let puesta = false, dentro = false, armado = true, cambio = 0, i = 0
  const pinta = () => { const M = MUNDOS[i % MUNDOS.length], d = x.createLinearGradient(0, 0, 0, 288); d.addColorStop(0, '#' + M.cielo[0].toString(16).padStart(6, '0')); d.addColorStop(1, '#' + M.cielo[1].toString(16).padStart(6, '0')); x.fillStyle = d; x.fillRect(0, 0, 512, 288); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '800 40px system-ui'; x.fillText(M.n, 256, 140); x.font = '600 22px system-ui'; x.fillText('Acércate para entrar', 256, 190); tex.needsUpdate = true }
  pinta()
  // imagenes sacadas al mundo: quedan donde las dejas, sin tocar nada de la ciudad
  const marcos = []; let guardadas = []; try { guardadas = JSON.parse(localStorage.getItem('imagenes32') || '[]') } catch { }
  const guarda = () => { try { localStorage.setItem('imagenes32', JSON.stringify(marcos.map(m => ({ u: m.u, p: m.g.position.toArray(), r: m.g.rotation.y })))) } catch { } }
  const marco2 = (u, p, r) => { const q = new T.Group(); const t = new T.TextureLoader().load(u, t => { const a = t.image.width / t.image.height, w = Math.min(4, 3 * a); f.scale.set(w, w / a, 1); f.position.y = w / a / 2 + .2 }); t.colorSpace = T.SRGBColorSpace
    const f = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: t, side: T.DoubleSide, toneMapped: false })); q.add(f); q.position.fromArray(p); q.rotation.y = r; S.add(q); marcos.push({ g: q, u, armado: false }) }
  for (const m of guardadas.slice(-4)) marco2(m.u, m.p, m.r)
  const abre = (u, primero) => { dentro = true; window.pausa32 = true; document.exitPointerLock?.(); entrar(T, primero, () => { dentro = false; window.pausa32 = false }, u) }
  window.cine32api = {
    pon(u) { const dx = Math.sin(J.dir), dz = Math.cos(J.dir); marco2(u, [J.pos.x + dx * 4, J.pos.y, J.pos.z + dz * 4], J.dir + Math.PI); while (marcos.length > 4) S.remove(marcos.shift().g); guarda() },
    cuantas: () => marcos.length,
    quita() { for (const m of marcos.splice(0)) S.remove(m.g); guarda() },
    agua(si) { window.sinAgua32 = !si; for (const m of window.aguas32 || []) m.visible = si },
  }
  return {
    paso(ahora, activo) {
      if (!activo || dentro) return
      if (!puesta) { puesta = true; const dx = Math.sin(J.dir), dz = Math.cos(J.dir); g.position.set(J.pos.x + dx * 12, J.pos.y, J.pos.z + dz * 12); g.rotation.y = J.dir + Math.PI; g.visible = true }
      if (ahora - cambio > 5000) { cambio = ahora; i++; pinta() }
      for (const m of marcos) { const e = Math.hypot(J.pos.x - m.g.position.x, J.pos.z - m.g.position.z); if (e > 3) m.armado = true; else if (m.armado && e < 1.2 && puede()) { m.armado = false; return abre(m.u, 0) } }
      const d = Math.hypot(J.pos.x - g.position.x, J.pos.z - g.position.z)
      if (d > 5) armado = true
      if (armado && d < 2.4 && puede()) { armado = false; dentro = true; window.pausa32 = true; document.exitPointerLock?.(); entrar(T, i % MUNDOS.length, () => { dentro = false; window.pausa32 = false }) }
    }
  }
}
