// Sucesos sorpresa en el mapa. El primero: salto en paracaidas (tambien se lanza desde la app).
export function crearSucesos32(T, J, S, { puede, aviso, paga }) {
  const tela = new T.MeshStandardMaterial({ color: 0xff6a1f, side: T.DoubleSide, roughness: .7 }), tela2 = tela.clone(); tela2.color.set(0xf4f1e8)
  const vela = new T.Group()
  for (let i = 0; i < 8; i++) { const m = new T.Mesh(new T.SphereGeometry(1.7, 4, 8, i * Math.PI / 4, Math.PI / 4, 0, 1.05), i % 2 ? tela2 : tela); vela.add(m) }
  vela.scale.y = .62; vela.position.y = 2.6
  const pts = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; pts.push(new T.Vector3(Math.cos(a) * 1.47, 3.13, Math.sin(a) * 1.47), new T.Vector3(0, 1.35, 0)) }
  const cuerdas = new T.LineSegments(new T.BufferGeometry().setFromPoints(pts), new T.LineBasicMaterial({ color: 0x222222 }))
  const g = new T.Group(); g.add(vela, cuerdas); g.visible = false; S.add(g)
  const blanco = new T.Group()
  for (const [r, c] of [[3, 0xffffff], [2, 0xe0262f], [1, 0xffffff]]) { const m = new T.Mesh(new T.CircleGeometry(r, 40), new T.MeshBasicMaterial({ color: c, polygonOffset: true, polygonOffsetFactor: -r })); m.rotation.x = -Math.PI / 2; m.position.y = .05 + (3 - r) * .01; blanco.add(m) }
  blanco.visible = false; S.add(blanco)
  let vuelo = false, pide = false, espera = 90 + Math.random() * 90, t = 0
  const salta = () => {
    vuelo = true; J.alt = 45; J.vy = 0; t = 0; const a = Math.random() * 6.283; blanco.position.set(J.pos.x + Math.sin(a) * 12, J.pos.y, J.pos.z + Math.cos(a) * 12)
    blanco.visible = g.visible = true; aviso('¡Salto en paracaídas! Muévete y cae en el blanco.', 4)
  }
  return {
    get vuelo() { return vuelo }, pide() { pide = true },
    paso(dt) {
      if (!vuelo) { if (!puede()) return; if (pide || (espera -= dt) <= 0) { pide = false; espera = 180 + Math.random() * 180; salta() } return }
      t += dt
      // frena la caida: baja a ritmo de paracaidas, el juego sigue moviendo al personaje
      if (J.alt > .15) J.vy = -3.2
      g.position.set(J.pos.x, J.obj.position.y, J.pos.z); g.rotation.z = Math.sin(t * 1.7) * .08; g.rotation.x = Math.cos(t * 1.3) * .05
      blanco.position.y = J.pos.y
      if (J.alt <= .15) {
        vuelo = false; g.visible = blanco.visible = false
        const d = Math.hypot(J.pos.x - blanco.position.x, J.pos.z - blanco.position.z), premio = d < 1 ? 500 : d < 2 ? 250 : d < 3 ? 100 : 0
        if (premio) paga(premio); aviso(premio ? `Aterrizaje a ${d.toFixed(1)} m: +$${premio}` : `Caíste a ${d.toFixed(0)} m del blanco. Vuelve a intentarlo.`, 4)
      }
    }
  }
}
