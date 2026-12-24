import { crearAnimo32 } from './animo32.mjs'
// Animales de cuerpo continuo (sin cajas ni bolas sueltas) con pelaje en capas. Perro, bulldog frances y mono.
// cada forma: [ax,ay,az, bx,by,bz, ra, rb, color]  (capsula que va adelgazando)
function malla(T, formas, paso = .02, union = .028) {
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9]
  for (const f of formas) for (let k = 0; k < 3; k++) { const r = Math.max(f[6], f[7]) + paso * 2; min[k] = Math.min(min[k], f[k] - r, f[k + 3] - r); max[k] = Math.max(max[k], f[k] + r, f[k + 3] + r) }
  const n = min.map((m, k) => Math.ceil((max[k] - m) / paso) + 2), [X, Y, Z] = n
  const dist = (f, x, y, z) => { const dx = f[3] - f[0], dy = f[4] - f[1], dz = f[5] - f[2], l = dx * dx + dy * dy + dz * dz, t = l ? Math.max(0, Math.min(1, ((x - f[0]) * dx + (y - f[1]) * dy + (z - f[2]) * dz) / l)) : 0; return Math.hypot(x - f[0] - dx * t, y - f[1] - dy * t, z - f[2] - dz * t) - (f[6] + (f[7] - f[6]) * t) }
  const campo = (x, y, z) => { let d = 1e9; for (const f of formas) { const e = dist(f, x, y, z), h = Math.max(0, union - Math.abs(d - e)) / union; d = Math.min(d, e) - h * h * union * .25 } return d }
  const v = new Float32Array(X * Y * Z); for (let k = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) v[i + X * (j + Y * k)] = campo(min[0] + i * paso, min[1] + j * paso, min[2] + k * paso)
  const P = [], N = [], C = [], I = [], id = new Int32Array(X * Y * Z).fill(-1), col = new T.Color()
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
  for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
    const c = []; let m = 0; for (let q = 0; q < 8; q++) { c[q] = v[i + (q & 1) + X * (j + (q >> 1 & 1) + Y * (k + (q >> 2)))]; if (c[q] < 0) m |= 1 << q }
    if (!m || m === 255) continue
    let x = 0, y = 0, z = 0, t = 0; for (const [a, b] of E) if ((c[a] < 0) !== (c[b] < 0)) { const s = c[a] / (c[a] - c[b]); x += (a & 1) + ((b & 1) - (a & 1)) * s; y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * s; z += (a >> 2) + ((b >> 2) - (a >> 2)) * s; t++ }
    x = min[0] + (i + x / t) * paso; y = min[1] + (j + y / t) * paso; z = min[2] + (k + z / t) * paso
    const h = paso * .5, gx = campo(x + h, y, z) - campo(x - h, y, z), gy = campo(x, y + h, z) - campo(x, y - h, z), gz = campo(x, y, z + h) - campo(x, y, z - h), gl = Math.hypot(gx, gy, gz) || 1
    let best = 1e9, color = 0; for (const f of formas) { const e = dist(f, x, y, z); if (e < best) { best = e; color = f[8] } }
    col.set(color); id[i + X * (j + Y * k)] = P.length / 3; P.push(x, y, z); N.push(gx / gl, gy / gl, gz / gl); C.push(col.r, col.g, col.b)
  }
  const paso3 = [1, X, X * Y]
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) {
    const p = i + X * (j + Y * k), a = v[p] < 0
    for (let e = 0; e < 3; e++) {
      if ((v[p + paso3[e]] < 0) === a) continue
      const u = paso3[(e + 1) % 3], w = paso3[(e + 2) % 3], q = [id[p - u - w], id[p - w], id[p], id[p - u]]
      if (q.some(n => n < 0)) continue
      if (a) I.push(q[0], q[1], q[2], q[0], q[2], q[3]); else I.push(q[0], q[2], q[1], q[0], q[3], q[2])
    }
  }
  return { P, N, C, I }
}

const CAPAS = 6
function geo(T, d) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(d.P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(d.N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(d.C, 3)); g.setIndex(d.I); g.instanceCount = CAPAS; g.computeBoundingSphere(); return g
}
function pelaje(T, largo) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 })
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vPe;varying float vCa;\nvoid main() {').replace('#include <begin_vertex>', `#include <begin_vertex>\nvCa=float(gl_InstanceID)/${(CAPAS - 1).toFixed(1)};vPe=position;transformed+=normal*vCa*${largo.toFixed(4)};transformed.y-=vCa*vCa*${(largo * .5).toFixed(4)};`)
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vPe;varying float vCa;float hp(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}\nvoid main() {').replace('#include <color_fragment>', `#include <color_fragment>\nfloat hh=hp(floor(vPe*430.));if(vCa>0.&&hh<vCa*.92)discard;diffuseColor.rgb*=(.55+.55*vCa)*(.82+.36*hp(floor(vPe*150.)));`)
  }
  m.customProgramCacheKey = () => 'pelaje' + largo
  return m
}

const oscuro = 0x0b0908, hocicoN = 0x171312
function perroDe(c, claro, chato) {
  const oreja = new Number(((c >> 16) * .6 | 0) << 16 | ((c >> 8 & 255) * .6 | 0) << 8 | (c & 255) * .6 | 0).valueOf()
  const cab = [[0, 0, -.01, 0, .01, .02, .095, .085, c], [0, -.025, .06, 0, -.035, chato ? .1 : .17, .06, chato ? .048 : .036, claro]]
  for (const s of [-1, 1]) cab.push(chato ? [s * .06, .05, 0, s * .1, .19, -.01, .042, .012, c] : [s * .07, .07, -.02, s * .14, -.03, -.03, .03, .026, oreja])
  return {
    cuerpo: [[0, .3, .12, 0, .28, -.16, .13, .105, c], [0, .25, .12, 0, .25, .02, .11, .11, claro], [0, .32, .13, 0, .43, .22, .09, .065, c]],
    cabeza: cab, en: [0, chato ? .44 : .47, .25], nariz: chato ? .145 : .205, ojos: [.043, .02, chato ? .082 : .075],
    patas: [[-.085, .26, .13], [.085, .26, .13], [-.085, .27, -.16], [.085, .27, -.16]].map((p, i) => ({ en: p, formas: [[0, 0, 0, 0, -.11, i > 1 ? -.035 : 0, .058, .034, c], [0, -.11, i > 1 ? -.035 : 0, 0, -p[1] + .03, 0, .032, .026, c], [0, -p[1] + .025, 0, 0, -p[1] + .025, .035, .033, .026, claro]] })),
    cola: { en: [0, .33, -.25], formas: chato ? [[0, 0, 0, 0, .02, -.05, .035, .02, c]] : [[0, 0, 0, 0, .06, -.11, .034, .024, c], [0, .06, -.11, 0, .17, -.15, .024, .011, claro]] },
  }
}
function mono(c, piel) {
  return {
    cuerpo: [[0, .2, -.02, 0, .34, .01, .085, .082, c], [0, .22, .04, 0, .3, .05, .058, .056, piel]],
    cabeza: [[0, 0, 0, 0, .012, -.005, .092, .09, c], [0, -.005, .045, 0, -.005, .06, .068, .06, piel], [0, -.045, .055, 0, -.048, .1, .045, .032, piel], [-.09, .01, 0, -.125, .01, 0, .03, .036, piel], [.09, .01, 0, .125, .01, 0, .03, .036, piel]],
    cabeza_en: 1, en: [0, .46, .02], nariz: .128, ojos: [.03, .015, .102],
    patas: [[-.1, .34, 0], [.1, .34, 0], [-.055, .2, -.02], [.055, .2, -.02]].map((p, i) => ({ en: p, formas: i < 2 ? [[0, 0, 0, Math.sign(p[0]) * .04, -.14, .02, .036, .026, c], [Math.sign(p[0]) * .04, -.14, .02, Math.sign(p[0]) * .03, -.29, .05, .024, .018, c], [Math.sign(p[0]) * .03, -.29, .05, Math.sign(p[0]) * .03, -.31, .075, .026, .018, piel]] : [[0, 0, 0, 0, -.09, .05, .042, .028, c], [0, -.09, .05, 0, -.175, 0, .027, .02, c], [0, -.18, 0, 0, -.18, .07, .026, .018, piel]] })),
    cola: { en: [0, .2, -.08], formas: [[0, 0, 0, 0, -.02, -.13, .028, .022, c], [0, -.02, -.13, 0, .1, -.23, .022, .019, c], [0, .1, -.23, 0, .24, -.2, .019, .016, c], [0, .24, -.2, 0, .23, -.11, .016, .012, c]] },
  }
}
const TIPOS = {
  bulldog: () => perroDe(0x17161a, 0x2a262b, true),
  quiltro0: () => perroDe(0x8a6238, 0xd8b98c, false), quiltro1: () => perroDe(0x2b2320, 0x8a6a4a, false), quiltro2: () => perroDe(0xc9b08a, 0xefe4d0, false), quiltro3: () => perroDe(0x5a3a22, 0xc9a070, false), quiltro4: () => perroDe(0xcfcac0, 0xf4f0e8, false),
  mono: () => mono(0x5e3b1f, 0xd3a478),
}
const hechos = new Map()
const quietoRapido = g => g === 'salta' || g === 'olfatea' ? 4 : 2
export function crearAnimal(T, tipo = 'quiltro0') {
  let h = hechos.get(tipo)
  if (!h) { const d = TIPOS[tipo](); h = { d, cuerpo: geo(T, malla(T, d.cuerpo)), cabeza: geo(T, malla(T, d.cabeza, .013, .022)), patas: d.patas.map(p => geo(T, malla(T, p.formas, .015, .02))), cola: geo(T, malla(T, d.cola.formas, .013, .018)) }; hechos.set(tipo, h) }
  const d = h.d, g = new T.Group(), tronco = new T.Group(), mat = pelaje(T, tipo === 'bulldog' ? .006 : .012); g.add(tronco)
  const pieza = (geometria, padre, en = [0, 0, 0]) => { const o = new T.Mesh(geometria, mat); o.position.fromArray(en); o.castShadow = true; o.frustumCulled = false; padre.add(o); return o }
  pieza(h.cuerpo, tronco)
  const cabeza = new T.Group(); cabeza.position.fromArray(d.en); tronco.add(cabeza); pieza(h.cabeza, cabeza)
  const brillo = new T.MeshStandardMaterial({ color: oscuro, roughness: .08 }), trufa = new T.MeshStandardMaterial({ color: hocicoN, roughness: .35 })
  const [ox, oy, oz] = d.ojos; for (const s of [-1, 1]) { const o = new T.Mesh(new T.SphereGeometry(.013, 16, 12), brillo); o.position.set(s * ox, oy, oz + (tipo === 'mono' ? .012 : .02)); cabeza.add(o) }
  const na = new T.Mesh(new T.SphereGeometry(.021, 16, 12), trufa); na.scale.set(1.35, .9, .9); na.position.set(0, tipo === 'mono' ? -.028 : -.022, d.nariz); cabeza.add(na)
  const patas = d.patas.map((p, i) => pieza(h.patas[i], tronco, p.en)), cola = pieza(h.cola, tronco, d.cola.en)
  // patas traseras: las que van detrás del centro
  const atras = d.patas.map(p => p.en[2] < 0), alto = Math.max(...d.patas.map(p => p.en[1])), animo = crearAnimo32()
  let fase = 0, res = 0
  const hacia = (obj, k, v, s) => { obj[k] += (v - obj[k]) * s }
  return { g, tronco, cabeza, patas, cola, paso(dt, v = 0) {
    const { gesto, t } = animo(dt, v), s = Math.min(1, dt * 9), galope = v > 4
    fase += dt * (v ? (galope ? 5 + v * 1.6 : 6 + v * 2.4) : 2); res += dt * (gesto === 'echado' ? 1.6 : quietoRapido(gesto))
    let ty = Math.sin(res * 1.6) * .004, tx = 0, tz = 0, cx = -.12 + Math.sin(res * .5) * .05, cy = 0, cz = 0, cv = .45, cr = 2.4
    const pata = [0, 0, 0, 0]
    if (v) {
      patas.forEach((p, i) => pata[i] = Math.sin(fase + (galope ? (atras[i] ? Math.PI * .8 : 0) + i * .18 : i === 0 || i === 3 ? 0 : Math.PI)) * Math.min(.8, .35 + v * .1))
      ty = Math.abs(Math.sin(fase)) * (galope ? .06 : .025); tx = galope ? Math.sin(fase) * .14 : .03; cx = Math.sin(fase * 2) * .04; cv = .3
    } else if (gesto === 'mira') { cy = Math.sin(t * 1.4) * .7; cz = Math.sin(t * .9) * .18 }
    else if (gesto === 'olfatea') { cx = .55 + Math.sin(t * 9) * .05; cy = Math.sin(t * 2.2) * .35; tx = .08; cv = .7 }
    else if (gesto === 'sienta' || gesto === 'rasca') {
      tx = -.45; ty = -alto * .3; cx = .2; atras.forEach((b, i) => pata[i] = b ? -1.05 : .45)
      if (gesto === 'rasca') { const i = atras.indexOf(true); pata[i] = -1.6 + Math.sin(t * 26) * .25; cz = .35 }
    } else if (gesto === 'salta') { const h = Math.abs(Math.sin(t * 5.7)); ty = h * .14; tx = -h * .2; atras.forEach((b, i) => pata[i] = h * (b ? .7 : -.8)); cv = .7; cr = 9 }
    else if (gesto === 'sacude') { tz = Math.sin(t * 34) * .14; cz = -tz * 1.4; cr = 20 }
    else if (gesto === 'echado') { ty = -alto * .62; atras.forEach((b, i) => pata[i] = b ? -1.45 : -1.4); cx = .28; cv = .08 }
    hacia(tronco.position, 'y', ty, s); hacia(tronco.rotation, 'x', tx, s); hacia(tronco.rotation, 'z', tz, gesto === 'sacude' ? 1 : s)
    patas.forEach((p, i) => hacia(p.rotation, 'x', pata[i], v ? 1 : s))
    hacia(cabeza.rotation, 'x', cx, s); hacia(cabeza.rotation, 'y', cy, s); hacia(cabeza.rotation, 'z', cz, s)
    cola.rotation.y = Math.sin(res * cr) * cv
  } }
}
