// jefe32.mjs · Jefe rival original por edición para el motor común (candidato, 23 dic 2026). Sin red ni archivos.
// Un rival de energía con tres fases propias de cada edición (nombre, color y forma). Aparece la primera vez que el
// personaje sube de forma (o con la tecla J) delante de él, se acerca, avisa y lanza esferas. Se le daña con la onda
// de las evoluciones (C o mantener pulsado en la mitad derecha), con un golpe (V) o embistiéndolo corriendo.
// Sin barras ni textos encima del juego: la vida se ve en el núcleo y en los segmentos del halo, que se apagan.
// Seguridad visual: el aviso de ataque es un brillo que sube y baja una vez (menos de 1 por segundo), sin destellos.
const RIVALES = {
  '32': { fases: ['Vigía de Niebla', 'Marea Rota', 'Ojo del Puerto'], col: [0x7f93b8, 0x3f6fff, 0xb07bff], nucleo: [0xcfe0ff, 0x8fd0ff, 0xf0d0ff] },
  '27': { fases: ['Capataz de Ceniza', 'Brasa Vieja', 'Sol Negro'], col: [0x8a6a3a, 0xd9661f, 0x3a2410], nucleo: [0xffd9a0, 0xffa040, 0xffe27a] },
  '509': { fases: ['Espejo Estático', 'Cromo Roto', 'Eco 509'], col: [0x9a9aae, 0xff3f8f, 0x40e0ff], nucleo: [0xffffff, 0xffb0d8, 0xb0f6ff] }
}
export function crearJefe32({ T, S, J, num = '32', evo = null, choca = null, raiz = typeof window !== 'undefined' ? window : null }) {
  const R = RIVALES[String(num)] || RIVALES['32']
  const s = { activo: false, fase: 0, vida: 0, derrotas: 0, impactos: 0, recibidos: 0, disparos: 0, por: { onda: 0, golpe: 0, embestida: 0 }, espera: 0, t: 0, libre: false, ultimo: '' }
  const VIDA = 100, VEL = [2.2, 2.8, 3.4], CADENCIA = [2.6, 2.1, 1.7], DANO = { onda: 14, golpe: 7, embestida: 9 }
  // Cuerpo hecho con piezas simples (diseño propio): torso, cabeza con visor, hombreras, halo segmentado y núcleo.
  const g = new T.Group(); g.name = 'jefe32'; g.visible = false
  const mCuerpo = new T.MeshStandardMaterial({ color: R.col[0], roughness: .35, metalness: .7, emissive: R.col[0], emissiveIntensity: .15 })
  const mNucleo = new T.MeshBasicMaterial({ color: R.nucleo[0], toneMapped: false })
  const mHalo = new T.MeshBasicMaterial({ color: R.nucleo[0], transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })
  const geos = []; const pieza = (geo, mat, x, y, z) => { geos.push(geo); const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m }
  pieza(new T.CapsuleGeometry(.42, .9, 6, 14), mCuerpo, 0, 1.35, 0)
  const cabeza = pieza(new T.IcosahedronGeometry(.3, 1), mCuerpo, 0, 2.3, 0)
  pieza(new T.BoxGeometry(.42, .07, .1), mNucleo, 0, 2.32, .25)
  const hombros = [pieza(new T.ConeGeometry(.22, .55, 5), mCuerpo, -.62, 1.85, 0), pieza(new T.ConeGeometry(.22, .55, 5), mCuerpo, .62, 1.85, 0)]
  hombros[0].rotation.z = .9; hombros[1].rotation.z = -.9
  const brazos = [pieza(new T.CapsuleGeometry(.13, .7, 4, 8), mCuerpo, -.7, 1.2, 0), pieza(new T.CapsuleGeometry(.13, .7, 4, 8), mCuerpo, .7, 1.2, 0)]
  const nucleo = pieza(new T.SphereGeometry(.16, 16, 12), mNucleo, 0, 1.55, .36)
  const halo = [], gSeg = new T.BoxGeometry(.2, .04, .04); geos.push(gSeg)
  for (let i = 0; i < 10; i++) { const m = new T.Mesh(gSeg, mHalo), a = i / 10 * 6.283; m.position.set(Math.cos(a) * .55, 2.85, Math.sin(a) * .55); m.rotation.y = -a; g.add(m); halo.push(m) }
  const pinchos = []; const gP = new T.ConeGeometry(.07, .4, 4); geos.push(gP)
  for (let i = 0; i < 6; i++) { const m = new T.Mesh(gP, mCuerpo), a = i / 6 * 6.283; m.position.set(Math.cos(a) * .4, 1.5 + (i % 2) * .4, Math.sin(a) * .4); m.rotation.set(Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3); m.visible = false; g.add(m); pinchos.push(m) }
  const luz = new T.PointLight(R.nucleo[0], 0, 9, 2); luz.position.y = 1.6; g.add(luz)
  S.add(g)
  // Esferas del jefe
  const balas = [], gB = new T.IcosahedronGeometry(.26, 2); geos.push(gB)
  const v = new T.Vector3(), d = new T.Vector3()
  const ponerFase = f => {
    s.fase = f; s.vida = VIDA; s.ultimo = R.fases[f]
    mCuerpo.color.setHex(R.col[f]); mCuerpo.emissive.setHex(R.col[f]); mNucleo.color.setHex(R.nucleo[f]); mHalo.color.setHex(R.nucleo[f]); luz.color.setHex(R.nucleo[f])
    g.scale.setScalar(1 + .12 * f); pinchos.forEach((p, i) => p.visible = f >= 1 && (f >= 2 || i % 2 === 0))
  }
  const invocar = () => {
    if (s.activo || !s.libre) return false
    d.set(Math.sin(J.dir), 0, Math.cos(J.dir))
    g.position.copy(J.pos).addScaledVector(d, 11); g.position.y = J.pos.y
    if (choca) choca(g.position)
    ponerFase(0); s.activo = true; g.visible = true; s.espera = 1.6; s.entrada = .8; s.t = 0; return true
  }
  const retirar = () => { s.activo = false; g.visible = false; balas.splice(0).forEach(b => { S.remove(b); b.material.dispose() }) }
  const danar = (n, tipo = 'onda') => {
    if (!s.activo) return false
    s.vida -= n; s.recibidos++; s.por[tipo] = (s.por[tipo] || 0) + 1; s.golpeado = .35
    v.copy(g.position).sub(J.pos); v.y = 0; if (v.lengthSq() > 1e-4) g.position.addScaledVector(v.normalize(), tipo === 'golpe' ? .5 : .9)
    if (s.vida <= 0) { if (s.fase < 2) ponerFase(s.fase + 1); else { s.derrotas++; s.ultimo = 'derrotado'; s.caida = 1.2 } }
    return true
  }
  const golpe = () => { if (!s.activo || !s.libre) return false; v.copy(g.position).sub(J.pos); v.y = 0; if (v.length() < 2.2 * g.scale.x) return danar(DANO.golpe * (evo ? 1 + .3 * evo.forma : 1), 'golpe'); return false }
  const tecla = e => { const tg = e.target?.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA' || e.repeat || !s.libre) return; if (e.code === 'KeyJ') s.activo ? retirar() : invocar(); else if (e.code === 'KeyV') golpe() }
  raiz?.addEventListener?.('keydown', tecla)
  let formaAntes = 0, embiste = 0
  return {
    estado: s, rivales: R, invocar, retirar, danar, golpe, grupo: g,
    get vivo() { return s.activo },
    paso(dt, { libre, corre }) {
      s.libre = !!libre
      const f = evo ? evo.forma : 0
      if (f > formaAntes && f >= 1 && !s.activo && !s.derrotas) invocar()
      formaAntes = f
      if (!s.activo) return
      if (!libre) { retirar(); return }
      s.t += dt
      if (s.caida > 0) { s.caida -= dt; g.scale.multiplyScalar(Math.max(.01, 1 - dt * 2.5)); g.position.y += dt * .8; if (s.caida <= 0) { retirar(); g.scale.setScalar(1) } return }
      v.copy(J.pos).sub(g.position); v.y = 0; const dist = v.length(); if (dist > 1e-3) v.divideScalar(dist)
      g.rotation.y = Math.atan2(v.x, v.z)
      if (dist > 45) { retirar(); return }
      // moverse: se acerca hasta ~4 m, se aleja si lo tienen encima
      const quiere = dist > 4.5 ? 1 : dist < 2.6 ? -.6 : 0
      s.entrada = Math.max(0, (s.entrada || 0) - dt)
      if (!s.entrada && quiere) { g.position.addScaledVector(v, quiere * VEL[s.fase] * dt); if (choca) choca(g.position) }
      g.position.y = J.pos.y + .25 + .12 * Math.sin(s.t * 1.8)
      // embestida: correr contra el jefe lo daña (sirve con joystick táctil)
      embiste = Math.max(0, embiste - dt)
      if (corre && dist < 1.4 * g.scale.x && !embiste && Math.hypot(J.vel.x, J.vel.z) > 3.6) { embiste = .8; danar(DANO.embestida * (evo ? 1 + .3 * f : 1), 'embestida') }
      // ondas de la evolución
      const ondas = evo?.ondas || []
      for (const o of ondas) if (!o.userData.jefe && o.position.distanceTo(v.copy(g.position).setY(g.position.y + 1.4)) < 1.1 * g.scale.x) { o.userData.jefe = 1; o.userData.vida = Math.min(o.userData.vida, .1); danar(DANO.onda * (1 + .25 * f), 'onda') }
      // ataque con aviso
      s.espera -= dt
      const aviso = s.espera < .8 && s.espera > 0 ? 1 - s.espera / .8 : 0
      if (s.espera <= 0) {
        s.espera = CADENCIA[s.fase]
        const n = s.fase + 1
        for (let i = 0; i < n; i++) {
          const m = new T.MeshBasicMaterial({ color: R.nucleo[s.fase], transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })
          const b = new T.Mesh(gB, m), a = (i - (n - 1) / 2) * .22
          d.copy(J.pos).sub(g.position); d.y = 0; d.normalize(); d.applyAxisAngle(new T.Vector3(0, 1, 0), a)
          b.position.copy(g.position); b.position.y += 1.55 * g.scale.x; b.userData = { d: d.clone(), vida: 2.4 }; S.add(b); balas.push(b); s.disparos++
        }
      }
      for (let i = balas.length - 1; i >= 0; i--) {
        const b = balas[i], u = b.userData; u.vida -= dt; b.position.addScaledVector(u.d, (8 + 1.5 * s.fase) * dt); b.position.y += (J.pos.y + 1.1 - b.position.y) * Math.min(1, dt * 2)
        const pega = b.position.distanceTo(v.copy(J.pos).setY(J.pos.y + 1.1)) < .7
        if (pega) { s.impactos++; J.vel.addScaledVector(u.d, 6); if (evo?.estado) evo.estado.pulso = Math.max(0, evo.estado.pulso - 15) }
        if (pega || u.vida <= 0) { S.remove(b); b.material.dispose(); balas.splice(i, 1) }
      }
      // vida en el cuerpo: segmentos del halo y brillo del núcleo
      const k = Math.max(0, s.vida / VIDA), golpeado = s.golpeado > 0 ? (s.golpeado -= dt, 1) : 0
      halo.forEach((h, i) => h.visible = i < Math.ceil(k * 10)); halo.forEach((h, i) => { const a = i / 10 * 6.283 + s.t * (.6 + .4 * s.fase); h.position.set(Math.cos(a) * .55, 2.85, Math.sin(a) * .55); h.rotation.y = -a })
      mNucleo.color.setHex(R.nucleo[s.fase]).multiplyScalar(.5 + .5 * k + aviso * 1.2)
      mCuerpo.emissiveIntensity = .15 + aviso * .5 + golpeado * .25
      luz.intensity = 2 + 4 * aviso + 2 * golpeado
      brazos[0].rotation.x = brazos[1].rotation.x = -aviso * 1.4; cabeza.rotation.y = Math.sin(s.t * .7) * .4
    },
    dispose() { raiz?.removeEventListener?.('keydown', tecla); retirar(); S.remove(g); geos.forEach(x => x.dispose()); mCuerpo.dispose(); mNucleo.dispose(); mHalo.dispose() }
  }
}
