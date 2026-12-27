// Jugar con amigos: los telefonos se conectan entre si (sin servidor propio ni costo). Solo entra quien tiene el codigo.
import { porInternet, taller, RELES, nuevoCodigo, limpiaCodigo, muestraCodigo, marcoPlano } from './red32.mjs'
export function crearOnline32(T, J, S, { num, geo, aviso }) {
  let sala = null, codigo = '', t = 0, hecho = null
  const otros = new Map()
  const fuera = id => { const o = otros.get(id); if (o) { S.remove(o.o); otros.delete(id) } }
  const salir = () => { sala?.cerrar(); sala = null; codigo = ''; for (const id of [...otros.keys()]) fuera(id) }
  const entrar = async c => {
    c = c ? limpiaCodigo(c) : nuevoCodigo(); if (!c) return null; salir()
    const tr = await porInternet({ app: 'sosayon32-v1', lib: new URL('./lib/red32-p2p.min.js', import.meta.url).href, reles: RELES, ice: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] })
    hecho ||= taller(T); codigo = c
    sala = tr.abrir({ sala: 'amigos-' + c, clave: c, max: 8 }, {
      entra: id => { const o = hecho.persona({ ropa: [0xc2410c, 0x1d4ed8, 0x15803d, 0x7e22ce][otros.size % 4], gorro: 0x111111 }); o.visible = false; S.add(o); otros.set(id, { o, m: null, x: 0, z: 0 }); aviso('Entró un amigo.', 3) },
      sale: fuera, lleno: () => aviso('La sala está llena.', 3), sinRed: () => aviso('No pude conectar. Revisa tu internet.', 4), sinPar: () => aviso('No pude conectar con un amigo.', 4), oye() { }, mensaje() { },
      dato: (id, buf) => { const a = otros.get(id); if (!a || buf.byteLength !== 40) return; const d = new Float64Array(buf); if ([...d].every(Number.isFinite)) a.m = d }
    })
    return muestraCodigo(c)
  }
  return {
    entrar, salir, get codigo() { return codigo && muestraCodigo(codigo) }, get cuantos() { return otros.size },
    paso(dt) {
      if (!sala) return
      const g = geo(J.pos)
      if ((t -= dt) <= 0) { t = .1; const d = new Float64Array([g ? 1 : 0, g ? g[0] : J.pos.x, g ? g[1] : J.pos.z, J.dir, J.alt || 0]); for (const id of otros.keys()) sala.rapido(id, new Uint8Array(d.buffer)) }
      for (const a of otros.values()) {
        const m = a.m; if (!m || !!m[0] !== !!g) { a.o.visible = false; continue }
        let x = m[1], z = m[2]
        if (g) { const [dx, dz] = marcoPlano(g[0], g[1]).aLocal(m[1], m[2]); x = J.pos.x + dx; z = J.pos.z + dz }
        const lejos = Math.hypot(x - J.pos.x, z - J.pos.z) > 250, salto = !a.o.visible || Math.hypot(x - a.o.position.x, z - a.o.position.z) > 8, k = salto ? 1 : 1 - Math.exp(-10 * dt)
        const px = a.o.position.x, pz = a.o.position.z
        a.o.visible = !lejos; a.o.position.set(px + (x - px) * k, J.pos.y + m[4], pz + (z - pz) * k); a.o.rotation.y = m[3]
        const vel = salto ? 0 : Math.hypot(a.o.position.x - px, a.o.position.z - pz) / Math.max(dt, .001); a.fase = (a.fase || 0) + vel * dt * 3.4
        a.o.paso?.(dt, { vel, estado: m[4] > .2 ? 'saltar' : vel > 3 ? 'correr' : vel > .2 ? 'caminar' : 'quieto', fase: a.fase, aire: m[4], baile: 0, giro: 0, vy: 0, t: performance.now() / 1000, pulso: 0, saluda: 0 })
      }
    }
  }
}
