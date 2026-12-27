// Taller: diseños de ropa que se ganan caminando. Las fichas son del juego; no son plata y no salen del navegador.
// Idea y primera versión de Dot; aquí va separada del juego para poder probarla.
export const METROS = 100, TOPE = 9
// nombre, polerón, pantalón, acento, fichas. Cada artista tiene los suyos.
export const CATALOGO = {
  27: [['Cancha', '#174638', '#e6daba', '#ebad36', 1], ['Asfalto', '#282c30', '#10141c', '#efca5a', 1], ['Radio 88', '#0d120b', '#1c2417', '#c8ff4a', 2], ['Madrugada', '#2b1a12', '#15100d', '#ff8a2a', 3]],
  509: [['Granate', '#811731', '#191519', '#f9c8ab', 1], ['Medianoche', '#151223', '#292139', '#ff668c', 1], ['Polaroid', '#efe6d2', '#1a1a1a', '#e8380d', 2], ['Bajo la lluvia', '#1c3a4a', '#0e1c26', '#9fe0ff', 3]],
  32: [['Órbita', '#382766', '#191e32', '#7de6ee', 1], ['Bruma', '#b6c7cf', '#29344b', '#b99aff', 1], ['Saturno', '#5a4326', '#1d1710', '#ffd48a', 2], ['Supernova', '#120a1c', '#07040d', '#ff4fd8', 3]]
}
export const inicial = () => ({ saldo: 1, compras: 0, metros: 0 })
/** Lo guardado puede venir dañado o tocado a mano: si algo no calza, se parte de cero. */
export function leer(texto, n) {
  try {
    const d = JSON.parse(texto), ent = (x, max) => Number.isInteger(x) && x >= 0 && x <= max
    if (d && ent(d.saldo, TOPE) && ent(d.compras, 2 ** n - 1) && Number.isFinite(d.metros) && d.metros >= 0 && d.metros < METROS) return { saldo: d.saldo, compras: d.compras, metros: d.metros }
  } catch { }
  return inicial()
}
export const completa = (e, n) => e.compras === 2 ** n - 1
/** Suma lo caminado. Un salto grande es un viaje, no un paso. Devuelve si ganó ficha o si conviene guardar. */
export function caminar(e, d, n) {
  if (completa(e, n) || e.saldo >= TOPE || !(d > 0 && d <= 2)) return ''
  const tramo = Math.floor(e.metros / 25); e.metros += d
  if (e.metros >= METROS - 1e-8) { e.metros = Math.max(0, e.metros - METROS); e.saldo++; return 'ficha' }
  return Math.floor(e.metros / 25) !== tramo ? 'guardar' : ''
}
/** Compra una sola vez; si ya es tuyo no cobra. */
export function comprar(e, i, precio) {
  const bit = 1 << i; if (e.compras & bit) return true
  if (e.saldo < precio) return false
  e.saldo -= precio; e.compras |= bit; return true
}
export function crearTaller32({ num, poner, avisar = () => { }, almacen = globalThis.localStorage }) {
  const lista = CATALOGO[num] || [], clave = 'taller.v1.' + num, n = lista.length
  let e = inicial(), guarda = true, falta = false
  try { e = leer(almacen.getItem(clave), n) } catch { guarda = false }
  const guardar = () => { falta = false; try { almacen.setItem(clave, JSON.stringify(e)); guarda = true } catch { guarda = false } }
  const cerrar = () => { if (falta) guardar() }
  globalThis.addEventListener?.('pagehide', cerrar); globalThis.document?.addEventListener('visibilitychange', () => document.hidden && cerrar())
  return {
    caminar(d) { if (!n) return; const r = caminar(e, d, n); falta = true; if (r) guardar(); if (r === 'ficha') avisar(e.saldo === 1 ? 'Ganaste una ficha para el taller' : `Ganaste una ficha. Tienes ${e.saldo} para el taller`) },
    panel(c) {
      if (!n) return; cerrar()
      const caja = document.createElement('div'), t = document.createElement('p'), f = document.createElement('div')
      caja.id = 'taller32'; t.style.margin = '0 0 8px'; f.className = 'f'; f.style.flexWrap = 'wrap'
      t.textContent = (completa(e, n) ? 'Taller: ya tienes todos los diseños.' : `Taller: tienes ${e.saldo} ${e.saldo === 1 ? 'ficha' : 'fichas'}. ` + (e.saldo >= TOPE ? 'Es el máximo; úsalas.' : `Te faltan ${Math.ceil(METROS - e.metros)} metros a pie para otra.`)) + (guarda ? '' : ' Este navegador no guarda tu avance.')
      lista.forEach(([nombre, arriba, abajo, acento, precio], i) => {
        const b = document.createElement('button'), mio = e.compras & 1 << i
        b.type = 'button'; b.style.borderBottom = '4px solid ' + acento; b.textContent = nombre + (mio ? ': usar' : `: ${precio} ${precio === 1 ? 'ficha' : 'fichas'}`); b.disabled = !mio && e.saldo < precio
        b.onclick = () => { if (!comprar(e, i, precio)) return; guardar(); poner({ Poleron: arriba, Pantalon: abajo, Estampa: acento, JockeyTela: abajo, JockeyLinea1: acento, JockeyLinea2: arriba, ZapatillaA: abajo, ZapatillaB: acento, Puno: abajo, PunoRaya: acento }); document.querySelectorAll('#taller32 button')[i]?.focus() }
        f.append(b)
      })
      caja.append(t, f); c.append(caja)
    }
  }
}
