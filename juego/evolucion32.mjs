// evolucion32.mjs · Evoluciones del personaje para el motor común (candidato, 23 dic 2026). Sin red ni archivos.
// Sistema original: el personaje junta "pulso" corriendo, saltando y haciendo parkour, y con el pulso lleno puede
// subir de forma (tres formas por edición, con nombre, color y aura propios). Cada forma da más velocidad y salto y
// gasta pulso (moverse lo recarga en parte); con el pulso sobre 90 se puede subir otra vez; al vaciarse vuelve a la base. Onda: lanza una esfera de energía hacia delante.
// Sin barras ni textos encima del juego: el pulso se ve en el aura y en un anillo a los pies del personaje.
// Teclado: H sube de forma (en la última vuelve a la base), C lanza la onda. Táctil: tres toques rápidos en la mitad
// derecha suben de forma; mantener pulsado medio segundo en la mitad derecha lanza la onda. El gesto de dos dedos queda libre para el teléfono.
// Seguridad visual: el aura late a menos de 1 vez por segundo y no hay destellos de pantalla completa.
const PALETAS = {
  '32': { nombre: ['Base', 'Marea Nocturna', 'Eclipse Plata', 'Núcleo 32'], col: [0x9fb6d8, 0x4aa8ff, 0xd9e6ff, 0x8f7bff] },
  '27': { nombre: ['Base', 'Madrugá', 'Oro de Barrio', 'Sol 27'], col: [0xffe08a, 0xffd23e, 0xffb000, 0xfff2b0] },
  '509': { nombre: ['Base', 'Neón 509', 'Rosa Fuego', 'Estrella FN'], col: [0xffb3c8, 0xff5b86, 0xff2f6d, 0xffc0f0] }
}
export function crearEvolucion32({ T, S, J, num = '32', raiz = typeof window !== 'undefined' ? window : null }) {
  const P = PALETAS[String(num)] || PALETAS['32']
  const s = { forma: 0, pulso: 0, t: 0, ondas: 0, cambios: 0, aviso: '' }
  const FAC = [1, 1.18, 1.34, 1.5], SALTO = [1, 1.15, 1.3, 1.45], GASTO = [0, 3.5, 6, 9] // pulso por segundo
  // Aura: dos anillos y chispas que suben, aditivos, ligados al personaje.
  const g = new T.Group(); g.name = 'evolucion32'; g.visible = false; J.obj.add(g)
  const mA = new T.MeshBasicMaterial({ color: P.col[1], transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })
  const anillo = new T.Mesh(new T.TorusGeometry(.55, .025, 8, 48), mA); anillo.rotation.x = Math.PI / 2; anillo.position.y = .05
  const anillo2 = new T.Mesh(new T.TorusGeometry(.42, .018, 8, 48), mA); anillo2.rotation.x = Math.PI / 2; anillo2.position.y = 1.05
  const N = 90, pos = new Float32Array(N * 3), sem = new Float32Array(N)
  for (let i = 0; i < N; i++) { sem[i] = Math.random(); const a = Math.random() * 6.283, r = .25 + Math.random() * .35; pos.set([Math.cos(a) * r, Math.random() * 2, Math.sin(a) * r], i * 3) }
  const gP = new T.BufferGeometry(); gP.setAttribute('position', new T.BufferAttribute(pos, 3))
  let mapa = null
  if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); mapa = new T.CanvasTexture(c) }
  const mP = new T.PointsMaterial({ map: mapa, color: P.col[1], size: .11, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })
  const chispas = new T.Points(gP, mP); chispas.frustumCulled = false
  const luz = new T.PointLight(P.col[1], 0, 6, 2); luz.position.y = 1.1
  g.add(anillo, anillo2, chispas, luz)
  // Onda de energía
  const ondas = [], gO = new T.IcosahedronGeometry(.22, 2)
  const lanzar = () => {
    if (s.forma < 1 || s.pulso < 8) return false
    s.pulso -= 8; s.ondas++
    const m = new T.MeshBasicMaterial({ color: P.col[s.forma], transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })
    const o = new T.Mesh(gO, m), d = new T.Vector3(Math.sin(J.dir), 0, Math.cos(J.dir))
    o.position.copy(J.pos).addScaledVector(d, .8); o.position.y += 1.2; o.userData = { d, v: 18, vida: 1.4 }; S.add(o); ondas.push(o); return true
  }
  const color = new T.Color()
  const subir = () => {
    if (s.forma >= 3) { s.forma = 0; s.cambios++; s.aviso = P.nombre[0]; return true }
    if (s.pulso < 90) return false
    s.forma++; s.pulso = s.forma < 3 ? 70 : 100; s.cambios++; s.aviso = P.nombre[s.forma]; return true
  }
  // Teclado y toques (sin botones): H, C y tres toques rápidos en la mitad derecha.
  let toques = []
  const tecla = e => { const tg = e.target?.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || e.repeat || !s.libre) return; if (e.code === 'KeyH') subir(); else if (e.code === 'KeyC') lanzar() }
  let apoyo = null
  const toque = e => { if (e.pointerType !== 'touch' || !s.libre || e.clientX < innerWidth / 2) return; const t = performance.now(); apoyo = { id: e.pointerId, t, x: e.clientX, y: e.clientY }; toques = toques.filter(x => t - x < 650); toques.push(t); if (toques.length >= 3) { toques = []; apoyo = null; subir() } }
  const suelta = e => { if (!apoyo || e.pointerId !== apoyo.id) return; const a = apoyo; apoyo = null; if (performance.now() - a.t >= 450 && Math.hypot(e.clientX - a.x, e.clientY - a.y) < 24) { toques = []; lanzar() } }
  raiz?.addEventListener?.('keydown', tecla); raiz?.addEventListener?.('pointerdown', toque, true); raiz?.addEventListener?.('pointerup', suelta, true)
  return {
    estado: s, paletas: P, ondas,
    get forma() { return s.forma }, get nombre() { return P.nombre[s.forma] },
    get factor() { return FAC[s.forma] }, get salto() { return SALTO[s.forma] },
    subir, lanzar,
    // libre: el personaje está a pie y jugando. corre/salta/parkour: lo que suma pulso.
    paso(dt, { libre, corre, salta, parkour }) {
      s.libre = !!libre; s.t += dt
      if (libre) {
        s.pulso = Math.min(100, s.pulso + dt * ((corre ? 6 : 0) + (salta ? 8 : 0) + (parkour ? 22 : 0)) - GASTO[s.forma] * dt)
        if (s.forma && s.pulso <= 0) { s.pulso = 0; s.forma = 0; s.cambios++; s.aviso = P.nombre[0] }
        s.pulso = Math.max(0, s.pulso)
      }
      const k = s.forma ? 1 : s.pulso >= 90 ? .35 : 0
      g.visible = k > 0
      if (g.visible) {
        const lat = .75 + .25 * Math.sin(s.t * 2.6) // 0,4 Hz
        color.setHex(P.col[s.forma || 1]); mA.color.copy(color); mP.color.copy(color); luz.color.copy(color)
        mA.opacity = k * .85 * lat; mP.opacity = k * .9; luz.intensity = k * (1.5 + s.forma) * lat
        anillo.scale.setScalar(1 + .08 * s.forma + .06 * Math.sin(s.t * 1.7)); anillo2.rotation.z = s.t * (1 + s.forma)
        const a = gP.attributes.position, vel = .6 + .5 * s.forma
        for (let i = 0; i < N; i++) { let y = a.array[i * 3 + 1] + dt * vel * (.6 + sem[i]); if (y > 2.1) y = 0; a.array[i * 3 + 1] = y }
        a.needsUpdate = true
      }
      for (let i = ondas.length - 1; i >= 0; i--) { const o = ondas[i], u = o.userData; u.vida -= dt; o.position.addScaledVector(u.d, u.v * dt); o.material.opacity = Math.max(0, u.vida / 1.4); if (u.vida <= 0) { S.remove(o); o.material.dispose(); ondas.splice(i, 1) } }
    },
    dispose() { raiz?.removeEventListener?.('keydown', tecla); raiz?.removeEventListener?.('pointerdown', toque, true); raiz?.removeEventListener?.('pointerup', suelta, true); J.obj.remove(g); [anillo.geometry, anillo2.geometry, gP, gO].forEach(x => x.dispose()); mA.dispose(); mP.dispose(); mapa?.dispose() }
  }
}
