// parkour32.mjs · Parkour para el motor común (candidato, 23 dic 2026). Sin red ni archivos.
// Salto de vallas: al correr contra un obstáculo bajo (banco, valla, muro bajo) el personaje lo pasa por encima en un arco.
// Trepar: saltando contra un muro de 1,3 a 2,2 m, se sube y se pasa al otro lado. Rodar: al caer fuerte (más de ~2 m)
// el personaje rueda y conserva el impulso en vez de frenar en seco.
// Solo usa obstáculos con altura conocida (CFG.parkour = [[x1, z1, x2, z2, alto], ...]); nunca salta muros de edificios,
// porque esos no traen altura. Los obstáculos también bloquean al caminar y se dibujan como bloques de hormigón.
export function crearParkour32({ T, S, lista = [], radio = .32 }) {
  const obs = lista.filter(o => Array.isArray(o) && o.length >= 5 && o.every(Number.isFinite) && o[4] > .2 && o[4] <= 2.2)
    .map(([a, b, c, d, h]) => [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d), h])
  const cajas = obs.map(([a, b, c, d]) => [a, b, c, d, true])
  const m = T && new T.MeshStandardMaterial({ color: 0x8d8a84, roughness: .92 })
  const dibujar = ([a, b, c, d, h]) => { if (!T || !S) return; const q = new T.Mesh(new T.BoxGeometry(c - a, h, d - b), m); q.position.set((a + c) / 2, h / 2, (b + d) / 2); q.castShadow = q.receiveShadow = true; q.userData.parkour32 = true; S.add(q) }
  obs.forEach(dibujar)
  let v = null, saltos = 0, trepadas = 0, rodadas = 0, rueda = 0, pAlt = 0, pVy = 0, rdx = 0, rdz = 0
  // Distancias de entrada y salida de un rayo (px,pz)+t*(dx,dz) en la caja inflada por el radio del personaje.
  const cruce = (px, pz, dx, dz, [a, b, c, d]) => {
    let t0 = -Infinity, t1 = Infinity
    for (const [p, dd, lo, hi] of [[px, dx, a - radio, c + radio], [pz, dz, b - radio, d + radio]]) {
      if (Math.abs(dd) < 1e-6) { if (p < lo || p > hi) return null; continue }
      let u0 = (lo - p) / dd, u1 = (hi - p) / dd; if (u0 > u1) [u0, u1] = [u1, u0]; t0 = Math.max(t0, u0); t1 = Math.min(t1, u1)
    }
    return t0 <= t1 ? [t0, t1] : null
  }
  return {
    cajas, obstaculos: obs,
    get activo() { return !!v }, get saltos() { return saltos }, get trepadas() { return trepadas }, get rodadas() { return rodadas }, get rueda() { return rueda },
    // Agrega un obstáculo saltable con su altura (por ejemplo un banco de cosas.js). Devuelve false si no sirve.
    agregar(o) { if (!Array.isArray(o) || o.length < 5 || !o.every(Number.isFinite) || !(o[4] > .2 && o[4] <= 2.2)) return false
      const [a, b, c, d, h] = o, n = [Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d), h]; obs.push(n); cajas.push([n[0], n[1], n[2], n[3], true]); dibujar(n); return true },
    // corre: va corriendo; libre: está en el suelo y puede moverse (no auto, no silla, no mapa real ni otro mundo).
    // Devuelve true mientras salta: ese cuadro el juego no debe empujar al personaje contra la caja.
    paso(dt, J, { corre, libre }) {
      if (v) {
        v.t += dt; const k = Math.min(1, v.t / v.dur)
        J.pos.x = v.x0 + (v.x1 - v.x0) * k; J.pos.z = v.z0 + (v.z1 - v.z0) * k
        J.alt = Math.max(.01, (v.h + .18) * Math.sin(Math.PI * k)); J.vy = 0
        if (k >= 1) { v = null; J.alt = .01; J.vy = -1.5 }
        pAlt = J.alt; pVy = J.vy; return true
      }
      const aterriza = pAlt > 0 && !J.alt && pVy < -6.2
      pAlt = J.alt || 0; pVy = J.vy || 0
      if (rueda > 0) { rueda = Math.max(0, rueda - dt / .5); J.vel.x = rdx * 3.4 * (.4 + .6 * rueda); J.vel.z = rdz * 3.4 * (.4 + .6 * rueda) }
      if (!libre) return false
      const sp = Math.hypot(J.vel.x, J.vel.z)
      if (aterriza && sp > .6) { rdx = J.vel.x / sp; rdz = J.vel.z / sp; rueda = 1; rodadas++ }
      if (sp < .6) return false
      const dx = J.vel.x / sp, dz = J.vel.z / sp
      const sube = J.alt > 0 && J.vy > 0, salta = !J.alt && corre && sp >= 3.6
      if (!sube && !salta) return false
      for (const o of obs) {
        const alto = o[4] > 1.3; if (alto !== sube) continue
        const c = cruce(J.pos.x, J.pos.z, dx, dz, o); if (!c) continue
        const [tin, tout] = c; if (tin < -.05 || tin > (alto ? .55 : .7) || tout - tin > 2.6) continue
        const sal = tout + .35, vel = Math.max(sp, alto ? 2.2 : 3.6)
        v = { t: 0, dur: alto ? Math.max(.7, Math.min(1.05, sal / vel + .35)) : Math.max(.42, Math.min(.75, sal / vel)), x0: J.pos.x, z0: J.pos.z, x1: J.pos.x + dx * sal, z1: J.pos.z + dz * sal, h: o[4] }
        if (alto) trepadas++; else saltos++
        return true
      }
      return false
    }
  }
}
