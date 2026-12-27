// Karma: lo bueno y lo malo que haces queda. Un angelito y un diablito (monitos) aparecen a comentarlo.
import { crearAnimal } from './animal32.mjs'
const DICE = {
  angel: ['Bien hecho. Eso suma.', 'Así da gusto andar contigo.', 'Alguien te lo va a devolver.'],
  diablo: ['¡Eso! Nadie manda aquí.', 'Uf, qué maldad. Me gustó.', 'Después no llores si te cobran.']
}
export function crearKarma32(T, J, S, aviso) {
  let k = 0; try { k = Math.max(-100, Math.min(100, +localStorage.getItem('karma32') || 0)) } catch {}
  const oro = new T.MeshBasicMaterial({ color: 0xffd766 }), rojo = new T.MeshBasicMaterial({ color: 0xd62b2b })
  const hacer = (lado, adorno) => {
    const a = crearAnimal(T, 'mono'); a.g.scale.setScalar(.55); adorno(a.cabeza); a.g.visible = false; S.add(a.g)
    return { a, lado, resta: 0 }
  }
  const angel = hacer(.55, c => { const m = new T.Mesh(new T.TorusGeometry(.11, .018, 8, 24), oro); m.rotation.x = Math.PI / 2; m.position.set(0, .26, .02); c.add(m) })
  const diablo = hacer(-.55, c => { for (const x of [-.08, .08]) { const m = new T.Mesh(new T.ConeGeometry(.028, .1, 8), rojo); m.position.set(x, .18, .02); m.rotation.z = -x * 4; c.add(m) } })
  let ultimo = 0, t = 0, antes = performance.now()
  const paso = ahora => {
    requestAnimationFrame(paso); const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora; t += dt
    for (const q of [angel, diablo]) {
      q.resta -= dt; q.a.g.visible = q.resta > 0 && !J.enAuto && !window.pausa32; if (!q.a.g.visible) continue
      const d = J.dir ?? 0, x = J.pos.x + Math.cos(d) * q.lado, z = J.pos.z - Math.sin(d) * q.lado
      q.a.g.position.set(x, J.pos.y + 1.35 + Math.sin(t * 3 + q.lado * 4) * .05, z); q.a.g.rotation.y = d; q.a.paso(dt, 0)
    }
  }
  requestAnimationFrame(paso)
  return {
    get valor() { return k },
    precio: n => Math.round(n * (k >= 40 ? .85 : k <= -40 ? 1.2 : 1)),
    suma(n) {
      k = Math.max(-100, Math.min(100, k + n)); try { localStorage.setItem('karma32', k) } catch {}
      const q = n > 0 ? angel : diablo; q.resta = 5
      if (performance.now() - ultimo < 2500) return; ultimo = performance.now()
      const f = DICE[n > 0 ? 'angel' : 'diablo']; setTimeout(() => aviso(`${n > 0 ? '😇' : '😈'} ${f[Math.random() * f.length | 0]} Karma ${k}${k >= 40 ? ' · 15 % de descuento' : k <= -40 ? ' · te cobran 20 % más' : ''}`, 4), 700)
    }
  }
}
