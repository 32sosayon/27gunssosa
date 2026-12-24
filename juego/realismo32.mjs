// Mods de realismo: cansancio, lluvia (ropa y agarre), linterna de noche y pantalla limpia
export function crearRealismo32(T, S) {
  const e = { cansancio: true, lluvia: true, linterna: true, limpia: false }
  try { Object.assign(e, JSON.parse(localStorage.getItem('realismo32') || '{}')) } catch { }
  const luz = new T.SpotLight(0xfff1dc, 0, 26, .48, .6, 1.4); S.add(luz, luz.target)
  let aire = 1, mojado = 0, pintado = 0, ac, ruido, tRes = 0
  const css = () => { let s = document.getElementById('limpia32'); if (!s) { s = document.createElement('style'); s.id = 'limpia32'; document.head.append(s) } s.textContent = e.limpia ? '#tac{opacity:0}' : '' }
  css()
  function respira(fuerza) {
    const X = window.AudioContext || window.webkitAudioContext; if (!X || !navigator.userActivation?.hasBeenActive) return
    if (!ac) { ac = new X(); ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
    const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .9
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09 * fuerza, t + .18); g.gain.linearRampToValueAtTime(0, t + .55); s.connect(f).connect(g).connect(ac.destination); s.start(t); s.stop(t + .6)
  }
  return {
    e,
    pon(k, v) { e[k] = v; css(); try { localStorage.setItem('realismo32', JSON.stringify(e)) } catch { } },
    get factor() { return !e.cansancio || aire > .3 ? 1 : .55 + .45 * aire / .3 },
    get mojado() { return e.lluvia ? mojado : 0 },
    frenos(suelo) { return e.lluvia ? 1 - .45 * Math.min(1, suelo || 0) : 1 },
    // q: { vel, aPie, trampa, lluvia, techo, noche, pos, dir, sonido }. Devuelve true si hay que repintar la ropa
    paso(dt, q) {
      const corre = q.aPie && !q.trampa && q.vel > 3
      aire = Math.min(1, Math.max(0, aire + dt * (corre ? -1 / 40 : q.vel > .3 ? 1 / 30 : 1 / 14)))
      if (e.cansancio && q.sonido && aire < .45 && (tRes -= dt) < 0) { respira(1 - aire); tRes = .7 + 2.2 * aire }
      mojado = Math.min(1, Math.max(0, mojado + dt * (q.lluvia > .1 && !q.techo ? q.lluvia / 45 : -1 / 150)))
      const on = e.linterna && q.noche && q.aPie
      luz.intensity += ((on ? 140 : 0) - luz.intensity) * Math.min(1, dt * 8)
      luz.position.set(q.pos.x + Math.sin(q.dir) * .3, q.pos.y + 1.3, q.pos.z + Math.cos(q.dir) * .3)
      luz.target.position.set(q.pos.x + Math.sin(q.dir) * 8, q.pos.y + .2, q.pos.z + Math.cos(q.dir) * 8)
      if (Math.abs(this.mojado - pintado) < .05) return false
      pintado = this.mojado; return true
    }
  }
}
