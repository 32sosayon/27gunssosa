// Catálogo propio de autos (nombres inventados): los de la calle siguen las ventas en Chile 2025 (ANAC); los antiguos casi no aparecen
const TIPOS = [ // [carroceria del sombreador, nombre, peso en la calle]
  [2, 'SUV', 51], [3, 'Camioneta', 20.4], [1, 'Hatchback', 9], [5, 'Sedán', 8.5], [4, 'Furgón', 11], [0, 'Deportivo', .4]]
const EPOCAS = [ // [década, peso, color lineal]
  [1900, .0002, [.02, .02, .02]], [1910, .0004, [.05, .03, .02]], [1920, .0008, [.10, .02, .02]], [1930, .0012, [.03, .09, .05]], [1940, .0015, [.16, .15, .11]], [1950, .002, [.20, .55, .55]], [1960, .003, [.65, .12, .04]],
  [1970, .004, [.55, .30, .02]], [1980, .012, [.45, .04, .04]], [1990, .06, [.04, .20, .12]], [2000, .15, [.55, .55, .57]], [2010, .33, [.70, .70, .68]], [2020, .435, [.05, .05, .06]]]
const NOMBRES = ['Andino', 'Cóndor', 'Atacama', 'Maipo', 'Pudú', 'Biobío', 'Toqui', 'Loica', 'Aysén', 'Puma', 'Elqui', 'Chungungo', 'Lican']
const PINT = [[.55, .55, .56], [.04, .04, .045], [.35, .02, .025], [.03, .07, .20], [.70, .70, .68], [.20, .21, .22]]
export const CATALOGO = TIPOS.flatMap(([k, tipo, pt]) => EPOCAS.map(([anio, pe, color], i) => {
  const peso = pt / 100.3 * pe
  return { id: tipo + anio, k, tipo, anio, color, peso, nombre: `${NOMBRES[(i + k * 2) % NOMBRES.length]} ${tipo} ${anio}`, rareza: peso > .03 ? 'común' : peso > .004 ? 'poco común' : peso > .0004 ? 'raro' : 'legendario' }
}))
const TOTAL = CATALOGO.reduce((a, m) => a + m.peso, 0)
// zonas aproximadas [lat, lon, radio km]: en barrios de lujo abundan deportivos y modelos nuevos; en barrios populares y países de menos ingresos, los básicos y usados
const LUJO = [[-33.38, -70.575, 3.5], [-33.41, -70.56, 3], [-33.35, -70.52, 5], [-32.55, -71.45, 9], [43.74, 7.42, 3], [25.2, 55.27, 35], [34.07, -118.40, 5], [25.79, -80.13, 6], [40.768, -73.97, 2.5], [47.37, 8.54, 7], [48.87, 2.31, 2.5], [51.505, -.15, 2], [35.67, 139.765, 2]]
const BARRIO = [[-33.61, -70.578, 6], [-33.585, -70.632, 4], [-33.425, -70.74, 3], [-33.56, -70.675, 3], [-33.54, -70.625, 3], [-33.59, -70.70, 4]]
const PAISES = [[19.8, 23.3, -85, -74], [-23, -9.7, -69.6, -57.5], [18, 20, -74.5, -71.6], [-25, 15, -17, 15], [-12, 15, 15, 50], [8, 32, 69, 92], [10, 23, 92, 108]]
const cerca = (l, la, lo) => l.some(([a, o, r]) => Math.hypot(la - a, (lo - o) * Math.cos(a * Math.PI / 180)) * 111 < r)
let pesos = CATALOGO.map(m => m.peso), total = TOTAL
export let nivel = 'medio'
// los ovnis solo aparecen donde la gente dice verlos [lat, lon, radio km]
export const OVNIS = [['San Clemente, ruta ovni', -35.5400, -71.4900], ['Valle del Elqui', -30.0310, -70.5230], ['San Pedro de Atacama', -22.9110, -68.2000], ['Roswell', 33.3943, -104.5230], ['Área 51', 37.2350, -115.8111], ['Líneas de Nazca', -14.7390, -75.1300], ['Stonehenge', 51.1789, -1.8262]]
export let zonaOvni = false
export function zona(la, lo) {
  zonaOvni = cerca(OVNIS.map(o => [o[1], o[2], 60]), la, lo)
  nivel = cerca(LUJO, la, lo) ? 'lujo' : cerca(BARRIO, la, lo) || PAISES.some(([a, b, c, d]) => la > a && la < b && lo > c && lo < d) ? 'básico' : 'medio'
  const cuba = la > 19.8 && la < 23.3 && lo > -85 && lo < -74
  pesos = CATALOGO.map(m => m.peso * (nivel === 'lujo' ? (m.k === 0 ? 40 : m.anio >= 2020 ? 2 : m.anio >= 2010 ? 1 : .15) : nivel === 'básico' ? (m.k === 0 ? .05 : m.k === 1 || m.k === 5 ? 1.7 : m.k === 2 ? .6 : 1) * (m.anio >= 2020 ? .3 : m.anio >= 1990 ? 2 : 1) : 1) * (cuba && m.anio === 1950 ? 250 : 1))
  total = pesos.reduce((a, b) => a + b, 0)
}
const LUJOSOS = [[.02, .02, .025], [.72, .72, .70], [.55, .01, .01], [.90, .55, .02], [.01, .05, .22], [.30, .31, .34]]
export function sorteaAuto(rn = Math.random) {
  let r = rn() * total, m = CATALOGO[0]; for (let i = 0; i < CATALOGO.length; i++) { m = CATALOGO[i]; if ((r -= pesos[i]) <= 0) break }
  const P = nivel === 'lujo' ? LUJOSOS : PINT
  return { m, color: m.anio >= 2000 ? P[Math.random() * P.length | 0] : m.color }
}
let vistos; const lee = () => vistos ??= new Set((() => { try { return JSON.parse(localStorage.getItem('autos32') || '[]') } catch { return [] } })())
export const tengo = () => lee()
// al acercarte a un auto queda en tu colección
export function registra(pos, autos, aviso) {
  for (const q of autos) if (q.seg && !q.pol && q.id && !lee().has(q.id) && Math.hypot(q.x - pos.x, q.z - pos.z) < 4.5) {
    lee().add(q.id); try { localStorage.setItem('autos32', JSON.stringify([...vistos])) } catch { }
    const m = CATALOGO.find(a => a.id === q.id); aviso(`Auto nuevo en tu colección: ${m.nombre} (${m.rareza})`); return
  }
}
