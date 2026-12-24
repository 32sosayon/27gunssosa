// Surtidores con forma real en vez de las cajas horneadas del mundo: cuerpo redondeado, pantalla, pistolas y mangueras curvas.
const ISLA = [-12.4, -15.6], POSTE = [-10.2, -17.8]
const enZona = (m, x, y, z) => {
  const ax = Math.abs(x)
  if (m === 'blanco' && y < 5.3 && ax > 5.25 && ax < 5.95 && POSTE.some(p => Math.abs(z - p) < .3)) return true
  if (m === 'amarillo' && ax > 5.15 && ax < 6.15 && y < 1.45 && POSTE.some(p => Math.abs(z - p) < .42)) return true
  return /^(blanco|oscuro|rojo|amarillo|goma|tubo)$/.test(m) && ax > 5.05 && ax < 6.15 && y > .14 && y < 2.3 && ((z > -16.2 && z < -14.9) || (z > -13.1 && z < -11.75) || ((m === 'goma' || m === 'tubo') && z > -16.2 && z < -11.75))
}
export function quitaCajas32(nombre, pos, ind) {
  const sale = []
  for (let i = 0; i < ind.length; i += 3) {
    const [a, b, c] = [ind[i], ind[i + 1], ind[i + 2]], med = k => (pos[a * 3 + k] + pos[b * 3 + k] + pos[c * 3 + k]) / 3
    if (!enZona(nombre, med(0), med(1), med(2))) sale.push(a, b, c)
  }
  return sale.length === ind.length ? ind : new Uint32Array(sale)
}
export function surtidores32(T, grupo, env) {
  const mat = (color, roughness, metalness, mas = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, envMap: env, envMapIntensity: 1.3, emissive: color, emissiveIntensity: .16, ...mas })
  const laca = mat(0xd9dbda, .28, .25), negro = mat(0x14161a, .35, .5), acero = mat(0xa9afb4, .22, .95), goma = mat(0x0a0a0b, .8, .05)
  const colores = [mat(0xb3202c, .35, .3), mat(0xd9a21b, .35, .3), mat(0x1c2126, .35, .3)]
  const redondo = (w, h, d, r) => {
    const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r
    s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, 1.5 * Math.PI); s.absarc(x, -y, r, 1.5 * Math.PI, 2 * Math.PI)
    const g = new T.ExtrudeGeometry(s, { depth: d - .05, bevelEnabled: true, bevelThickness: .025, bevelSize: .02, bevelSegments: 4, curveSegments: 10 }); g.translate(0, 0, -(d - .05) / 2); return g
  }
  const c = document.createElement('canvas'); c.width = 512; c.height = 320; const p = c.getContext('2d')
  p.fillStyle = '#07130f'; p.fillRect(0, 0, 512, 320); p.fillStyle = '#9ff5c4'; p.font = '700 84px monospace'; p.textAlign = 'right'; p.fillText('$ 12.480', 480, 110); p.fillText('9,85 L', 480, 210); p.font = '600 34px system-ui'; p.fillStyle = '#e8ecea'; p.textAlign = 'center'; p.fillText('93   ·   95   ·   97   ·   DIÉSEL', 256, 285)
  const tv = new T.CanvasTexture(c); tv.colorSpace = T.SRGBColorSpace
  const pantalla = new T.MeshBasicMaterial({ map: tv, toneMapped: false })
  const pon = (padre, geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); padre.add(o); return o }
  const V = (x, y, z) => new T.Vector3(x, y, z)
  for (const lado of [-1, 1]) {
    for (const z of POSTE) pon(grupo, new T.CylinderGeometry(.19, .21, 5.3, 32), laca, lado * 5.6, 2.8, z)
    for (const z of POSTE) { pon(grupo, new T.CylinderGeometry(.27, .29, 1.1, 32), colores[1], lado * 5.6, .73, z); pon(grupo, new T.TorusGeometry(.27, .025, 10, 40), negro, lado * 5.6, 1.28, z).rotation.x = Math.PI / 2 }
    for (const z of ISLA) {
      const s = new T.Group(); s.name = 'surtidor32'; s.position.set(lado * 5.6, 0, z); grupo.add(s)
      pon(s, redondo(.62, 1.66, .9, .08), laca, 0, 1.01, 0)
      pon(s, redondo(.66, .14, .94, .05), negro, 0, .25, 0)
      pon(s, redondo(.66, .42, 1.02, .1), negro, 0, 2.03, 0)
      for (const cara of [-1, 1]) {
        const x = cara * .336
        pon(s, new T.PlaneGeometry(.62, .34), pantalla, cara * .357, 2.03, 0).rotation.y = cara * Math.PI / 2
        pon(s, redondo(.03, .46, .72, .012), acero, cara * .31, 1.42, 0)
        colores.forEach((col, i) => {
          const zz = -.22 + i * .22
          pon(s, redondo(.06, .2, .13, .025), negro, x, 1.02, zz)
          pon(s, new T.CapsuleGeometry(.032, .09, 4, 12), col, x + cara * .045, 1.04, zz)
          const pico = pon(s, new T.CylinderGeometry(.013, .016, .19, 12), acero, x + cara * .05, .93, zz + .045); pico.rotation.x = .75
          const curva = new T.CatmullRomCurve3([V(x + cara * .04, .98, zz), V(cara * .47, .6, zz + .02), V(cara * .43, .34, zz + .1), V(cara * .38, .55, zz + .15), V(x, .82, zz + .11)])
          pon(s, new T.TubeGeometry(curva, 40, .018, 10), goma, 0, 0, 0)
        })
      }
    }
  }
}
