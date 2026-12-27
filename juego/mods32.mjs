import { crearAnimal } from './animal32.mjs'
// Mods locos: meteoritos, pelotas, jauría, cabezón y bloques
export function crearMods32(T, S, J, Cargador, aviso, x = {}) {
  const extra = crearExtra32(T, S, J, x)
  const e = { meteoros: false, pelotas: false, perros: false, cabezon: false, monos: false, globos: false, gigantes: false }
  const V = () => new T.Vector3(), M = new T.Matrix4(), col = new T.Color(), az = (a, b) => a + Math.random() * (b - a)
  const grupo = new T.Group(); S.add(grupo)
  // meteoritos
  const roca = piedra(T, .6), fuego = new T.MeshBasicMaterial({ color: new T.Color(6, 2.2, .4) }), onda = new T.SphereGeometry(1, 40, 24)
  let met = [], boom = [], tM = 0
  // pelotas
  const NP = 90, bolas = new T.InstancedMesh(new T.SphereGeometry(.28, 32, 24), new T.MeshStandardMaterial({ roughness: .35 }), NP), P = []
  for (let i = 0; i < NP; i++) { P.push({ p: V(), v: V() }); bolas.setColorAt(i, col.setHSL(i / NP, .85, .55)) }
  bolas.visible = false; bolas.frustumCulled = false; grupo.add(bolas)
  const sueltaBola = q => { q.p.set(J.pos.x + az(-8, 8), J.pos.y + az(5, 18), J.pos.z + az(-8, 8)); q.v.set(az(-2, 2), 0, az(-2, 2)) }
  // jauría
  let perros = null
  function cargaPerros() { perros = []; for (let i = 0; i < 8; i++) { const bicho = crearAnimal(T, 'quiltro' + i % 5), o = new T.Group(); o.add(bicho.g); o.position.set(J.pos.x + az(-5, 5), J.pos.y, J.pos.z + az(-5, 5)); o.visible = e.perros; grupo.add(o); perros.push({ o, m: { update: dt => bicho.paso(dt, 3) }, a: i / 8 * 6.28 }) } }
  // tropa de monos, globos y perros gigantes
  let monos = null, globos = null
  const cargaMonos = () => { monos = []; for (let i = 0; i < 6; i++) { const b = crearAnimal(T, 'mono'); b.g.position.copy(J.pos); grupo.add(b.g); monos.push(b) } }
  const cargaGlobos = () => { globos = []; const g = new T.SphereGeometry(.35, 24, 18); for (let i = 0; i < 60; i++) { const o = new T.Mesh(g, new T.MeshStandardMaterial({ color: new T.Color().setHSL(i / 60, .8, .55), roughness: .15, metalness: .1 })); o.scale.y = 1.25; o.position.set(J.pos.x + az(-25, 25), J.pos.y + az(1, 30), J.pos.z + az(-25, 25)); grupo.add(o); globos.push(o) } }
  // bloques
  const cubo = new T.BoxGeometry(1, 1, 1), bloques = new Map(), tonos = [0x6a8f3c, 0x8a6a45, 0x9a9a9a, 0xb5523b, 0xd9b26a]
  let tono = 0
  return {
    e,
    grupos: extra.grupos,
    pon(k, v) {
      if (!(k in e) || extra.tiene(k)) { e[k] = v; extra.pon(k, v); return }
      e[k] = v; if (k === 'pelotas') { bolas.visible = v; if (v) P.forEach(sueltaBola) }
      if (k === 'perros') { if (v && !perros) cargaPerros(); for (const d of perros || []) d.o.visible = v }
      if (k === 'cabezon' && !v) J.h?.Head?.scale.setScalar(1)
      if (k === 'monos') { if (v && !monos) cargaMonos(); for (const b of monos || []) b.g.visible = v }
      if (k === 'globos') { if (v && !globos) cargaGlobos(); for (const o of globos || []) o.visible = v }
      if (k === 'gigantes') { if (v && !perros) { cargaPerros(); for (const d of perros) d.o.visible = e.perros } if (v && !e.perros) this.pon('perros', true); for (const d of perros || []) d.o.scale.setScalar(v ? 4 : 1) }
    },
    bloque() {
      const x = Math.round(J.pos.x + Math.sin(J.dir) * 1.8), z = Math.round(J.pos.z + Math.cos(J.dir) * 1.8), k = x + ',' + z, l = bloques.get(k) || []
      if (l.length >= 12) return
      const m = new T.Mesh(cubo, new T.MeshStandardMaterial({ color: tonos[tono++ % tonos.length], roughness: .85 })); m.position.set(x, J.pos.y + .5 + l.length, z); grupo.add(m); l.push(m); bloques.set(k, l)
    },
    limpia() { for (const l of bloques.values()) for (const m of l) { grupo.remove(m); m.material.dispose() } bloques.clear(); for (const k in e) if (e[k]) this.pon(k, false); for (const m of [...met, ...boom]) grupo.remove(m.o); met = []; boom = [] },
    paso(dt) {
      extra.paso(dt)
      if (e.monos) monos.forEach((b, i) => { const a = i / 6 * 6.28 + performance.now() / 5000, q = b.g.position, dx = J.pos.x + Math.sin(a) * 1.8 - q.x, dz = J.pos.z + Math.cos(a) * 1.8 - q.z, l = Math.hypot(dx, dz), v = l > .2 ? Math.min(6, l * 3) : 0; if (l > 25) q.copy(J.pos); else if (v) { q.x += dx / l * v * dt; q.z += dz / l * v * dt; b.g.rotation.y = Math.atan2(dx, dz) } q.y = J.pos.y; b.paso(dt, v) })
      if (e.globos) for (const o of globos) { o.position.y += dt * .9; o.position.x += Math.sin(o.position.y + o.id) * dt * .4; if (o.position.y > J.pos.y + 35 || Math.hypot(o.position.x - J.pos.x, o.position.z - J.pos.z) > 40) o.position.set(J.pos.x + az(-25, 25), J.pos.y + 1, J.pos.z + az(-25, 25)) }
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

// Catálogo: lluvias, órbitas, estelas, sombreros, cuerpo, cámara, poderes y clima
function crearExtra32(T, S, J, x) {
  const az = (a, b) => a + Math.random() * (b - a), M = new T.Matrix4(), Q = new T.Quaternion(), U = new T.Vector3(), W = new T.Vector3(), UNO = new T.Vector3(1, 1, 1), col = new T.Color()
  const FORMAS = {
    pelotas: () => new T.SphereGeometry(.25, 40, 28), cubos: () => new T.BoxGeometry(.4, .4, .4), rosquillas: () => new T.TorusGeometry(.22, .09, 20, 48), conos: () => new T.ConeGeometry(.2, .5, 40), monedas: () => new T.CylinderGeometry(.22, .22, .05, 40),
    cristales: () => new T.OctahedronGeometry(.3), dados: () => new T.DodecahedronGeometry(.27), pastillas: () => new T.CapsuleGeometry(.12, .28, 4, 10), nudos: () => new T.TorusKnotGeometry(.18, .06, 48, 8), pirámides: () => new T.TetrahedronGeometry(.36),
    estrellas: () => extrude(5, .34, .15), corazones: () => { const h = new T.Shape(); h.moveTo(0, -.3); h.bezierCurveTo(-.5, .02, -.22, .4, 0, .14); h.bezierCurveTo(.22, .4, .5, .02, 0, -.3); return new T.ExtrudeGeometry(h, { depth: .1, bevelEnabled: false }) }
  }
  function extrude(p, r, r2) { const h = new T.Shape(); for (let i = 0; i <= p * 2; i++) { const a = i / p * Math.PI, q = i & 1 ? r2 : r; h[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q) } return new T.ExtrudeGeometry(h, { depth: .1, bevelEnabled: false }) }
  const COLOR = { cubos: null, monedas: 0xd4a017, cristales: 0x66e0ff, corazones: 0xe0245e, estrellas: 0xffd23e }
  const defs = new Map(), grupos = [], activos = new Map()
  const grupo = (n, l) => { grupos.push([n, l.map(([k, nombre, d]) => { defs.set(k, d); return [k, nombre] })]) }
  function malla(forma, n, mat) { const o = new T.InstancedMesh(FORMAS[forma](), mat || new T.MeshStandardMaterial({ roughness: .35, metalness: forma === 'monedas' ? .9 : .15 }), n); o.frustumCulled = false; for (let i = 0; i < n; i++) o.setColorAt(i, COLOR[forma] ? col.set(COLOR[forma]) : col.setHSL(Math.random(), .8, .55)); S.add(o); return o }
  const borra = o => { S.remove(o); o.geometry.dispose(); o.material.dispose() }
  const pone = (o, i, p, a, s = 1) => { Q.setFromAxisAngle(U.set(.4, 1, .2).normalize(), a); o.setMatrixAt(i, M.compose(p, Q, W.copy(UNO).multiplyScalar(s))) }
  // lluvias (12 formas x 3 maneras de caer)
  const lluvia = (forma, modo) => () => { const n = 70, o = malla(forma, n), P = Array.from({ length: n }, () => ({ p: new T.Vector3(0, -99, 0), v: new T.Vector3() })); const suelta = q => { q.p.set(J.pos.x + az(-10, 10), J.pos.y + az(2, 16), J.pos.z + az(-10, 10)); q.v.set(az(-1, 1), 0, az(-1, 1)) }; P.forEach(suelta); let t = 0
    return { paso(dt) { t += dt; P.forEach((q, i) => { if (modo === 'rebota') { q.v.y -= 9.8 * dt; if (q.p.y < J.pos.y + .2 && q.v.y < 0) q.v.y *= -.75 } else if (modo === 'flota') q.v.y = Math.sin(t + i) * .5; else q.v.y = -1.6; q.p.addScaledVector(q.v, dt); if (q.p.y < J.pos.y || Math.hypot(q.p.x - J.pos.x, q.p.z - J.pos.z) > 20) suelta(q); pone(o, i, q.p, t * 2 + i) }); o.instanceMatrix.needsUpdate = true }, fin: () => borra(o) } }
  for (const [modo, titulo, verbo] of [['rebota', 'Lluvias que rebotan', 'Lluvia de'], ['cae', 'Caída lenta', 'Nevada de'], ['flota', 'Cosas flotando', 'Aire lleno de']])
    grupo(titulo, Object.keys(FORMAS).map(f => [modo + '-' + f, `${verbo} ${f}`, lluvia(f, modo)]))
  // órbitas y estelas
  const orbita = forma => () => { const n = 10, o = malla(forma, n), p = new T.Vector3(); let t = 0; return { paso(dt) { t += dt; for (let i = 0; i < n; i++) { const a = t * 1.6 + i / n * 6.283; p.set(J.pos.x + Math.sin(a) * 1.3, J.pos.y + 1.1 + Math.sin(a * 2) * .25, J.pos.z + Math.cos(a) * 1.3); pone(o, i, p, t * 3, .6) } o.instanceMatrix.needsUpdate = true }, fin: () => borra(o) } }
  grupo('Te orbitan', Object.keys(FORMAS).map(f => ['orbita-' + f, 'Órbita de ' + f, orbita(f)]))
  const estela = (r, g, b) => () => { const n = 60, o = malla('pelotas', n, new T.MeshBasicMaterial({ color: new T.Color(r, g, b) })); for (let i = 0; i < n; i++) o.setColorAt(i, col.set(0xffffff)); const P = Array.from({ length: n }, () => new T.Vector3(0, -99, 0)); let i = 0, t = 0; return { paso(dt) { t += dt; if (t > .03) { t = 0; P[i = (i + 1) % n].set(J.pos.x, J.pos.y + .25 + Math.random() * .25, J.pos.z) } for (let k = 0; k < n; k++) pone(o, k, P[(i - k + n) % n], 0, .45 * (1 - k / n)); o.instanceMatrix.needsUpdate = true }, fin: () => borra(o) } }
  grupo('Estelas', [['e-fuego', 'Estela de fuego', estela(5, 1.4, .2)], ['e-hielo', 'Estela de hielo', estela(.5, 2.5, 5)], ['e-toxica', 'Estela tóxica', estela(.6, 4, .3)], ['e-oro', 'Estela de oro', estela(4, 2.8, .3)], ['e-morada', 'Estela morada', estela(2.5, .4, 5)]])
  // sombreros
  const sombrero = (geo, color, alto, gira) => () => { const o = new T.Mesh(geo(), new T.MeshStandardMaterial({ color, roughness: .4, metalness: .3 })), p = new T.Vector3(); S.add(o); return { paso(dt) { const h = J.h.Head; if (!h) return; h.getWorldPosition(p); o.position.set(p.x, p.y + alto, p.z); o.rotation.y += gira * dt }, fin: () => borra(o) } }
  grupo('En la cabeza', [['h-cono', 'Cono de tránsito', sombrero(() => new T.ConeGeometry(.2, .55, 40), 0xff6a00, .45, 0)], ['h-halo', 'Aureola', sombrero(() => new T.TorusGeometry(.2, .03, 16, 64).rotateX(Math.PI / 2), 0xffd23e, .45, 0)], ['h-copa', 'Sombrero de copa', sombrero(() => new T.CylinderGeometry(.15, .15, .4, 40), 0x111111, .38, 0)], ['h-corona', 'Corona', sombrero(() => new T.CylinderGeometry(.19, .16, .16, 8, 1, true), 0xd4a017, .3, .8)], ['h-diamante', 'Diamante flotante', sombrero(() => new T.OctahedronGeometry(.2), 0x66e0ff, .7, 3)], ['h-helice', 'Hélice', sombrero(() => new T.BoxGeometry(.65, .03, .08), 0xd32f2f, .35, 14)]])
  // cuerpo: escalas de huesos
  const hueso = (...l) => () => ({ huesos: l })
  const DOS = (n, v) => [['Left' + n, v], ['Right' + n, v]]
  grupo('Cuerpo', [['c-cabecita', 'Cabeza diminuta', hueso(['Head', .45])], ['c-manos', 'Manos gigantes', hueso(...DOS('Hand', 3))], ['c-sinmanos', 'Manos de bebé', hueso(...DOS('Hand', .4))], ['c-pies', 'Pies enormes', hueso(...DOS('Foot', 2.6))], ['c-brazos', 'Brazos largos', hueso(...DOS('Arm', 1.6))], ['c-tronco', 'Pecho de gorila', hueso(['Spine2', 1.45])], ['c-piernas', 'Piernas gruesas', hueso(...DOS('UpLeg', 1.35))], ['c-guata', 'Guatón', hueso(['Spine', 1.6])], ['c-chico', 'Torso chico', hueso(['Spine', .7])], ['c-antebrazos', 'Antebrazos de marino', hueso(...DOS('ForeArm', 1.7))]])
  // cámara: filtros y giros sobre la imagen
  const filtro = f => () => ({ filtro: f }), giro = g => () => ({ giro: g })
  grupo('Cámara', [['f-gris', 'Blanco y negro', filtro('grayscale(1) contrast(1.15)')], ['f-sepia', 'Película antigua', filtro('sepia(.9)')], ['f-neg', 'Negativo', filtro('invert(1)')], ['f-vivo', 'Colores al máximo', filtro('saturate(2.4)')], ['f-noche', 'Visión nocturna', filtro('brightness(1.8) sepia(1) hue-rotate(60deg) saturate(3)')], ['f-marte', 'Cámara marciana', filtro('sepia(.8) hue-rotate(-35deg) saturate(2)')], ['f-hielo', 'Todo helado', filtro('sepia(.5) hue-rotate(170deg) saturate(1.6)')], ['f-psico', 'Psicodélico', filtro('hue-rotate(140deg) saturate(2)')], ['f-sueno', 'Modo sueño', filtro('blur(1.2px) brightness(1.15)')], ['f-drama', 'Contraste de película', filtro('contrast(1.5) saturate(.8)')], ['g-espejo', 'Mundo espejo', giro('scaleX(-1)')], ['g-cabeza', 'Mundo al revés', giro('rotate(180deg)')], ['g-chueco', 'Cámara chueca', giro('rotate(6deg) scale(1.15)')]])
  // poderes: cambian los controles del juego
  const poder = v => () => ({ tr: v })
  grupo('Poderes', [['p-rapido', 'Correr al doble', poder({ vel: 2 })], ['p-turbo', 'Correr como auto', poder({ vel: 5 })], ['p-tortuga', 'Paso de tortuga', poder({ vel: .5 })], ['p-canguro', 'Salto de canguro', poder({ salto: 9 })], ['p-azotea', 'Salto hasta las azoteas', poder({ salto: 30 })], ['p-luna', 'Gravedad lunar', poder({ grav: .165 })], ['p-cero', 'Casi sin gravedad', poder({ grav: .03 })], ['p-pesado', 'Gravedad de Júpiter', poder({ grav: 2.5 })], ['p-lento', 'Cámara lenta', poder({ lento: .3 })], ['p-acelerado', 'Todo acelerado', poder({ lento: 2 })], ['p-gigante', 'Gigante', poder({ tam: 5 })], ['p-hormiga', 'Tamaño hormiga', poder({ tam: .2 })], ['p-gran', 'Ojo de pez', poder({ fov: 105 })], ['p-volar', 'Volar', poder({ vuela: 1 })], ['p-fantasma', 'Atravesar paredes', poder({ fant: 1 })]])
  // clima y hora (ciudad real)
  const clima = t => () => { const c = x.cielo?.(); if (!c) return null; c.elegir(t); return { fin: () => c.elegir(null) } }, hora = h => () => { const c = x.cielo?.(); if (!c) return null; c.ponerHora(h); return { fin: () => c.ponerHora(null) } }
  grupo('Clima y hora (ciudad real)', [...['despejado', 'nublado', 'lluvia', 'tormenta', 'nieve', 'niebla', 'tornado'].map(t => ['w-' + t, 'Clima: ' + t, clima(t)]), ['t-amanecer', 'Amanecer', hora(6.5)], ['t-mediodia', 'Mediodía', hora(12.5)], ['t-atardecer', 'Atardecer', hora(19.5)], ['t-noche', 'Medianoche', hora(0)]])
  function refresca() {
    const v = [...activos.values()]
    if (x.cv) { x.cv.style.filter = v.map(a => a.filtro).filter(Boolean).join(' '); x.cv.style.transform = v.map(a => a.giro).filter(Boolean).join(' ') }
    if (x.TR) { const tocar = new Set(); for (const [k] of defs) if (k.startsWith('p-')) { const d = defs.get(k)(); for (const n in d.tr) tocar.add(n) } for (const n of tocar) { const a = v.findLast(a => a.tr && n in a.tr); if (a) x.TR[n] = a.tr[n]; else if (x.sueltos?.has(n)) { x.TR[n] = x.TR0[n]; x.sueltos.delete(n) } if (a) x.sueltos?.add(n) } }
  }
  let tocados = new Set()
  x.sueltos = new Set()
  return {
    grupos,
    tiene: k => defs.has(k),
    pon(k, on) { activos.get(k)?.fin?.(); activos.delete(k); if (on) { const a = defs.get(k)(); if (a) activos.set(k, a); else x.aviso?.('Ese mod es para la ciudad real. Viaja desde el Mapa.') } refresca() },
    paso(dt) {
      const k = {}
      for (const a of activos.values()) { if (dt) a.paso?.(dt); for (const [n, v] of a.huesos || []) k[n] = (k[n] || 1) * v }
      for (const n of new Set([...tocados, ...Object.keys(k)])) J.h?.[n]?.scale.setScalar(k[n] || 1)
      tocados = new Set(Object.keys(k))
    }
  }
}

// roca irregular y suave (antes era un sólido de caras planas)
function piedra(T, r) {
  const g = new T.SphereGeometry(r, 48, 32), p = g.attributes.position
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, k = 1 + .18 * Math.sin(3.1 * x + 1.7 * y) * Math.sin(2.7 * z - y) + .09 * Math.sin(7 * y + 5 * z) * Math.sin(6 * x) + .035 * Math.sin(17 * x + 13 * y + 11 * z); p.setXYZ(i, x * r * k, y * r * k, z * r * k) }
  g.computeVertexNormals(); return g
}
