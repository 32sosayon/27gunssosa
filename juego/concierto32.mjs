// Concierto dentro del juego: escenario original, el artista en pantalla, música del canal (reproductor oficial)
// y estrellas para juntar. Empieza solo a cada hora en punto, como evento sorpresa o al pedirlo.
export function crearConcierto32({ T, S, J, num, musica, aviso, paga = () => { }, puede = () => true }) {
  const ARTISTA = { 27: ['27gunssosa', '27 Madrugada', 0xffd23e], 509: ['LaFnn509', '509 Bajo la lluvia', 0xff6d8d] }[num] || ['32SOSAYON', 'En vivo', 0x5ad1ff]
  const DURA = 90, hora = () => Math.ceil((Date.now() + 1000) / 3600000) * 3600000
  let g = null, t = 0, activo = false, proximo = hora(), juntadas = 0, barras = [], haces = [], estrellas = [], cielo = null

  function cartel() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'), col = '#' + ARTISTA[2].toString(16).padStart(6, '0')
    const f = x.createLinearGradient(0, 0, 0, 512); f.addColorStop(0, '#05060c'); f.addColorStop(1, '#1b1030'); x.fillStyle = f; x.fillRect(0, 0, 1024, 512)
    x.textAlign = 'center'; x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 40; x.font = '900 130px system-ui'; x.fillText(ARTISTA[0], 512, 250, 960); x.fillStyle = '#fff'; x.shadowBlur = 0; x.font = '600 56px system-ui'; x.fillText(ARTISTA[1] + ' · en concierto', 512, 370, 960)
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx
  }
  function monta() {
    g = new T.Group(); barras = []; haces = []; estrellas = []
    const metal = new T.MeshStandardMaterial({ color: 0x23252c, roughness: .35, metalness: .8 }), luz = new T.MeshBasicMaterial({ color: ARTISTA[2], toneMapped: false })
    const pon = (geo, mat, x, y, z) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m }
    pon(new T.BoxGeometry(16, 1, 6), metal, 0, .5, 0)
    pon(new T.PlaneGeometry(12, 6), new T.MeshBasicMaterial({ map: cartel(), toneMapped: false }), 0, 6, -2.4)
    for (const x of [-7.5, 7.5]) { pon(new T.CylinderGeometry(.18, .18, 10, 16), metal, x, 5, -2.5); for (const y of [1.8, 3.2]) pon(new T.BoxGeometry(1.6, 1.3, 1), metal, x * .86, y, 1.6) }
    pon(new T.CylinderGeometry(.14, .14, 15, 16), metal, 0, 9.9, -2.5).rotation.z = Math.PI / 2
    // ciudad imposible: torres con ventanas que cuelgan del cielo y giran detrás del escenario; el suelo no cambia
    const v = document.createElement('canvas'); v.width = 64; v.height = 256; const w = v.getContext('2d'); w.fillStyle = '#161a26'; w.fillRect(0, 0, 64, 256)
    for (let y = 6; y < 250; y += 12) for (let x = 5; x < 60; x += 11) { w.fillStyle = Math.random() < .45 ? '#ffd9a0' : '#2b3247'; w.fillRect(x, y, 7, 8) }
    const tv = new T.CanvasTexture(v); tv.colorSpace = T.SRGBColorSpace; const fach = new T.MeshStandardMaterial({ map: tv, emissiveMap: tv, emissive: 0xffffff, emissiveIntensity: .55, roughness: .4, metalness: .5 })
    cielo = new T.Group(); cielo.position.set(0, 30, -14); g.add(cielo)
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, h = 7 + (i * 5) % 9, m = new T.Mesh(new T.CylinderGeometry(1.1, 1.5, h, 8), fach); m.position.set(Math.cos(a) * 15, Math.sin(a) * 15, -(i % 3) * 3); m.rotation.z = a + Math.PI / 2; cielo.add(m) }
    for (let i = 0; i < 18; i++) barras.push(pon(new T.BoxGeometry(.4, 1, .2), luz, -6.4 + i * .755, 1.1, 2.4))
    const hz = new T.MeshBasicMaterial({ color: ARTISTA[2], transparent: true, opacity: .09, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })
    const cono = new T.ConeGeometry(1.4, 12, 24, 1, true); cono.translate(0, -6, 0)
    for (let i = 0; i < 5; i++) haces.push(pon(cono, hz, -6 + i * 3, 9.8, -2.2))
    const d = { x: Math.sin(J.dir), z: Math.cos(J.dir) }
    g.position.set(J.pos.x + d.x * 15, J.pos.y, J.pos.z + d.z * 15); g.rotation.y = J.dir + Math.PI; S.add(g)
    const oro = new T.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffb300, emissiveIntensity: 1.6, roughness: .3, metalness: .6 }), ge = new T.OctahedronGeometry(.28)
    for (let i = 0; i < 16; i++) { const m = new T.Mesh(ge, oro), a = i / 16 * 6.283, r = 3 + (i % 4) * 1.7; m.position.set(J.pos.x + Math.sin(a) * r, J.pos.y + 1, J.pos.z + Math.cos(a) * r); S.add(m); estrellas.push(m) }
  }
  function empezar() {
    if (activo) return 'El concierto ya está sonando.'; if (!puede()) return 'Para el concierto tienes que estar a pie en la ciudad.'
    activo = true; t = 0; juntadas = 0; monta(); musica.azar(String(num)); aviso(`${ARTISTA[0]} en vivo. Junta las estrellas mientras suena.`, 7); return 'Empieza el concierto.'
  }
  function terminar(completo = false) {
    if (!activo) return; activo = false; musica.apaga()
    for (const o of [g, ...estrellas]) if (o) { S.remove(o); o.traverse(m => { m.geometry?.dispose(); m.material?.map?.dispose(); m.material?.dispose() }) }
    g = null; estrellas = []; const premio = juntadas * 50 + (completo ? 200 : 0); if (premio) paga(premio)
    aviso(`Fin del concierto. Juntaste ${juntadas} de 16 estrellas: $${premio} en el juego.`, 7)
  }
  function paso(dt) {
    if (!activo) { if (Date.now() >= proximo) { const tarde = Date.now() - proximo > 60000; proximo = hora(); if (!tarde && puede()) empezar() } return }
    if ((t += dt) > DURA) return terminar(true)
    cielo.rotation.z += dt * .06
    barras.forEach((b, i) => { b.scale.y = .4 + Math.abs(Math.sin(t * 6.5 + i * .7) * Math.sin(t * 2.3 + i)) * 2.2; b.position.y = 1 + b.scale.y / 2 })
    haces.forEach((h, i) => { h.rotation.z = Math.sin(t * 1.3 + i * 1.7) * .6; h.rotation.x = .5 + Math.sin(t * .9 + i) * .3 })
    for (const e of estrellas) if (e.visible) { e.rotation.y += dt * 3; e.position.y = J.pos.y + 1 + Math.sin(t * 3 + e.position.x) * .2; if (Math.hypot(e.position.x - J.pos.x, e.position.z - J.pos.z) < .9) { e.visible = false; juntadas++; aviso(`Estrella ${juntadas} de 16`, 1.5) } }
  }
  return { empezar, terminar: () => terminar(false), paso, proximo: () => proximo, pistas: () => true, get activo() { return activo },
    programa: [[`${ARTISTA[0]} en el escenario`, '90 segundos'], ['16 estrellas', '$50 cada una, $200 si te quedas al final']] }
}
