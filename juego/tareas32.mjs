// El pug con internet: hace la tarea a la vista, con un navegador flotante que muestra que esta buscando y que encontro.
export function crearTareas(T, S, mascota, nombre) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 400
  const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace
  const panel = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false, color: 0xbfbfbf, toneMapped: false })); panel.scale.set(.82, .51, 1); panel.visible = false; S.add(panel)
  // computador chico frente a la mascota mientras trabaja
  const compu = new T.Group(), gris = new T.MeshStandardMaterial({ color: 0x8b929c, metalness: .6, roughness: .35 })
  const base = new T.Mesh(new T.BoxGeometry(.3, .016, .2), gris), tapa = new T.Mesh(new T.BoxGeometry(.3, .19, .012), gris), luz = new T.Mesh(new T.PlaneGeometry(.27, .165), new T.MeshBasicMaterial({ map: t, color: 0x9a9a9a }))
  tapa.position.set(0, .095, .11); tapa.rotation.x = .25; luz.position.set(0, .095, .102); luz.rotation.set(-.25, Math.PI, 0); compu.add(base, tapa, luz); compu.visible = false; S.add(compu)
  let estado = null, resto = 0, reloj = 0, pinta = 0, turno = 0
  const lineas = (s, ancho, max) => { const o = []; let l = ''; for (const p of String(s).split(/\s+/)) { if (x.measureText(l + p).width > ancho && l) { o.push(l); l = ''; if (o.length === max) { o[max - 1] += '…'; return o } } l += p + ' ' } o.push(l); return o.slice(0, max) }
  const dibuja = () => {
    const e = estado; if (!e) return
    x.fillStyle = '#10151f'; x.fillRect(0, 0, 640, 400); x.fillStyle = '#1b2331'; x.fillRect(0, 0, 640, 62)
    for (const [i, k] of ['#ff5f57', '#febc2e', '#28c840'].entries()) { x.fillStyle = k; x.beginPath(); x.arc(24 + i * 24, 31, 8, 0, 7); x.fill() }
    x.fillStyle = '#0b0f17'; x.fillRect(100, 13, 524, 36); x.fillStyle = '#9fb0c8'; x.font = '20px system-ui'; x.fillText(lineas(e.url, 490, 1)[0], 114, 38)
    x.fillStyle = '#e8eefc'; x.font = '800 30px system-ui'; x.fillText(lineas(e.titulo, 590, 1)[0], 24, 108)
    if (e.cargando) { x.fillStyle = '#1d6fe8'; x.fillRect(0, 62, 640 * ((reloj * .6) % 1), 6); x.fillStyle = '#3a4558'; for (let i = 0; i < 5; i++) x.fillRect(24, 140 + i * 42, 380 + Math.sin(reloj * 4 + i) * 170, 18) }
    else { x.font = '24px system-ui'; x.fillStyle = '#c4cede'; lineas(e.texto, 590, 7).forEach((l, i) => x.fillText(l, 24, 148 + i * 34)) }
    x.fillStyle = '#0f9d8a'; x.font = '700 18px system-ui'; x.fillText(`${nombre} ${e.cargando ? 'está buscando…' : 'terminó'}`, 24, 388)
    t.needsUpdate = true
  }
  const limpia = s => String(s).replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, '&')
  // memoria en este equipo: lo que le pides guia lo que hace por su cuenta
  let mem = { pedidos: [], vistos: [], solo: true }; try { Object.assign(mem, JSON.parse(localStorage.getItem('mascota_mem32') || '{}')) } catch { }
  const guarda = () => { try { localStorage.setItem('mascota_mem32', JSON.stringify(mem)) } catch { } }
  let ocio = 45
  const sola = () => {
    if (!mem.pedidos.length) return
    const tema = mem.pedidos[Math.floor(Math.random() * Math.min(5, mem.pedidos.length))]
    busca(tema, true)
  }
  async function busca(q, propia) {
    q = String(q).trim().slice(0, 120); if (!q) return null
    if (!propia) { mem.pedidos = [q, ...mem.pedidos.filter(p => p !== q)].slice(0, 20); guarda(); ocio = 90 }
    const yo = ++turno
    estado = { url: 'es.wikipedia.org › ' + q, titulo: 'Buscando: ' + q, cargando: true }; resto = 30; mascota.ocupado = true; dibuja()
    let r = null
    try {
      const u = 'https://es.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=5&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exlimit=5&gsrsearch=' + encodeURIComponent(q)
      const j = await (await fetch(u, { signal: AbortSignal.timeout(9000) })).json()
      const l = Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index).map(p => ({ titulo: p.title, texto: limpia(p.extract || ''), url: p.fullurl }))
      r = { q, lista: l }
    } catch { r = { q, lista: [], error: true } }
    await new Promise(ok => setTimeout(ok, 1400)) // para que se alcance a ver el trabajo
    if (yo !== turno) return r
    // por su cuenta elige algo que todavia no haya mostrado
    if (propia) { const n = r.lista.find(p => !mem.vistos.includes(p.titulo)); if (n) r.lista = [n, ...r.lista.filter(p => p !== n)]; else if (r.lista.length) { mem.pedidos = mem.pedidos.filter(p => p !== q); if (r.lista[1]) mem.pedidos.push(r.lista[1].titulo) } }
    const p = r.lista[0]
    if (p) { mem.vistos = [p.titulo, ...mem.vistos.filter(v => v !== p.titulo)].slice(0, 80); guarda() }
    estado = p ? { url: p.url.replace('https://', ''), titulo: p.titulo, texto: p.texto } : { url: 'es.wikipedia.org', titulo: r.error ? 'Sin internet' : 'No encontré nada', texto: r.error ? 'No pude conectarme. Inténtalo otra vez.' : 'Prueba con otras palabras.' }
    resto = 16; mascota.ocupado = false; api.ultimo = r; dibuja(); return r
  }
  const api = { busca, ultimo: null, get solo() { return mem.solo }, set solo(v) { mem.solo = !!v; guarda() }, paso(dt, visible) {
    reloj += dt
    if (visible && mem.solo && !estado && !mascota.ocupado && !document.hidden && (ocio -= dt) <= 0) { ocio = 120; sola() }
    if (estado && (resto -= dt) <= 0) { estado = null; mascota.ocupado = false }
    const v = !!estado && visible && mascota.g.visible
    panel.visible = v; compu.visible = v && !!estado.cargando
    if (!v) return
    const m = mascota.g.position, a = mascota.g.rotation.y
    panel.position.set(m.x, m.y + .85, m.z)
    compu.position.set(m.x + Math.sin(a) * .3, m.y, m.z + Math.cos(a) * .3); compu.rotation.y = a
    if (estado.cargando && (pinta += dt) > .1) { pinta = 0; dibuja() }
  } }
  return api
}
