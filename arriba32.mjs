// Portada del artista: el juego corre arriba en modo videoclip y más abajo hay una escena 3D que avanza al bajar
const N = document.currentScript?.dataset.n || document.querySelector('script[data-n]')?.dataset.n || '27'
const rosa = N === '509'
const css = document.createElement('style')
css.textContent = `.juego32{position:relative;height:100vh;height:100svh;background:#000;overflow:hidden}
.juego32 iframe{width:100%;height:100%;border:0;pointer-events:none}.juego32 a{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;padding:14px;color:#fff;font:700 14px system-ui;text-decoration:none;text-shadow:0 1px 8px #000}
.escena32{position:relative;height:320vh;background:#05060a}.escena32 div{position:sticky;top:0;height:100vh;overflow:hidden}.escena32 canvas{display:block;width:100%;height:100%}
.escena32 p{position:absolute;left:0;right:0;bottom:8vh;margin:0;text-align:center;color:#fff;font:800 clamp(28px,8vw,64px) system-ui;letter-spacing:.04em;text-shadow:0 2px 18px #000}`
document.head.append(css)
const el = (t, c, h) => Object.assign(document.createElement(t), { className: c || '', innerHTML: h || '' })

// 1. juego arriba
if (!navigator.connection?.saveData) {
  const caja = el('section', 'juego32'), f = el('iframe'), a = el('a', '', 'Toca para jugar')
  f.title = 'Videoclip dentro del juego'; f.tabIndex = -1
  a.href = 'juego/index.html'; caja.append(f, a); const portada = document.querySelector('.rd, .vd, .pa32'); if (portada) portada.after(caja); else document.body.prepend(caja)
  // en el teléfono el juego se descarga al salir de vista: dos escenas 3D a la vez agotan la memoria y la página queda en blanco
  const movil = matchMedia('(pointer:coarse)').matches
  new IntersectionObserver(([e]) => { const visto = e.intersectionRatio > .2; if (movil) { const u = visto ? 'juego/index.html?clip=1' : 'about:blank'; if (f.getAttribute('src') !== u) f.src = u } else { if (visto && !f.getAttribute('src')) f.src = 'juego/index.html?clip=1'; try { f.contentWindow.pausa32 = !visto } catch { } } }, { threshold: [0, .2, .5] }).observe(caja)
}

// 2. escena que se mueve al bajar (se carga al acercarse)
const sec = el('section', 'escena32'), dentro = el('div'), letra = el('p')
sec.append(dentro); dentro.append(letra); (document.querySelector('main') || document.body).after(sec)
const io = new IntersectionObserver(async ([e]) => {
  if (!e.isIntersecting) return; io.disconnect()
  try { await monta() } catch (x) { console.error(x); sec.remove() }
}, { rootMargin: '600px' })
io.observe(sec)

async function monta() {
  const T = await import('three')
  const R = new T.WebGLRenderer({ antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 1.5)); R.toneMapping = T.ACESFilmicToneMapping
  dentro.prepend(R.domElement)
  const S = new T.Scene(), cam = new T.PerspectiveCamera(48, 1, .1, 200), luz = rosa ? 0xff2244 : 0xffd21a
  S.background = new T.Color(rosa ? 0x12060c : 0x070b14); S.fog = new T.Fog(S.background, 18, 60)
  S.add(new T.HemisphereLight(0x8899cc, 0x221a14, 1.1))
  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .6, ...o })
  const caja = (w, h, d, m, x, y, z) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); S.add(q); return q }
  caja(60, .1, 160, mat(0x14161b, { roughness: .18, metalness: .5 }), 0, -.05, -40)
  const foco = (x, y, z, c, i) => { const p = new T.PointLight(c, i, 22, 1.6); p.position.set(x, y, z); S.add(p) }
  if (!rosa) { // bencinera
    const am = mat(0xf2c200), neon = mat(0xffffff, { emissive: 0xfff2c4, emissiveIntensity: .9 })
    caja(11, .5, 7, am, 0, 4.4, -1); caja(10.4, .06, 6.4, neon, 0, 4.12, -1)
    for (const x of [-4.6, 4.6]) caja(.35, 4.4, .35, am, x, 2.2, -3.4)
    for (const x of [-3, 0, 3]) { caja(.8, 1.7, .5, mat(0xe9ecef), x, .85, -2.4); caja(.6, .35, .02, mat(0x0a1a12, { emissive: 0x1fa35a }), x, 1.35, -2.13); caja(.82, .2, .52, am, x, 1.8, -2.4) }
    const c = Object.assign(document.createElement('canvas'), { width: 256, height: 256 }), g = c.getContext('2d')
    g.fillStyle = '#f2c200'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#111'; g.font = '900 170px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('27', 128, 138)
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace
    caja(.2, 5, .2, mat(0x333333), -7, 2.5, 0); caja(1.8, 1.8, .2, new T.MeshBasicMaterial({ map: tx }), -7, 5.6, 0)
    foco(-2.5, 3.6, 0, 0xfff0cc, 30); foco(3, 3.6, 0, 0xfff0cc, 30)
  } else for (let i = 0; i < 26; i++) { // calle roja de noche
    const z = 6 - i * 4.5, l = i % 2 ? 1 : -1
    caja(.12, 4, .12, mat(0x222226), l * 4.6, 2, z); caja(.7, .12, .2, mat(0xffffff, { emissive: luz, emissiveIntensity: 3 }), l * 4.3, 4, z)
    caja(3.5, 3 + (i * 7 % 5), 3.6, mat(0x1c1016), -l * 9, (3 + (i * 7 % 5)) / 2, z)
    caja(.05, .9, 1.6, mat(0x000000, { emissive: i % 3 ? luz : 0x3355ff, emissiveIntensity: 1.4 }), -l * 7.22, 1.6, z)
    caja(.14, .02, 1.8, mat(0x999999), 0, .01, z)
  }
  S.environment = new T.PMREMGenerator(R).fromScene(S, .05).texture // reflejos del propio lugar en la pintura y el piso mojado
  const auto = new T.Group(); S.add(auto); const luzAuto = new T.PointLight(luz, 14, 12, 1.5); luzAuto.position.set(0, 2.2, 2.6); auto.add(luzAuto)
  import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => new GLTFLoader().load('juego/auto.glb', g => {
    const o = g.scene, b = new T.Box3().setFromObject(o), t = b.getSize(new T.Vector3()), e = 4.5 / Math.max(t.x, t.z), c = b.getCenter(new T.Vector3())
    o.scale.setScalar(e); o.position.set(-c.x * e, -b.min.y * e, -c.z * e); auto.add(o)
  })).catch(() => auto.add(new T.Mesh(new T.BoxGeometry(2, 1, 4.4), mat(luz))))
  const gotas = new Float32Array(2400); for (let i = 0; i < 2400; i += 3) { gotas[i] = Math.random() * 30 - 15; gotas[i + 1] = Math.random() * 10; gotas[i + 2] = Math.random() * 30 - 18 }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(gotas, 3))
  const lluvia = new T.Points(geo, new T.PointsMaterial({ color: 0xaac4ff, size: .035, transparent: true, opacity: .6 })); S.add(lluvia)
  const letras = rosa ? ['LAFNN509', 'DE NOCHE', 'BAJO LA LLUVIA'] : ['27GUNSSOSA', '27 MADRUGADA', 'LLENA EL ESTANQUE']
  let p = 0, visto = false, ant = 0
  const talla = () => { const w = dentro.clientWidth, h = dentro.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 68 : 48; cam.updateProjectionMatrix() }
  talla(); addEventListener('resize', talla)
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; if (visto) requestAnimationFrame(cuadro) }).observe(sec)
  const ss = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }
  function cuadro(t) {
    if (!visto || t === ant) return; ant = t; requestAnimationFrame(cuadro)
    const r = sec.getBoundingClientRect(), q = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)))
    p += (q - p) * .12; letra.textContent = letras[Math.min(2, p * 3 | 0)]
    if (rosa) { const z = 4 - p * 80, a = 2.7 - p * 3.6; auto.position.set(Math.sin(p * 9) * .9, 0, z); auto.rotation.y = Math.PI + Math.cos(p * 9) * .12; cam.position.set(Math.sin(a) * 7, 1.3 + p * 1.8, z + Math.cos(a) * 7); cam.lookAt(auto.position.x, .8, z) }
    else { const llega = ss(p * 1.7); auto.position.set(16 - 16 * llega, 0, .2); auto.rotation.y = -Math.PI / 2; const a = -.7 + p * 1.6, d = 13 - 6.5 * ss(p); cam.position.set(Math.sin(a) * d, 3.2 - 1.9 * ss(p), Math.cos(a) * d); cam.lookAt(auto.position.x * .35, 1.4, -.5) }
    for (let i = 1; i < 2400; i += 3) { gotas[i] -= .22; if (gotas[i] < 0) gotas[i] += 10 } geo.attributes.position.needsUpdate = true; lluvia.position.z = rosa ? auto.position.z : 0
    R.render(S, cam)
  }
}

// la imagen fija del canal pasa a ser video en movimiento, elegido según lo que esa persona más ve
const mast = document.querySelector('img.mast'), clips = [...document.querySelectorAll('[data-clip]')].map(a => a.dataset.clip)
if (mast && clips.length && !navigator.connection?.saveData) {
  let v = {}; try { v = JSON.parse(localStorage.getItem('gusto32') || '{}') } catch { }
  const p = clips.map(id => 1 + Math.min(8, v[id] || 0)); let r = Math.random() * p.reduce((a, b) => a + b, 0); const id = clips.find((_, i) => (r -= p[i]) <= 0) || clips[0]
  const caja = el('div'); caja.style.cssText = 'position:relative;overflow:hidden;aspect-ratio:16/6;border-radius:14px'
  const f = el('iframe'); f.title = 'Video de fondo'; f.tabIndex = -1; f.allow = 'autoplay'; f.style.cssText = 'position:absolute;left:0;top:50%;width:100%;aspect-ratio:16/9;transform:translateY(-50%) scale(1.05);border:0;pointer-events:none'
  f.src = `https://www.youtube.com/embed/${id}?autoplay=1&mute=1&controls=0&loop=1&playlist=${id}&playsinline=1`
  caja.append(f); mast.replaceWith(caja)
  document.querySelectorAll('[data-clip]').forEach(a => a.addEventListener('click', () => { v[a.dataset.clip] = (v[a.dataset.clip] || 0) + 1; try { localStorage.setItem('gusto32', JSON.stringify(v)) } catch { } }))
}

// la mascota del artista, siempre a mano: abre su conversacion dentro del juego
{ const perro = String(N) === '27', a = document.createElement('a')
  a.href = 'juego/index.html?app=ia32'; a.setAttribute('aria-label', perro ? 'Hablar con el bulldog' : 'Hablar con el monito')
  a.style.cssText = 'position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom));width:66px;height:66px;border-radius:50%;border:2px solid #fff;box-shadow:0 6px 24px #000a;z-index:50;background:#9aa4ad center/cover url(juego/mascota-' + (perro ? 'bulldog' : 'monito') + '.jpg)'
  document.body.append(a) }
