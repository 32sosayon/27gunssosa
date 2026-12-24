// Música real del artista (reproductor oficial de YouTube), fondo del teléfono con logo y video, simulaciones anidadas y cámara.
const AV = { 27: 'https://yt3.googleusercontent.com/MQjo2HzXznQCMNB2Hu6i-dRut68dGt0OwH3PCS2WD9M4RHn4og4oLTpISaXfTgx4LEdxnZ1mlg=s160-c-k-c0x00ffffff-no-rj', 509: 'https://yt3.googleusercontent.com/2oeUwmlF55JnFMWVerPs08NEsjRyTljj-2s6pbjv_eC_JBpU8GEQHAuXVNyKPVubBUoUYhBLoA=s160-c-k-c0x00ffffff-no-rj', 32: 'sosayon.png' }
const IDS = { 27: ['rrcv00mMTlc', 'gz2aaO_aH34', 'V6EoCOzdzpQ', 'cAyEMwBxXKE', 'XzELbjPYtyo'], 509: ['6rE374t4N7A', 'iKqxeh79DGM', 'UJWhZvGrWWs', 'O-vhmHMKsgY', 'JWoAlVIVl_g'] }
const yt = (id, extra) => `https://www.youtube.com/embed/${id}?autoplay=1&playsinline=1${extra}`
const marco = (src, css) => Object.assign(document.createElement('iframe'), { src, allow: 'autoplay; encrypted-media', title: 'YouTube', style: css })
let player = null
export const musica = {
  get sonando() { return !!player },
  // lo que más escucha cada persona pesa más; la cuenta queda solo en su equipo
  elige(l) { let v = {}; try { v = JSON.parse(localStorage.getItem('gusto32') || '{}') } catch { } const p = l.map(id => 1 + Math.min(8, v[id] || 0)); let r = Math.random() * p.reduce((a, b) => a + b, 0); return l.find((_, i) => (r -= p[i]) <= 0) || l[0] },
  cuenta(id) { try { const v = JSON.parse(localStorage.getItem('gusto32') || '{}'); v[id] = (v[id] || 0) + 1; localStorage.setItem('gusto32', JSON.stringify(v)) } catch { } },
  pon(id) { this.cuenta(id); this.apaga(); player = marco(yt(id, ''), 'position:fixed;left:8px;top:8px;width:200px;height:200px;border:0;border-radius:12px;z-index:18'); document.body.append(player) },
  azar(num) { const l = IDS[num] || [...IDS[27], ...IDS[509]]; this.pon(this.elige(l)) },
  apaga() { player?.remove(); player = null }
}
const nivel = +new URLSearchParams(location.search).get('sim') || 0

export function extras({ APPS, SVG, api, el, texto, boton, cerrar, zona, tel }) {
  const canciones = () => (api.negocio?.()?.propios || []).filter(a => /youtube\.com\/watch/.test(a.enlace || '')).map(a => [a.marca, a.texto, a.enlace.split('v=')[1]?.slice(0, 11)])
  const lista = (q, re) => {
    for (const [artista, tema, id] of canciones()) q.append(boton(`▶ ${tema} · ${artista}`, () => { api.radio?.prender(false); musica.pon(id) }))
    if (musica.sonando) q.append(boton('Apagar la música', () => { musica.apaga(); re() }))
  }
  window.tocar32 = id => { api.radio?.prender(false); musica.pon(id) }
  APPS.radio = { n: 'Radio', c: '#b0368c', f(q, re) { q.append(texto('Canciones reales, desde el canal oficial.', 'mut')); lista(q, re) } }
  APPS.youtube = { n: 'YouTube', c: '#bd1728', f(q, re) { lista(q, re) } }
  for (const [k, n] of [['instagram', 'Instagram'], ['tiktok', 'TikTok']]) if (APPS[k]) APPS[k].f = q => q.append(texto(`Falta el usuario oficial de ${n} para mostrarlo aquí dentro.`))
  delete APPS.serp
  APPS.tele = { n: 'Tele', c: '#111827', f(q) {
    q.append(texto('Canales propios: videoclips y conciertos, sin fin.', 'mut'))
    const pantalla = el('div'); q.append(pantalla)
    const canal = (n, ids) => q.append(boton(n, () => { musica.apaga(); api.radio?.prender(false); const id = musica.elige(ids), v = marco(yt(id, `&loop=1&playlist=${[id, ...ids.filter(x => x !== id)].join(',')}`), 'width:100%;aspect-ratio:16/9;border:0;border-radius:12px'); musica.cuenta(id); pantalla.replaceChildren(v) }))
    if (zona !== '509') canal('Canal 27 · videoclips', IDS[27]); if (zona !== '27') canal('Canal 509 · videoclips', IDS[509])
    q.append(boton('Canal en vivo · tu videoclip', () => { cerrar(); api.videoclip() }), boton('Canal concierto', () => q.dispatchEvent(new CustomEvent('abre32', { bubbles: true, detail: 'eventos' }))))
  } }
  SVG.tele = '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 3l4 4 4-4"/>'
  APPS.biblioteca = { n: 'Juegos', c: '#305d3f', f(q) {
    q.append(texto('Juegos dentro del mundo, en 3D.', 'mut'),
      boton('Simulación dentro de la simulación', () => { cerrar(); simular() }),
      boton('Reparto contra el reloj (ciudad real)', () => APPS.trabajos && q.dispatchEvent(new CustomEvent('abre32', { bubbles: true, detail: 'trabajos' }))),
      boton('Videoclip', () => { cerrar(); api.videoclip() }))
  } }
  function simular() {
    if (nivel >= (matchMedia('(pointer:coarse)').matches ? 1 : 3)) return alert('Este es el último nivel: más niveles dejan sin memoria al equipo.')
    const f = marco(location.pathname + '?sim=' + (nivel + 1), 'position:fixed;inset:6vh 4vw;width:92vw;height:88vh;border:2px solid #fff6;border-radius:18px;z-index:60;background:#000')
    f.allow = 'autoplay; camera; fullscreen'; document.body.append(f); window.pausa32 = true
    window.salirSim32 = () => { f.remove(); window.pausa32 = false }
  }
  if (nivel) APPS.salir = { n: 'Salir nivel ' + (nivel + 1), c: '#7f1d1d', f() { window.parent.salirSim32?.() } }
  SVG.salir = '<path d="M10 4H4v16h6M14 8l4 4-4 4M8 12h10"/>'
  SVG.camara = '<path d="M4 8h4l2-3h4l2 3h4v11H4z"/><circle cx="12" cy="13" r="3.5"/>'; SVG.web = '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16"/>'
  APPS.camara = { n: 'Cámara', c: '#374151', f(q) {
    q.append(texto('En la selfie: toca para salir, mantén el dedo para sacar la foto.', 'mut'),
      boton('Selfie', () => { cerrar(); api.selfie(false) }),
      boton('Selfie con mis gestos (pide tu cámara)', () => { cerrar(); api.selfie(true) }),
      texto('Tu cámara se procesa solo en este equipo; no se guarda ni se envía.', 'mut'))
    for (const u of window.fotos32 || []) { const a = el('a', { href: u, download: 'foto32.jpg' }); a.append(el('img', { src: u, st: 'width:100%;border-radius:10px', alt: 'Foto del personaje' })); q.append(a) }
  } }
  APPS.web = { n: 'La web', c: '#1f2937', f() { location.href = '../' } }
  // fondo del inicio: video del artista sin sonido y su logo; solo corre con el teléfono abierto
  const pant = tel.querySelector('.pant'), id = (IDS[zona] || IDS[27])[0]
  document.head.append(Object.assign(document.createElement('style'), { textContent: '.pant>*{position:relative;z-index:1}.pant>.fondo32{position:absolute;z-index:0;top:0;left:50%;width:420%;height:100%;transform:translateX(-50%);border:0;pointer-events:none;opacity:.6}.logo32{display:block;width:74px;height:74px;border-radius:50%;margin:14px auto 0;object-fit:cover}' }))
  let fondo = null
  new MutationObserver(() => {
    if (tel.hidden) { fondo?.remove(); fondo = null } else if (!fondo) { fondo = marco(yt(id, `&mute=1&controls=0&loop=1&playlist=${id}`), ''); fondo.className = 'fondo32'; pant.prepend(fondo) }
  }).observe(tel, { attributes: true, attributeFilter: ['hidden'] })
  return { logo: () => el('img', { className: 'logo32', src: AV[zona] || AV[32], alt: '' }) }
}

// Tu cara mueve la cabeza del personaje y tu mano levantada, su brazo (MediaPipe, en el equipo)
export async function gestos(salida, sigue) {
  const flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 480 } })
  try {
    const M = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14', mp = await import(M + '/vision_bundle.mjs'), fs = await mp.FilesetResolver.forVisionTasks(M + '/wasm')
    const de = n => ({ baseOptions: { modelAssetPath: `https://storage.googleapis.com/mediapipe-models/${n}/${n}/float16/1/${n}.task` }, runningMode: 'VIDEO' })
    const cara = await mp.FaceLandmarker.createFromOptions(fs, { ...de('face_landmarker'), outputFacialTransformationMatrixes: true }), manos = await mp.HandLandmarker.createFromOptions(fs, { ...de('hand_landmarker'), numHands: 2 })
    const v = Object.assign(document.createElement('video'), { muted: true, playsInline: true, srcObject: flujo }); await v.play()
    const paso = () => {
      if (!sigue()) { flujo.getTracks().forEach(t => t.stop()); cara.close(); manos.close(); return }
      const t = performance.now(), m = cara.detectForVideo(v, t).facialTransformationMatrixes?.[0]?.data
      if (m) { salida.yaw = Math.atan2(m[8], m[10]); salida.pitch = Math.asin(Math.max(-1, Math.min(1, -m[9]))); salida.roll = Math.atan2(m[1], m[5]) }
      const h = manos.detectForVideo(v, t).landmarks; salida.mano = h.some(l => l[0].y < .75)
      setTimeout(paso, 66)
    }
    paso()
  } catch (e) { flujo.getTracks().forEach(t => t.stop()); throw e }
}
