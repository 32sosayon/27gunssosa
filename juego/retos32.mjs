// Retos: siempre hay algo que hacer. Un aro de luz aparece cerca; llega antes de que se acabe el tiempo y encadena. Paga mas en cada racha y cambia de tipo.
export function crearRetos(T, J, S, { libre, aviso, paga }) {
  const TIPOS = [
    { n: 'Carrera', c: 0xffd23e, lejos: 26, seg: 11, premio: 60 },
    { n: 'Sprint relámpago', c: 0x39e6ff, lejos: 14, seg: 4.5, premio: 90 },
    { n: 'La presa que huye', c: 0xff4d8d, lejos: 16, seg: 14, premio: 150, huye: 1 },
    { n: 'Salto al cofre', c: 0x7dff6a, lejos: 34, seg: 15, premio: 220 }]
  const g = new T.Group(), mat = new T.MeshBasicMaterial({ transparent: true, opacity: .9 }), aro = new T.Mesh(new T.TorusGeometry(.9, .09, 10, 40), mat)
  const haz = new T.Mesh(new T.CylinderGeometry(.55, .55, 30, 20, 1, true), new T.MeshBasicMaterial({ transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending }))
  const estrella = new T.Mesh(new T.OctahedronGeometry(.3), mat); aro.position.y = 1.1; haz.position.y = 15; estrella.position.y = 1.1; g.add(aro, haz, estrella); g.visible = false; S.add(g)
  let r = null, t = 0, espera = 6, racha = 0, mejor = 0; try { mejor = +localStorage.getItem('racha32') || 0 } catch { }
  const p = new T.Vector3()
  const lugar = lejos => { for (let i = 0; i < 40; i++) { const a = Math.random() * 6.283, d = lejos * (.6 + Math.random() * .5); p.set(J.pos.x + Math.sin(a) * d, J.pos.y, J.pos.z + Math.cos(a) * d); if (libre(p)) return true } return false }
  const nuevo = () => { const k = TIPOS[racha && racha % 4 === 3 ? 3 : Math.floor(Math.random() * 3)]; if (!lugar(k.lejos)) { espera = 3; return } r = k; t = k.seg; g.position.copy(p); mat.color.set(k.c); haz.material.color.set(k.c); aviso(`${k.n}: ¡llega a la luz! ${k.seg} s${racha ? ' · racha ' + racha : ''}`, 3) }
  return { paso(dt, activo) {
    g.visible = activo && !!r; if (!activo) return
    if (!r) { if ((espera -= dt) <= 0) nuevo(); return }
    t -= dt; aro.rotation.y += dt * 2.4; estrella.rotation.y -= dt * 3; estrella.position.y = 1.1 + Math.sin(t * 5) * .15
    const dx = g.position.x - J.pos.x, dz = g.position.z - J.pos.z, d = Math.hypot(dx, dz)
    if (r.huye && d < 9 && d > .1) { p.set(g.position.x + dx / d * 2.6 * dt, J.pos.y, g.position.z + dz / d * 2.6 * dt); if (libre(p)) g.position.copy(p) }
    g.position.y = J.pos.y
    if (d < 1.6) { racha++; const plata = r.premio * Math.min(5, racha); paga(plata); if (racha > mejor) { mejor = racha; try { localStorage.setItem('racha32', mejor) } catch { } } aviso(`¡Lo lograste! +$${plata} · racha ${racha} (récord ${mejor})`, 3); r = null; espera = 3 }
    else if (t <= 0 || d > 120) { aviso(racha ? `Se acabó el tiempo. Tu racha fue ${racha}.` : 'Se acabó el tiempo. Viene otro.', 3); racha = 0; r = null; espera = 9 }
  } }
}
