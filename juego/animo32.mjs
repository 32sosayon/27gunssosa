// Ánimo de las mascotas: cuando están quietas van cambiando de gesto; tras mucho rato se echan.
export function crearAnimo32(azar = Math.random) {
  const GESTOS = ['mira', 'olfatea', 'sienta', 'rasca', 'salta', 'sacude', 'mira', 'olfatea']
  let gesto = 'mira', resta = 1.5, quieto = 0, t = 0
  return (dt, v) => {
    if (v) { quieto = 0; resta = .8; gesto = 'anda'; t = 0; return { gesto, t } }
    quieto += dt; t += dt
    if ((resta -= dt) <= 0) {
      const nuevo = quieto > 18 ? 'echado' : GESTOS[azar() * GESTOS.length | 0]
      resta = nuevo === 'salta' || nuevo === 'sacude' ? 1.1 : nuevo === 'echado' ? 8 : 2 + azar() * 3
      if (nuevo !== gesto) t = 0; gesto = nuevo
    }
    return { gesto, t }
  }
}
