// Modo videoclip propio: tomas de cine que cambian al pulso, bandas negras, color y el personaje actuando. Se sale con un toque o Esc.
const PULSO = .5, DUR = PULSO * 6
const ss = x => x * x * (3 - 2 * x)
// cada toma: [ángulo inicial, giro, distancia inicial, final, altura, mira a, lente]
const TOMAS = [
  [0, .5, 3.6, 2.6, .5, 1.1, 34], [.55, -.2, 1.15, .95, 1.6, 1.55, 30], [-1.6, .9, 2.8, 2.8, 1.2, 1.1, 42],
  [3.14, .7, 3.2, 4.8, 2.6, 1.2, 50], [.2, -.4, 2.2, 1.8, .15, 1.3, 58], [-.6, 1.4, 5.5, 8, 4.5, .9, 46]]
export function crearClip32(T) {
  let on = false, t = 0, fov0 = 0, filtro0 = ''
  const barras = [0, 1].map(i => { const d = document.createElement('div'); d.className = 'clip32'; d.style.cssText = `position:fixed;left:0;right:0;${i ? 'bottom' : 'top'}:0;height:0;background:#000;z-index:19;pointer-events:none;transition:height .6s`; document.body.append(d); return d })
  return {
    get on() { return on }, get t() { return t }, selfie: false, cara: {},
    pon(v, cam, cv) {
      if (v === on) return; on = v; t = 0; if (!v) this.selfie = false
      for (const b of barras) b.style.height = v ? '11vh' : '0'
      if (v) { fov0 = cam.fov; filtro0 = cv.style.filter; cv.style.filter = 'contrast(1.12) saturate(1.18) brightness(.96)' }
      else { cv.style.filter = filtro0; cam.fov = fov0; cam.updateProjectionMatrix() }
    },
    camara(dt, cam, pos, dir) {
      t += dt
      if (this.selfie) { const c = this.cara; cam.position.set(pos.x + Math.sin(dir) * .95 + Math.cos(dir) * .12, pos.y + 1.68, pos.z + Math.cos(dir) * .95 - Math.sin(dir) * .12); cam.lookAt(pos.x, pos.y + 1.55, pos.z); cam.fov = 40; cam.updateProjectionMatrix(); return }
      const n = t / DUR | 0, [a0, giro, d0, d1, alt, mira, lente] = TOMAS[n % TOMAS.length], u = ss(t / DUR - n)
      const a = dir + a0 + giro * (u - .5), d = d0 + (d1 - d0) * u, golpe = Math.exp(-(t % PULSO) * 14)
      cam.position.set(pos.x + Math.sin(a) * d, pos.y + alt + Math.sin(t * 2.3) * .012, pos.z + Math.cos(a) * d)
      cam.lookAt(pos.x, pos.y + mira, pos.z)
      cam.fov = lente - golpe * 1.6; cam.updateProjectionMatrix()
    },
    // actuación: cabeceo al pulso, hombros y un brazo que sube y baja
    actua(J, apunta) {
      if (this.selfie) { const c = this.cara, h = J.h.Head, lim = v => Math.max(-.7, Math.min(.7, v || 0)); h?.rotateY(lim(c.yaw)); h?.rotateX(lim(c.pitch)); h?.rotateZ(lim(c.roll)); J.obj.updateMatrixWorld(true); if (c.mano) { apunta('RightArm', 'RightForeArm', -.6, .2, .5); apunta('RightForeArm', 'RightHand', -.1, 1, .25) } return }
      const g = Math.sin(t * Math.PI / PULSO), f = t / (DUR / 2) | 0
      J.h.Head?.rotateX(Math.max(0, g) * .16); J.h.Spine1?.rotateX(Math.abs(g) * .06); J.h.Spine2?.rotateY(Math.sin(t * Math.PI / PULSO / 2) * .12)
      J.obj.updateMatrixWorld(true)
      const brazo = f % 3 === 1 ? 'Left' : 'Right', lado = brazo === 'Left' ? 1 : -1
      if (f % 3 !== 2) { apunta(brazo + 'Arm', brazo + 'ForeArm', lado * .45, .25 + g * .25, .85); apunta(brazo + 'ForeArm', brazo + 'Hand', -lado * .2, .6 + g * .35, .5) }
      else for (const [b, l] of [['Left', 1], ['Right', -1]]) { apunta(b + 'Arm', b + 'ForeArm', l * .7, .6 + g * .2, .1); apunta(b + 'ForeArm', b + 'Hand', l * .1, 1, .25) }
    }
  }
}
