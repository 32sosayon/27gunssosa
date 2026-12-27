// Director: lanza retos solo y aprende cuáles te gustan (los que completas salen más; los que ignoras, menos).
export function crearDirector32(T, J, S, { aviso, paga, sucesos }) {
  const oro = new T.MeshStandardMaterial({ color: 0xffc933, metalness: .8, roughness: .3, emissive: 0x6a4a00 })
  const luz = new T.MeshBasicMaterial({ color: 0x35e0ff, transparent: true, opacity: .75 })
  const moneda = new T.CylinderGeometry(.22, .22, .05, 20), aro = new T.TorusGeometry(1.1, .08, 8, 32)
  let peso = { monedas: 3, carrera: 3, aros: 3, salto: 1 }
  try { const g = JSON.parse(localStorage.getItem('director32')); for (const k in peso) if (g?.[k] > 0) peso[k] = Math.min(8, g[k]) } catch {}
  let reto = null, espera = 45, ultimo = '', cosas = []
  const limpia = () => { for (const m of cosas) S.remove(m); cosas = [] }
  const pon = (geo, mat, d, a, y) => { const m = new T.Mesh(geo, mat); m.position.set(J.pos.x + Math.sin(a) * d, J.pos.y + y, J.pos.z + Math.cos(a) * d); S.add(m); cosas.push(m); return m }
  const fin = gano => {
    peso[reto.k] = Math.max(.5, Math.min(8, peso[reto.k] + (gano ? 1 : -.7))); try { localStorage.setItem('director32', JSON.stringify(peso)) } catch {}
    if (gano) { paga(reto.premio); aviso('¡Reto cumplido!', 3) } else aviso('Se acabó el tiempo del reto.', 3)
    limpia(); reto = null; espera = 60 + Math.random() * 60
  }
  const elige = () => {
    const l = Object.entries(peso).filter(([k]) => k !== ultimo); let r = Math.random() * l.reduce((s, [, p]) => s + p, 0)
    for (const [k, p] of l) if ((r -= p) <= 0) return k
    return l[0][0]
  }
  const nuevo = () => {
    const k = ultimo = elige(), a = Math.random() * 6.283
    if (k === 'salto') { espera = 90; sucesos.pide(); return }
    reto = { k, t: 40, premio: 1500, de: { x: J.pos.x, z: J.pos.z } }
    if (k === 'monedas') { for (let i = 0; i < 6; i++) pon(moneda, oro, 3 + i * 2, a + Math.sin(i) * .5, .8).rotation.x = Math.PI / 2; aviso('Reto: junta las 6 monedas. 40 segundos.', 5) }
    if (k === 'carrera') { reto.t = 20; reto.premio = 2000; aviso('Reto: aléjate 70 metros de aquí en 20 segundos. ¡Corre!', 5) }
    if (k === 'aros') { reto.premio = 2500; for (let i = 0; i < 4; i++) pon(aro, luz, 6 + i * 6, a + i * .25, 1.2).rotation.y = a; cosas.forEach((m, i) => m.visible = !i); aviso('Reto: pasa los 4 aros en orden.', 5) }
  }
  return {
    get reto() { return reto?.k || '' },
    paso(dt) {
      if (!reto) { if ((espera -= dt) <= 0) nuevo(); return }
      reto.t -= dt
      const cerca = (m, r) => Math.hypot(m.position.x - J.pos.x, m.position.z - J.pos.z) < r
      if (reto.k === 'monedas') { for (const m of cosas) { m.rotation.z += dt * 3; if (m.visible && cerca(m, .9)) m.visible = false } if (cosas.every(m => !m.visible)) return fin(true) }
      if (reto.k === 'carrera' && Math.hypot(J.pos.x - reto.de.x, J.pos.z - reto.de.z) >= 70) return fin(true)
      if (reto.k === 'aros') { const i = cosas.findIndex(m => m.visible); if (cerca(cosas[i], 1.3)) { cosas[i].visible = false; if (!cosas[i + 1]) return fin(true); cosas[i + 1].visible = true } }
      if (reto.t <= 0) fin(false)
    }
  }
}
