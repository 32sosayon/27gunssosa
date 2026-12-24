// Modo online de los juegos 32: los navegadores se conectan entre si (WebRTC), sin servidor propio, sin cuentas y sin costo.
// La biblioteca de conexion (lib/red32-p2p.min.js: trystero con nostr y MQTT) se descarga recien al entrar.
// Todo lo que llega de otra persona es dato no confiable: se valida, se limita y nunca se interpreta como HTML.
//
//   const red = await crearRed({ T, S, cam, num, yo, mundo, personaje, auto, aviso, brillo })
//   red.entrar('ciudad') | red.entrar('amigos', codigo) | red.entrar('concierto') ; red.paso(dt) en cada cuadro
//   montarRed(div, red, { acento, tinta, tactil, viajar })
const TAU = Math.PI * 2, RAD = Math.PI / 180, GM = 111319.4908 // metros por grado, igual que el mapa del juego
const cl = (x, a, b) => x < a ? a : x > b ? b : x, corta = a => a - TAU * Math.round(a / TAU), ms_ = () => performance.now()
const fin = Number.isFinite, ent = (x, a, b, d = 0) => Number.isInteger(x) && x >= a && x <= b ? x : d
const sua = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }
const caja = { lee(k, d) { try { const v = JSON.parse(localStorage.getItem('red32.' + k)); return v ?? d } catch { return d } }, pone(k, v) { try { localStorage.setItem('red32.' + k, JSON.stringify(v)) } catch { } }, quita(k) { try { localStorage.removeItem('red32.' + k) } catch { } } }
const h32 = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0 }

// ---- servidores de encuentro: publicos y gratuitos. Solo presentan a los jugadores; el juego no pasa por ellos.
// Si alguno cierra, se cambia aqui. Todos los jugadores deben compartir al menos uno.
export const RELES = {
  nostr: ['wss://relay.primal.net', 'wss://relay.snort.social', 'wss://relay.nostr.net', 'wss://nostr.data.haus', 'wss://nostr-pub.wellorder.net', 'wss://relay.ditto.pub'],
  mqtt: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://public:public@public.cloud.shiftr.io']
}
const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478', 'stun:stun1.l.google.com:19302'] }]

// ---- protocolo: un paquete de estado ocupa 34 bytes a pie y 40 manejando
export const ESTADOS = ['quieto', 'caminar', 'correr', 'saltar', 'volar', 'nadar', 'manejar', 'bailar', 'sentado']
export const BAILES = ['Paso lateral', 'Manos arriba', 'Perreo', 'Robot', 'Cueca', 'Saltos']
const ALIAS = { camina: 1, caminando: 1, corre: 2, corriendo: 2, salta: 3, saltando: 3, cae: 3, vuela: 4, volando: 4, nada: 5, nadando: 5, maneja: 6, manejando: 6, auto: 6, baila: 7, bailando: 7, sentada: 8, silla: 8, idle: 0, parado: 0 }; ESTADOS.forEach((e, i) => { ALIAS[e] = i })
const EN_AUTO = 1, RELATIVO = 2, OCULTO = 4, AUSENTE = 8, SALUDA = 16
const T_EST = 0x21, T_PIN = 0x22, T_PON = 0x23, CADA = 84 // ms entre paquetes: nunca mas de 12 por segundo
const mundo16 = s => s ? h32('m:' + s) & 0xffff : 0
const buf_ = new ArrayBuffer(40), dv_ = new DataView(buf_), u34 = new Uint8Array(buf_, 0, 34), u40 = new Uint8Array(buf_)
const i16 = v => cl(Math.round(v), -32767, 32767), i32 = v => cl(Math.round(v), -2147483647, 2147483647), ang16 = a => Math.round((a / TAU - Math.floor(a / TAU)) * 65536) & 0xffff
// devuelve siempre el mismo arreglo: quien lo manda lo copia
export function codifica(e) {
  const d = dv_, a = e.ban & EN_AUTO
  d.setUint8(0, T_EST); d.setUint8(1, e.ban); d.setUint16(2, e.sec, true); d.setUint32(4, Math.round(e.t) >>> 0, true)
  if (e.ban & RELATIVO) { d.setInt32(8, i32(e.lat * 100), true); d.setInt32(12, i32(e.lon * 100), true) } else { d.setInt32(8, i32(e.lat * 1e7), true); d.setInt32(12, i32(e.lon * 1e7), true) }
  d.setInt32(16, i32(e.y * 100), true); d.setUint16(20, ang16(e.dir), true); d.setInt16(22, i16(e.vx * 100), true); d.setInt16(24, i16(e.vz * 100), true); d.setInt16(26, i16(e.vy * 100), true)
  d.setUint8(28, e.estado); d.setUint8(29, e.baile); d.setUint8(30, ang16(e.fase) >> 8); d.setUint8(31, e.viajes); d.setUint16(32, e.mundo, true)
  if (!a) return u34
  d.setUint16(34, ang16(e.autoDir), true); d.setInt16(36, i16(cl(e.autoGiro, -1.5, 1.5) * 10000), true); d.setInt16(38, i16(e.autoV * 100), true); return u40
}
// true solo si el paquete tiene la forma, el largo y los rangos correctos
export function decodifica(b, o) {
  if (!(b instanceof ArrayBuffer) || b.byteLength !== 34 && b.byteLength !== 40) return false
  const d = new DataView(b), ban = d.getUint8(1); if (d.getUint8(0) !== T_EST || ban > 31 || !!(ban & EN_AUTO) !== (b.byteLength === 40)) return false
  const rel = ban & RELATIVO, la = d.getInt32(8, true) / (rel ? 100 : 1e7), lo = d.getInt32(12, true) / (rel ? 100 : 1e7), y = d.getInt32(16, true) / 100, es = d.getUint8(28), ba = d.getUint8(29)
  if (rel ? Math.abs(la) > 2000 || Math.abs(lo) > 2000 : Math.abs(la) > 85.1 || Math.abs(lo) > 180) return false
  if (y < -400 || y > 9000 || es >= ESTADOS.length || ba > BAILES.length) return false
  o.ban = ban; o.sec = d.getUint16(2, true); o.t = d.getUint32(4, true); o.lat = la; o.lon = lo; o.y = y; o.dir = d.getUint16(20, true) / 65536 * TAU; o.vx = d.getInt16(22, true) / 100; o.vz = d.getInt16(24, true) / 100; o.vy = d.getInt16(26, true) / 100
  o.estado = es; o.baile = ba; o.fase = d.getUint8(30) / 256 * TAU; o.viajes = d.getUint8(31); o.mundo = d.getUint16(32, true)
  if (ban & EN_AUTO) { o.autoDir = d.getUint16(34, true) / 65536 * TAU; o.autoGiro = d.getInt16(36, true) / 10000; o.autoV = d.getInt16(38, true) / 100 } else { o.autoDir = o.dir; o.autoGiro = o.autoV = 0 }
  return Math.abs(o.autoGiro) <= 1.51
}

// ---- textos: se cortan, se limpian de caracteres invisibles y pasan por un filtro basico
export function limpia(t, max) {
  if (typeof t !== 'string') return ''
  t = t.slice(0, max * 4).normalize('NFKC').replace(/[\s\u2028\u2029]+/gu, ' ').replace(/[\p{C}\u115f\u1160\u3164\uffa0]/gu, '').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/(.)\1{4,}/gu, '$1$1$1$1').trim()
  const l = [...t]; return l.length > max ? l.slice(0, max).join('').trimEnd() : t
}
const GROSERO = new RegExp('^(?:' + ['conch[ae][ts]um(?:adre|are)', 'conch[ae]de(?:tu|su)madre', 'ctm+', 'csm+', 'hdp', 'hij[oa]s?(?:de|e|ue)?puta', '[ck]uli(?:a|ao|ad[ao])s?', 'ql(?:o|a|iao|iad[ao])s?', 'q(?:l|lia)os?', 'put[ao]s?', 'put[ai]t[ao]s?', 'putamadre', 'reputa', 'mari[ck]on(?:es|cito|citos|azo)?', 'maric(?:a|as)', 'mara[ck][ao]s?', 'fletos?', 'pichulas?', 'vergas?', 'mongolic[ao]s?', 'aweona(?:o|d[ao])s?', 'suicidate', 'matate', 'violarte', 'violador(?:es)?', 'fuck(?:er|ers|ing|ed|u)?', 'motherfuck(?:er|ers|ing)', 'bitch(?:es)?', 'cunts?', 'whores?', 'sluts?', 'fag(?:got|gots|s)?', 'nigg(?:er|ers|a|as)', 'retards?', 'kys', 'nazis?', 'hitler'].join('|') + ')$')
const llana = s => s.toLowerCase().replace(/ñ/g, 'n').normalize('NFD').replace(/\p{M}/gu, '').replace(/[@4]/g, 'a').replace(/[3€]/g, 'e').replace(/[1!¡|]/g, 'i').replace(/0/g, 'o').replace(/[5$]/g, 's').replace(/7/g, 't').replace(/[^a-z]/g, '')
const grosera = p => { if (!/\p{L}/u.test(p)) return false; const a = llana(p); return GROSERO.test(a) || GROSERO.test(a.replace(/(.)\1+/g, '$1')) || GROSERO.test(a.replace(/(.)\1{2,}/g, '$1')) }
const DOM = 'com|cl|net|org|io|gg|me|co|tv|app|dev|xyz|info|biz|ru|cn|ly|to|link|site|online|store|shop|club|live|vip|top|es|mx|ar|pe|br|us|uk'
const ENLACE = new RegExp(String.raw`(?:[a-z][a-z\d+.-]{1,9}:\/\/|www\.)\S+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\b(?:[\w-]+\.)+(?:${DOM})\b(?:[/:?#]\S*)?|\b[\w-]+\s?(?:\(|\[)?\s?(?:punto|dot)\s?(?:\)|\])?\s?(?:${DOM})\b`, 'giu'), LARGO = /(?:\+?\d[\s().-]*){8,}/g
export function filtra(t) {
  let r = t.replace(ENLACE, '[enlace quitado]').replace(LARGO, '[número quitado] ').trimEnd()
  r = r.replace(/(?<![\p{L}\p{N}])(?:[\p{L}\p{N}@$!][\s._*-]+){2,}[\p{L}\p{N}@$](?![\p{L}\p{N}])/gu, m => grosera(m.replace(/[\s._*-]/g, '')) ? '****' : m)
  return r.replace(/[\p{L}\p{N}@$!¡|€]+(?:[*._-][\p{L}\p{N}@$!¡|€]+)*/gu, p => grosera(p) || /[*._-]/.test(p) && p.split(/[*._-]/).some(grosera) ? '*'.repeat(Math.min(6, p.length)) : p)
}
export const limpiaNombre = t => { const n = limpia(t, 16).replace(/[<>&"'`\\/{}\[\]()=;:#]/g, '').trim(); return n && filtra(n) === n && /[\p{L}\p{N}]/u.test(n) ? n : '' }
// datos de un evento: solo numeros finitos, textos cortos y listas chicas
function sanea(x, p = 0) {
  if (x === null || typeof x === 'boolean') return x; if (typeof x === 'number') return fin(x) && Math.abs(x) < 1e15 ? x : 0; if (typeof x === 'string') return filtra(limpia(x, 120)); if (p > 2 || typeof x !== 'object') return null
  if (Array.isArray(x)) return x.slice(0, 16).map(v => sanea(v, p + 1)); const o = {}; let n = 0; for (const k of Object.keys(x)) if (/^[a-zA-Z]\w{0,15}$/.test(k) && k !== 'constructor' && k !== 'prototype' && n++ < 16) o[k] = sanea(x[k], p + 1); return o
}

// ---- codigos de sala: 8 letras y numeros que no se confunden entre si
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const nuevoCodigo = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => ABC[b & 31]).join('')
export const limpiaCodigo = c => { const t = typeof c === 'string' ? c.slice(0, 40).toUpperCase().replace(/[^A-Z\d]/g, '').replace(/0/g, 'O').replace(/[1I]/g, 'L').replace(/O/g, 'Q') : ''; return t.length === 8 && [...t].every(x => ABC.includes(x)) ? t : '' }
export const muestraCodigo = c => c.slice(0, 4) + '-' + c.slice(4)
export function codigoDeEnlace(u) { try { return limpiaCodigo(new URL(u || location.href).searchParams.get('sala') || '') } catch { return '' } }
// el nombre publico de una sala privada sale de una derivacion lenta: mirar los servidores de encuentro no permite adivinar el codigo
async function derivada(codigo) { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(codigo), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('red32/amigos/1'), iterations: 600000 }, k, 128)); return [...b].map(x => x.toString(16).padStart(2, '0')).join('') }

// ---- zonas de 2 km. El desfase deja las ciudades del juego a mas de 200 m de un borde.
const LADO = 2000 / GM, OY = .58, OX = .9, BORDE = 150
export function celda(lat, lon) { const iy = Math.floor(lat / LADO + OY), dl = LADO / Math.max(.05, Math.cos((iy + .5 - OY) * LADO * RAD)); return { iy, ix: Math.floor(lon / dl + OX), dl } }
// metros que se paso del borde de una zona (0 = sigue adentro)
export function pasado(c, lat, lon) { const y = lat / LADO + OY - c.iy, x = lon / c.dl + OX - c.ix, f = v => v < 0 ? -v : v > 1 ? v - 1 : 0; return Math.max(f(y), f(x)) * 2000 }
// para los barrios inventados y otros planetas: un plano cualquiera con su propia latitud y longitud
export function marcoPlano(lat0 = 0, lon0 = 0) { const k = GM * Math.cos(lat0 * RAD); return { aGeo: (x, z) => [lat0 - z / GM, lon0 + x / k], aLocal: (la, lo) => [(lo - lon0) * k, (lat0 - la) * GM] } }
const metros = (a, b, c, d) => { const la = (a + c) / 2 * RAD, dx = corta((d - b) * RAD) * Math.cos(la), dy = (c - a) * RAD; if (Math.abs(dx) + Math.abs(dy) < .2) return Math.hypot(dx, dy) * 6378137; const s = Math.sin((c - a) * RAD / 2) ** 2 + Math.cos(a * RAD) * Math.cos(c * RAD) * Math.sin((d - b) * RAD / 2) ** 2; return 12756274 * Math.asin(Math.min(1, Math.sqrt(s))) }

// ================================================================ transporte
// Los dos tienen la misma forma: abrir({ sala, clave, max }, ev) -> { rapido, seguro, cortar, cerrar, senal, poneVoz, quitaVoz }
export async function porInternet(O) {
  const lib = await import(O.lib)
  return { clase: 'p2p', voz: true, abrir({ sala, clave, max }, ev) {
    const r = lib.entrarSala({ appId: O.app, password: clave, maxUsers: max, maxReceiveBytes: 32768, identity: O.identidad, rtcConfig: { iceServers: O.ice }, ...(O.turn ? { turnConfig: O.turn } : {}), relayConfig: { redes: O.reles, warnOnRelayFailure: false } }, sala)
    let vivo = true; const can = new Map(), nac = new Map(), m = r.makeAction('m'), b = r.makeAction('b'); m.onReceive(c => c.byteLength <= 2048); b.onReceive(c => c.byteLength <= 64)
    m.onMessage((d, c) => { if (vivo) ev.mensaje(c.peerId, d) }); b.onMessage((d, c) => { if (vivo && ArrayBuffer.isView(d)) ev.dato(c.peerId, d.slice().buffer) })
    // canal aparte sin orden ni reenvios: una posicion vieja no sirve y no debe atrasar a la nueva
    r.onPeerJoin(({ peerId: id, userId }) => { if (!vivo) return; try { const c = r.getPeers()[id]?.connection?.createDataChannel('r32', { negotiated: true, id: 100, ordered: false, maxRetransmits: 0 }); if (c) { c.binaryType = 'arraybuffer'; c.onmessage = e => { if (vivo) ev.dato(id, e.data) }; can.set(id, c) } } catch { } nac.set(id, ms_()); ev.entra(id, userId) })
    r.onPeerLeave(({ peerId: id }) => { can.delete(id); nac.delete(id); if (vivo) ev.sale(id) })
    r.onPeerStream((s, { peerId }) => { if (vivo) ev.oye(peerId, s) })
    r.onError(e => { if (!vivo) return; if (e.code === 'room-full') ev.lleno(e.peerId); else if (e.code === 'relay-failed') ev.sinRed(); else if (e.code === 'peer-connect-failed') ev.sinPar(e.peerId) })
    const pc = id => r.getPeers()[id]?.connection
    return {
      rapido(id, u) { const c = can.get(id); if (c?.readyState === 'open') { if (c.bufferedAmount > 1500) return true; try { c.send(u); return true } catch { return false } } if (ms_() - (nac.get(id) ?? 1e12) < 3000) return false; b.send(u.slice(), { target: id }).catch(() => {}); return true },
      seguro(id, d) { m.send(d, { target: id }).catch(() => {}) }, cortar(id) { try { pc(id)?.close() } catch { } }, cerrar() { if (!vivo) return Promise.resolve(); vivo = false; can.clear(); return r.leave().catch(() => {}) },
      senal() { const l = Object.values(lib.enchufes()); return [l.filter(s => s?.readyState === 1).length, O.reles.nostr.length + O.reles.mqtt.length] }, pc,
      poneVoz: (id, s) => r.addStream(s, { target: id }).catch(() => {}), quitaVoz(id, s) { try { r.removeStream(s, { target: id }) } catch { } }
    }
  }, olvidar: () => lib.olvidarIdentidad(O.app).catch(() => {}) }
}
// dos pestañas del mismo equipo, sin internet: para probar
function enEsteEquipo(O) {
  const yo = 'L' + nuevoCodigo() + nuevoCodigo()
  return { clase: 'local', voz: false, id: yo, abrir({ sala, clave, max }, ev) {
    const c = new BroadcastChannel('red32:' + O.app + ':' + h32(clave) + ':' + sala), par = new Map(); let vivo = true
    const di = m => { if (vivo) c.postMessage({ ...m, de: yo }) }, quita = id => { if (par.delete(id)) ev.sale(id) }
    c.onmessage = e => { const m = e.data; if (!vivo || !m || typeof m.de !== 'string' || m.de === yo || m.a && m.a !== yo) return
      if (m.k === 'hola') { if (!par.has(m.de)) { if (par.size + 1 >= max) return di({ k: 'lleno', a: m.de }); par.set(m.de, ms_()); di({ k: 'hola', a: m.de }); ev.entra(m.de, m.de) } par.set(m.de, ms_()) }
      else if (m.k === 'lleno') { if (!par.has(m.de)) ev.lleno(m.de) } else if (m.k === 'chao') quita(m.de)
      else if (par.has(m.de)) { if (m.k === 'b') ev.dato(m.de, m.d); else if (m.k === 'm') { let t; try { t = JSON.stringify(m.d) } catch { } if (t && t.length <= 2048) ev.mensaje(m.de, m.d) } } }
    const lat = setInterval(() => { di({ k: 'hola' }); for (const [id, t] of par) if (ms_() - t > 4500) quita(id) }, 1000); di({ k: 'hola' })
    const cerrar = () => { if (vivo) { di({ k: 'chao' }); vivo = false; clearInterval(lat); setTimeout(() => c.close(), 60) } return Promise.resolve() }; addEventListener('pagehide', cerrar, { once: true })
    return { rapido(id, u) { if (!par.has(id)) return false; di({ k: 'b', a: id, d: u.slice().buffer }); return true }, seguro(id, d) { di({ k: 'm', a: id, d }) }, cortar: quita, cerrar, senal: () => [1, 1], pc: () => null, poneVoz() { }, quitaVoz() { } }
  }, olvidar: async () => {} }
}

// ================================================================ muñeco y auto propios
// Una sola malla con huesos por persona: un solo dibujo cada una. La geometria se hace una vez y todos la comparten.
const HUESOS = [['cadera', -1, 0, .95, 0], ['torso', 0, 0, 1.05, 0], ['pecho', 1, 0, 1.25, -.005], ['cuello', 2, 0, 1.475, -.012], ['cabeza', 3, 0, 1.55, 0], ['brazoI', 2, .178, 1.415, -.012], ['codoI', 5, .200, 1.145, -.016], ['manoI', 6, .208, .905, -.004], ['brazoD', 2, -.178, 1.415, -.012], ['codoD', 8, -.200, 1.145, -.016], ['manoD', 9, -.208, .905, -.004], ['musloI', 0, .092, .915, 0], ['rodillaI', 11, .098, .505, .004], ['pieI', 12, .100, .085, -.012], ['musloD', 0, -.092, .915, 0], ['rodillaD', 14, -.098, .505, .004], ['pieD', 15, -.100, .085, -.012], ['panuelo', 10, -.208, .815, .010]]
const [CAD, TOR, PEC, CUE, CAB, BI, CI, MI, BD, CD, MD, UI, RI, PI_, UD, RD, PD, PAN] = HUESOS.map((_, i) => i), LADOS = [[1, BI, CI, MI, UI, RI, PI_], [-1, BD, CD, MD, UD, RD, PD]]
const PIELES = [0xf0c8a4, 0xd9a47c, 0xb97f57, 0x8d5a3a, 0x5b3824], PELOS = [0x17120f, 0x2b1c12, 0x4a3018, 0x0e0e10], TINTES = [0x1f7a85, 0xc2452d, 0x3560a8, 0xd9a441, 0x6b56a0, 0x3f8a55, 0xb8476b, 0x515866, 0xd8d5c8, 0x2a2f3a]
// junta partes cerradas en una sola malla; cada anillo sabe a que huesos sigue
function hoja() {
  const P = [], N = [], I = [], H = [], W = [], G = [], K = []
  const vert = (x, y, z, a, b, k, c, t) => { P.push(x, y, z); H.push(a, b, 0, 0); W.push(1 - k, k, 0, 0); G.push(c); K.push(t); return P.length / 3 - 1 }
  function cierra(p0, i0) { // orienta hacia afuera la parte recien hecha y calcula sus normales
    let v = 0; for (let i = i0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3; v += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]) }
    if (v < 0) for (let i = i0; i < I.length; i += 3) { const x = I[i]; I[i] = I[i + 1]; I[i + 1] = x }
    const n = new Float64Array(P.length - p0 * 3); for (let i = i0; i < I.length; i += 3) { const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const q of [a, b, c]) { n[q - p0 * 3] += x; n[q - p0 * 3 + 1] += y; n[q - p0 * 3 + 2] += z } }
    for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; N.push(n[i] / l, n[i + 1] / l, n[i + 2] / l) } }
  return {
    // anillos: [x, y, z, radio a lo ancho, radio a lo hondo, hueso, hueso2, mezcla, color, tono]. eje 'y' o 'z'. pot > 2 lo acerca a una caja
    tubo(col, an, { n = 14, eje = 'y', pot = 2, tapa = .35, tono = 1 } = {}) {
      const p0 = P.length / 3, i0 = I.length, L = an.map(q => q.slice()), S = [], e = eje === 'y' ? 1 : 2
      if (tapa) for (const u of [0, 1]) { const q = u ? an[an.length - 1] : an[0], w = u ? an[an.length - 2] : an[1], d = Math.sign(q[e] - w[e]) * Math.min(q[3], q[4]) * tapa, ex = [[.38, .925], [.71, .70], [.92, .39]].map(([f, s]) => { const c = q.slice(); c[3] *= s; c[4] *= s; c[e] += d * f; return c }); u ? L.push(...ex) : L.unshift(...ex.reverse()) }
      for (const q of L) { const a = []; for (let i = 0; i < n; i++) { const g = i / n * TAU, f = s => Math.sign(s) * Math.abs(s) ** (2 / pot), c = f(Math.cos(g)) * q[3], s = f(Math.sin(g)) * q[4]; a.push(vert(q[0] + c, eje === 'y' ? q[1] : q[1] + s, eje === 'y' ? q[2] + s : q[2], q[5], q[6] ?? q[5], q[7] || 0, q[8] ?? col, (q[9] ?? 1) * tono)) } S.push(a) }
      for (let j = 1; j < S.length; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; I.push(S[j - 1][i], S[j - 1][k], S[j][i], S[j - 1][k], S[j][k], S[j][i]) }
      for (const u of [0, 1]) { const a = u ? S[S.length - 1] : S[0], q = u ? L[L.length - 1] : L[0], c = vert(q[0], q[1], q[2], q[5], q[6] ?? q[5], q[7] || 0, q[8] ?? col, (q[9] ?? 1) * tono); for (let i = 0; i < n; i++) { const k = (i + 1) % n; u ? I.push(a[i], a[k], c) : I.push(a[k], a[i], c) } }
      cierra(p0, i0) },
    bola(col, x, y, z, rx, ry, rz, h, { n = 12, m = 8, tono = 1, f } = {}) { const p0 = P.length / 3, i0 = I.length, R = []
      for (let j = 0; j <= m; j++) { const v = j / m * Math.PI, a = []; for (let i = 0; i < (j && j < m ? n : 1); i++) { const u = i / n * TAU; let q = [Math.sin(v) * Math.cos(u) * rx, Math.cos(v) * ry, Math.sin(v) * Math.sin(u) * rz]; if (f) q = f(...q); a.push(vert(x + q[0], y + q[1], z + q[2], h, h, 0, col, tono)) } R.push(a) }
      for (let j = 1; j <= m; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n, a = R[j - 1], b = R[j]; if (a.length === 1) I.push(a[0], b[k], b[i]); else if (b.length === 1) I.push(a[i], a[k], b[0]); else I.push(a[i], a[k], b[i], a[k], b[k], b[i]) } cierra(p0, i0) },
    // vuelta completa de n cortes con m puntos cada uno (la capucha)
    rosca(col, V, n, m, h, h2, k, tono = 1) { const p0 = P.length / 3, i0 = I.length; for (const v of V) vert(v[0], v[1], v[2], h, h2, k, col, tono); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = p0 + i * m + j, b = p0 + (i + 1) % n * m + j, c = p0 + i * m + (j + 1) % m, d = p0 + (i + 1) % n * m + (j + 1) % m; I.push(a, b, c, b, d, c) } cierra(p0, i0) },
    rueda(x, y, z, r, w, h) { const n = 20, s = Math.sign(x), p0 = P.length / 3, i0 = I.length, S = [], cor = [[-w / 2, r * .90, 6, 1], [-w / 2 * .7, r, 6, 1], [w / 2 * .7, r, 6, 1], [w / 2, r * .93, 6, 1], [w / 2 * .96, r * .70, 6, 1], [w / 2 * .80, r * .67, 5, .85], [w / 2 * .74, r * .20, 5, .62], [w / 2 * .9, r * .12, 5, .9]]; for (const [d, q, c, t] of cor) { const a = []; for (let i = 0; i < n; i++) { const g = i / n * TAU, ra = c === 5 && q > r * .5 ? 1 : c === 5 && i % 4 < 2 ? .55 : 1; a.push(vert(x + s * d, y + Math.cos(g) * q, z + Math.sin(g) * q, h, h, 0, c, t * ra)) } S.push(a) } for (let j = 1; j < S.length; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % n; I.push(S[j - 1][i], S[j - 1][k], S[j][i], S[j - 1][k], S[j][k], S[j][i]) } for (const u of [0, 1]) { const a = u ? S[S.length - 1] : S[0], c = vert(x + s * cor[u ? cor.length - 1 : 0][0], y, z, h, h, 0, u ? 5 : 6, u ? .9 : 1); for (let i = 0; i < n; i++) { const k = (i + 1) % n; u ? I.push(a[i], a[k], c) : I.push(a[k], a[i], c) } } cierra(p0, i0) },
    fin(T) { const g = new T.BufferGeometry(), f = (a, n) => new T.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', f(P, 3)); g.setAttribute('normal', f(N, 3)); g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(H), 4)); g.setAttribute('skinWeight', f(W, 4)); g.setIndex(new T.BufferAttribute(new Uint16Array(I), 1)); return { g, G, K } }
  }
}
// colores: 0 piel, 1 ropa, 2 gorro, 3 pantalon, 4 zapatilla, 5 claro, 6 negro, 7 pelo, 8 ropa oscura, 9 doblez del gorro, 10 boca
function hazCuerpo(T) {
  const M = hoja()
  M.tubo(1, [[0, .898, 0, .146, .108, CAD, TOR, 0, 8, .8], [0, .910, 0, .160, .120, CAD, TOR, 0, 8], [0, .952, 0, .163, .121, CAD, TOR, .1, 8], [0, .964, 0, .160, .117, CAD, TOR, .2, 8, .85], [0, .972, 0, .170, .124, CAD, TOR, .3, 1, .9], [0, 1.02, .002, .169, .125, CAD, TOR, .6], [0, 1.10, .003, .165, .122, TOR, PEC, .1], [0, 1.18, .003, .170, .124, TOR, PEC, .5], [0, 1.27, .002, .182, .129, PEC, CUE, 0], [0, 1.345, -.002, .191, .126, PEC, CUE, 0], [0, 1.40, -.008, .186, .114, PEC, CUE, 0], [0, 1.442, -.012, .150, .096, PEC, CUE, 0], [0, 1.472, -.014, .102, .080, PEC, CUE, .2], [0, 1.492, -.014, .070, .066, PEC, CUE, .5, 8, .7]], { n: 22, pot: 2.3, tapa: .1 })
  M.tubo(8, [[0, 1.012, .106, .070, .020, TOR], [0, 1.028, .110, .092, .022, TOR], [0, 1.078, .112, .088, .020, TOR], [0, 1.108, .110, .064, .018, TOR]], { n: 12, pot: 3, tapa: .3, tono: 1.12 })
  { const n = 20, m = 8, V = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, at = Math.max(0, -Math.sin(a)), ad = Math.max(0, Math.sin(a)), cx = Math.cos(a) * (.090 + .008 * at), cy = 1.482 - .036 * ad - .016 * at, cz = -.012 + Math.sin(a) * (.080 + .034 * at), r1 = .024 + .020 * at, r2 = .026 + .026 * at, h = Math.atan2(cz + .012, cx); for (let k = 0; k < m; k++) { const g = k / m * TAU, r = Math.cos(g) * r1; V.push([cx + Math.cos(h) * r, cy + Math.sin(g) * r2, cz + Math.sin(h) * r]) } } M.rosca(1, V, n, m, PEC, CUE, .25, .94) }
  for (const [s, b, c, m, u, r, p] of LADOS) { const X = x => s * x
    M.tubo(5, [[X(.030), 1.446, .078, .0042, .0042, PEC], [X(.033), 1.40, .112, .0042, .0042, PEC], [X(.035), 1.33, .131, .0042, .0042, PEC], [X(.036), 1.318, .132, .0060, .0060, PEC], [X(.036), 1.298, .132, .0060, .0060, PEC]], { n: 6 })
    M.tubo(1, [[X(.150), 1.440, -.012, .050, .056, PEC, b, .5], [X(.172), 1.425, -.012, .062, .066, PEC, b, .75], [X(.184), 1.385, -.012, .062, .066, PEC, b, 1], [X(.190), 1.31, -.013, .058, .063, b, b, 0], [X(.196), 1.22, -.015, .053, .058, b, c, .12], [X(.200), 1.16, -.016, .051, .056, b, c, .42], [X(.201), 1.125, -.015, .051, .056, b, c, .66], [X(.204), 1.06, -.012, .050, .054, b, c, .95], [X(.206), .985, -.008, .048, .051, c, c, 0], [X(.207), .952, -.006, .046, .048, c, c, 0, 1, .85], [X(.207), .945, -.006, .038, .040, c, m, .1, 8], [X(.208), .912, -.004, .036, .038, c, m, .2, 8]], { n: 12, tapa: .25 })
    M.bola(0, X(.209), .858, .004, .023, .052, .037, m, { n: 10, m: 7 }); M.bola(0, X(.196), .872, .038, .012, .030, .014, m, { n: 7, m: 5 })
    M.tubo(3, [[X(.080), .985, .000, .078, .098, CAD, u, .15], [X(.086), .92, .000, .088, .104, CAD, u, .55, 3, .82], [X(.092), .84, .002, .086, .098, u, u, 0], [X(.095), .72, .003, .077, .087, u, r, .03], [X(.097), .60, .005, .069, .078, u, r, .15], [X(.098), .53, .006, .066, .074, u, r, .42], [X(.098), .48, .005, .066, .073, u, r, .64], [X(.099), .40, .000, .065, .072, u, r, .95], [X(.100), .27, -.004, .060, .068, r, r, 0], [X(.100), .165, -.008, .056, .064, r, r, 0, 3, .9], [X(.100), .128, -.008, .059, .067, r, p, .1], [X(.100), .108, -.008, .056, .063, r, p, .2, 3, .7]], { n: 14, tapa: .12 })
    M.tubo(4, [[X(.100), .050, -.082, .030, .034, p], [X(.100), .058, -.066, .041, .044, p], [X(.100), .066, -.020, .046, .052, p], [X(.101), .060, .035, .048, .046, p], [X(.103), .048, .090, .051, .034, p], [X(.104), .042, .135, .048, .028, p], [X(.104), .038, .165, .036, .020, p]], { n: 12, eje: 'z', tapa: .5 })
    M.tubo(5, [[X(.100), .016, -.092, .034, .014, p], [X(.100), .016, -.070, .045, .016, p], [X(.101), .016, .020, .050, .016, p], [X(.103), .016, .100, .055, .016, p], [X(.104), .018, .158, .046, .015, p], [X(.104), .021, .184, .028, .011, p]], { n: 12, eje: 'z', pot: 3.2, tapa: .4 })
    M.tubo(5, [[X(.100), .113, .030, .024, .004, p], [X(.101), .099, .058, .024, .004, p], [X(.102), .084, .084, .022, .004, p]], { n: 8, eje: 'z', pot: 3, tapa: .2 })
    M.bola(0, X(.083), 1.652, -.002, .011, .026, .017, CAB, { n: 7, m: 5, tono: .93 })
    M.bola(6, X(.035), 1.678, .089, .0335, .0235, .017, CAB, { n: 14, m: 8, f: (x, y, z) => [x, y, z - (s * x + .035) ** 2 * 5.5] })
    M.tubo(6, [[X(.066), 1.683, .073, .0035, .0055, CAB], [X(.080), 1.681, .040, .0035, .0050, CAB], [X(.0862), 1.676, .000, .0035, .0045, CAB]], { n: 6, eje: 'z' }) }
  M.bola(6, 0, 1.684, .103, .012, .0045, .005, CAB, { n: 7, m: 4 })
  M.tubo(0, [[0, 1.455, -.012, .052, .052, PEC, CUE, .5], [0, 1.50, -.010, .049, .050, CUE, CAB, .2, 0, .78], [0, 1.56, -.004, .050, .054, CUE, CAB, .8, 0, .72]], { n: 12, tapa: .2 })
  M.bola(0, 0, 1.652, .010, .0815, .114, .099, CAB, { n: 20, m: 14, f: (x, y, z) => { const q = Math.max(0, -y / .114); return [x * (1 - .26 * q * q), y, z * (1 - .10 * q * q) + (z > 0 ? .010 * q : -.006 * q)] } })
  M.bola(0, 0, 1.645, .110, .0125, .020, .013, CAB, { n: 8, m: 6 }); M.bola(10, 0, 1.600, .1015, .021, .0042, .006, CAB, { n: 9, m: 5 })
  M.bola(7, 0, 1.662, -.010, .0866, .098, .0998, CAB, { n: 18, m: 10, f: (x, y, z) => [x, y < -.045 ? -.045 + (y + .045) * .35 : y, Math.min(z, .055)] })
  M.tubo(2, [[0, 1.690, .002, .0905, .1050, CAB, CAB, 0, 9, .8], [0, 1.694, .002, .1000, .1145, CAB, CAB, 0, 9], [0, 1.715, .001, .1030, .1175, CAB, CAB, 0, 9], [0, 1.738, 0, .1010, .1150, CAB, CAB, 0, 9], [0, 1.744, 0, .0945, .1080, CAB, CAB, 0, 9, .7], [0, 1.748, 0, .0960, .1090, CAB], [0, 1.766, -.002, .0915, .1035, CAB], [0, 1.786, -.005, .0790, .0890, CAB], [0, 1.802, -.008, .0570, .0645, CAB], [0, 1.811, -.010, .0300, .0340, CAB]], { n: 20, tapa: .12 })
  M.tubo(5, [[-.208, .825, .010, .012, .012, PAN], [-.210, .775, .012, .060, .004, PAN], [-.206, .700, .010, .095, .004, PAN], [-.212, .620, .014, .105, .004, PAN]], { n: 10, tapa: 0 })
  return M.fin(T)
}
function hazAuto(T) {
  const M = hoja(), A = (z, w, a, b, c, t) => [0, (a + b) / 2, z, w, (b - a) / 2, 0, 0, 0, c, t]
  M.tubo(1, [A(-2.14, .66, .42, .72), A(-2.10, .80, .33, .84), A(-1.80, .88, .26, .92), A(-1.10, .91, .23, .93), A(-.2, .915, .22, .91), A(.7, .91, .22, .89), A(1.35, .895, .23, .83), A(1.80, .85, .26, .76), A(2.08, .76, .31, .68), A(2.16, .62, .37, .61)], { n: 28, eje: 'z', pot: 3.6, tapa: .12 })
  M.tubo(6, [A(-1.62, .60, .84, .93), A(-1.15, .70, .84, 1.20), A(-.60, .73, .84, 1.335), A(0, .73, .84, 1.345), A(.42, .71, .84, 1.265), A(.86, .68, .82, 1.02), A(1.10, .64, .80, .88)], { n: 24, eje: 'z', pot: 3, tapa: .1 })
  M.tubo(1, [A(-1.08, .60, 1.14, 1.215), A(-.62, .655, 1.25, 1.352), A(0, .66, 1.26, 1.362), A(.36, .62, 1.20, 1.292)], { n: 20, eje: 'z', pot: 3, tapa: .1 }) // techo
  for (const s of [1, -1]) { M.tubo(1, [[s * .69, 1.09, .34, .02, .22, 0], [s * .69, 1.09, .39, .02, .20, 0]], { n: 8, eje: 'z', pot: 3, tapa: .1 }); M.bola(1, s * .97, .95, .62, .085, .055, .06, 0, { n: 10, m: 6 }); M.tubo(6, [A(-1.7, .02, .30, .36), A(1.6, .02, .30, .36)].map(q => { q[0] = s * .905; return q }), { n: 6, eje: 'z', tapa: 0 })
    for (const z of [-1.34, 1.36]) M.tubo(6, [[s * .80, .36, z - .40, .115, .10, 0], [s * .80, .46, z - .30, .118, .24, 0], [s * .80, .50, z, .120, .28, 0], [s * .80, .46, z + .30, .118, .24, 0], [s * .80, .36, z + .40, .115, .10, 0]], { n: 10, eje: 'z', pot: 2.6, tapa: .1 }) }
  M.tubo(6, [A(2.02, .50, .30, .42), A(2.185, .46, .32, .42)], { n: 12, eje: 'z', pot: 4, tapa: .1 }); M.tubo(6, [A(-2.17, .60, .30, .42), A(-2.0, .62, .28, .42)], { n: 12, eje: 'z', pot: 4, tapa: .1 })
  ;[[1, 1.36], [-1, 1.36], [1, -1.34], [-1, -1.34]].forEach(([s, z], i) => M.rueda(s * .80, .335, z, .335, .23, i + 1))
  const L = hoja(); for (const s of [1, -1]) { L.tubo(0, [[s * .60, .60, 2.045, .15, .052, 0], [s * .585, .60, 2.115, .13, .042, 0]], { n: 10, eje: 'z', pot: 3, tapa: .1 }); L.tubo(1, [[s * .60, .72, -2.145, .19, .038, 0], [s * .61, .72, -2.06, .20, .045, 0]], { n: 10, eje: 'z', pot: 3, tapa: .1 }) }
  return { c: M.fin(T), l: L.fin(T) }
}
// ---- poses: cada una suma su parte y el resultado es la mezcla. Angulos en radianes; x positivo lleva el hueso hacia atras.
const PO = new Float32Array(HUESOS.length * 3), RZ = new Float32Array(4); let pw = 1
const p_ = (h, x, y = 0, z = 0) => { h *= 3; PO[h] += x * pw; PO[h + 1] += y * pw; PO[h + 2] += z * pw }, r_ = (x, y, z = 0, a = 0) => { RZ[0] += x * pw; RZ[1] += y * pw; RZ[2] += z * pw; RZ[3] += a * pw }
const POSES = {
  quieto(t) { const s = Math.sin(t * 1.6), l = Math.sin(t * .47); p_(TOR, .015); p_(PEC, s * .014 - .01); p_(CAD, 0, 0, l * .016); r_(l * .008, 0); p_(CAB, .02 + Math.sin(t * .23) * .03, Math.sin(t * .31) * .16); for (const [g, b, c, , u, r] of LADOS) { p_(u, -.02, 0, -l * .016 + g * .035); p_(r, .04); p_(b, .03 - s * .012, 0, g * (.075 + s * .008)); p_(c, -.20) } },
  andar(f, k, run) { const s = Math.sin(f), am = .39 + .27 * run; p_(CAD, .03 * run, s * .10, Math.cos(f) * .035 * (1 - run)); p_(TOR, .035 + .15 * run); p_(PEC, .02, -s * .19); p_(CAB, -.03 - .12 * run, s * .08); r_(0, -.93 * (1 - Math.cos(am * s)) * (1 - run) + run * (.050 * Math.abs(s) - .055))
    for (const [g, b, c, , u, r, p] of LADOS) { const q = s * g, fa = g > 0 ? f : f + Math.PI, d = Math.max(0, Math.sin(fa + 2.1)), mu = -q * am - .10 * run, ro = d * (1.0 + .75 * run) + .07 + .12 * run; p_(u, mu, 0, g * .015); p_(r, ro); p_(p, cl(-(mu + ro) * .55 + (q < 0 ? -q * .25 : 0), -.35, .55)); p_(b, q * (.40 + .46 * run) + .02, 0, g * (.085 + .07 * run)); p_(c, -.24 - 1.12 * run - Math.max(0, -q) * .26) } },
  saltar(t, vy) { const u = cl(vy / 4, -1, 1); p_(TOR, .10 - .08 * u); p_(CAB, -.08); for (const [g, b, c, , m, r, p] of LADOS) { p_(m, g > 0 ? -.85 - .15 * u : -.10 + .15 * u, 0, g * .06); p_(r, g > 0 ? 1.15 : .75); p_(p, .30); p_(b, -.35, 0, g * (.85 + .25 * u)); p_(c, -.75) } },
  volar(t, mv) { const o = Math.sin(t * 1.3) * .04; p_(CAD, 1.28 * mv + .04); p_(CAB, -.80 * mv + .05); r_(0, .10 * mv + o * (1 - mv)); for (const [g, b, c, , m, r, p] of LADOS) { p_(m, .05 + Math.sin(t * 2 + g) * .05, 0, g * .05); p_(r, .10 + .22 * (1 - mv) * (g > 0 ? 1 : .3)); p_(p, .55); p_(b, g > 0 ? -2.9 * mv - .05 : -.05 * mv, 0, g * (.42 * (1 - mv) + .10)); p_(c, -.12 - .20 * (1 - mv)) } },
  nadar(t, mv) { const a = t * (2.2 + 2.6 * mv); p_(CAD, 1.34 * mv); p_(CAB, -.62 * mv); p_(PEC, 0, Math.sin(a) * .24 * mv); r_(0, .30 * mv - .10 + Math.sin(t * 1.8) * .03); for (const [g, b, c, , m, r, p] of LADOS) { const q = a + (g > 0 ? 0 : Math.PI); p_(m, Math.sin(a * 2 + g * 1.57) * (.16 + .14 * mv) - .10); p_(r, .16 + .15 * Math.max(0, Math.sin(a * 2 + g))); p_(p, .60); p_(b, -(q % TAU) * mv - (.55 + .20 * Math.sin(t * 2.4)) * (1 - mv), 0, g * (.75 * (1 - mv) + .12)); p_(c, -.25 - .45 * (1 - mv)) } },
  manejar(t, giro) { p_(TOR, -.16); p_(CAB, .10, giro * .35); for (const [g, b, c, , m, r, p] of LADOS) { p_(m, -1.42, 0, g * .10); p_(r, 1.02); p_(p, .10); p_(b, -.98 - g * giro * .30, 0, -g * .06); p_(c, -.62) } },
  sentado(t) { const s = Math.sin(t * 1.5) * .012; p_(TOR, -.04); p_(PEC, s); p_(CAB, .04, Math.sin(t * .3) * .15); r_(0, -.44); for (const [g, b, c, , m, r] of LADOS) { p_(m, -1.52, 0, g * .08); p_(r, 1.50); p_(b, -.42, 0, g * .05); p_(c, -.80) } },
  baile1(b) { const s = Math.sin(b * Math.PI / 2), c2 = Math.cos(b * Math.PI / 2), g0 = Math.abs(Math.sin(b * Math.PI)); r_(s * .17, -.035 - .03 * g0); p_(CAD, 0, s * .12, -c2 * .05); p_(TOR, .05, -s * .16); p_(CAB, .10 * g0, s * .20); for (const [g, b_, c, , m, r, p] of LADOS) { const l = Math.max(0, Math.sin(b * Math.PI) * g * Math.sign(c2)); p_(m, -.20 - .30 * l, 0, g * .07 - s * .16); p_(r, .42 + .55 * l); p_(p, -.18); p_(b_, -.35 + Math.sin(b * Math.PI + (g > 0 ? 0 : Math.PI)) * .42, 0, g * .24); p_(c, -1.35) } },
  baile2(b) { const s = Math.sin(b * Math.PI), g0 = Math.abs(Math.cos(b * Math.PI)); r_(0, -.05 * g0 - .01); p_(CAD, 0, 0, s * .05); p_(TOR, -.03, 0, -s * .10); p_(CAB, -.12 + .14 * g0, 0, s * .06); for (const [g, b_, c, , m, r] of LADOS) { p_(m, -.26 * g0, 0, g * .10 - s * .05); p_(r, .52 * g0 + .04); p_(b_, -.18, 0, g * (2.62 + .10 * g0) + s * .26); p_(c, -.16, 0, s * .22) } },
  baile3(b) { const s = Math.sin(b * TAU), l = Math.sin(b * Math.PI); r_(l * .05, -.20 - .025 * s, -.10); p_(CAD, .42 + .26 * s, l * .16, l * .10); p_(TOR, .22 - .24 * s); p_(PEC, .14); p_(CAB, -.62 + .10 * s, -l * .22); for (const [g, b_, c, , m, r, p] of LADOS) { p_(m, -1.12 - .22 * s, 0, g * .26 - l * .08); p_(r, 1.26); p_(p, -.52); p_(b_, -.82, 0, g * .22); p_(c, -.42) } },
  baile4(b) { const k = Math.floor(b), e = sua(0, .22, b - k), q = (l, i) => { const a = l[((k + i) % 4 + 4) % 4], c = l[((k + i + 1) % 4 + 4) % 4]; return a + (c - a) * e }; r_(0, -.02); p_(TOR, 0, q([-.5, 0, .5, 0], 0)); p_(CAB, 0, q([.6, 0, -.6, 0], 0)); for (const [g, b_, c, , m, r] of LADOS) { const i = g > 0 ? 0 : 2; p_(m, -.10, 0, g * .05); p_(r, .20); p_(b_, q([0, -1.5, -1.5, 0], i), 0, g * q([.15, .15, 1.0, 1.35], i)); p_(c, q([-1.57, 0, -1.57, -.6], i)) } },
  baile5(b) { const m8 = Math.sin(b * Math.PI / 8), pa = b * TAU; r_(m8 * .42, -.03 - .015 * Math.abs(Math.sin(pa)), Math.cos(b * Math.PI / 4) * .10, m8 * 1.15); p_(TOR, .02); p_(PEC, -.06, m8 * -.18); p_(CAB, .02, -m8 * .45); for (const [g, b_, c, m_, m, r, p] of LADOS) { const l = Math.max(0, Math.sin(pa + (g > 0 ? 0 : Math.PI))); p_(m, -.12 - .26 * l, 0, g * .03); p_(r, .24 + .50 * l); p_(p, -.10 + .20 * l); if (g > 0) { p_(b_, .30, 0, .72); p_(c, -.62, 0, -1.55) } else { p_(b_, -.42 + Math.sin(b * Math.PI) * .20, 0, -2.42 + Math.cos(b * Math.PI) * .22); p_(c, -.42 + Math.cos(b * Math.PI) * .22, 0, Math.sin(b * Math.PI) * .30); p_(m_, Math.sin(b * Math.PI) * .5) } } p_(PAN, Math.sin(b * Math.PI) * .7, 0, 2.2 + Math.cos(b * Math.PI) * .6) },
  baile6(b) { const a = Math.abs(Math.sin(b * Math.PI)), d = 1 - a; r_(0, .17 * a - .06 * d); p_(TOR, .06 * d); p_(CAB, .16 * d - .06); for (const [g, b_, c, , m, r, p] of LADOS) { p_(m, -.36 * d - .10 * a, 0, g * .08); p_(r, .72 * d + .22 * a); p_(p, -.36 * d + .45 * a); if (g > 0) { p_(b_, -.30, 0, .35); p_(c, -1.35) } else { p_(b_, -.35 + .30 * d, 0, -2.75); p_(c, -.30 - .95 * d) } } }
}
export function taller(T) {
  let cuerpo = null, coche = null, mat = null, matA = null, matL = null, inv = null, invA = null, blob = null; const col = new T.Color(), gris = new T.Color(), sobra = [], sobraA = []
  const pal = l => l.map(([c, k = 1]) => { col.set(c); return [col.r * k, col.g * k, col.b * k] })
  const tine = (a, d, P) => { const v = a.array; for (let i = 0; i < d.G.length; i++) { const c = P[d.G[i]], k = d.K[i]; v[i * 3] = c[0] * k; v[i * 3 + 1] = c[1] * k; v[i * 3 + 2] = c[2] * k } a.needsUpdate = true }
  const copia = d => { const g = new T.BufferGeometry(); for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) g.setAttribute(k, d.g.attributes[k]); g.setIndex(d.g.index); g.setAttribute('color', new T.BufferAttribute(new Float32Array(d.G.length * 3), 3)); return g }
  function persona(c) {
    if (!cuerpo) { cuerpo = hazCuerpo(T); mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0 }); inv = HUESOS.map(h => new T.Matrix4().makeTranslation(-h[2], -h[3], -h[4])) }
    let o = sobra.pop(); if (!o) {
      const h = HUESOS.map(q => { const b = new T.Bone(); b.name = q[0]; return b }); HUESOS.forEach((q, i) => { const p = HUESOS[q[1]]; if (p) { h[q[1]].add(h[i]); h[i].position.set(q[2] - p[2], q[3] - p[3], q[4] - p[4]) } else h[i].position.set(q[2], q[3], q[4]) }); h[CAD].rotation.order = 'YXZ'; h[PAN].scale.setScalar(1e-4)
      const m = new T.SkinnedMesh(copia(cuerpo), mat); m.add(h[0]); m.bind(new T.Skeleton(h, inv), new T.Matrix4()); m.boundingSphere = new T.Sphere(new T.Vector3(0, .95, 0), 1.7); m.raycast = () => {}
      o = new T.Group(); o.add(m); const w = new Float32Array(12); w[0] = 1; let sal = 0, pan = 0, vs = 0
      o.pinta = q => tine(m.geometry.attributes.color, cuerpo, pal([[q.piel ?? PIELES[1]], [q.ropa], [q.gorro], [q.pantalon ?? 0x2b3140], [q.zapatilla ?? 0x8b9099], [0xe6e3da], [0x0d0f12], [q.pelo ?? PELOS[0]], [q.ropa, .66], [q.gorro, .74], [q.piel ?? PIELES[1], .45]]))
      // e = { vel, estado, fase, aire, baile, giro, vy, t, pulso, saluda }
      o.paso = (dt, e) => {
        const v = e.vel || 0, es = e.estado | 0, t = e.t || 0, k = 1 - Math.exp(-dt * 9), aire = e.aire && es < 3 ? 3 : es; vs += (v - vs) * k
        const mete = (i, x) => { w[i] += (x - w[i]) * k; if (w[i] < .002) w[i] = 0 }
        for (let i = 3; i < 9; i++) if (i !== 7) mete(i, aire === i ? 1 : 0); mete(1, aire === 7 && e.baile ? 1 : 0); if (e.baile) w[11] = e.baile; let li = 1; for (const i of [1, 3, 4, 5, 6, 8]) li -= w[i]; li = cl(li, 0, 1); const an = sua(.10, 1.3, vs), run = sua(2.3, 4.8, vs)
        PO.fill(0); RZ.fill(0); const mv = cl(vs / 2.4, 0, 1)
        if (li * (1 - an) > .002) { pw = li * (1 - an); POSES.quieto(t) } if (li * an > .002) { pw = li * an; POSES.andar(e.fase || 0, 1, run) }
        if (w[1]) { pw = w[1]; POSES['baile' + cl(w[11] | 0, 1, 6)](e.pulso || 0) } if (w[3]) { pw = w[3]; POSES.saltar(t, e.vy || 0) } if (w[4]) { pw = w[4]; POSES.volar(t, mv) } if (w[5]) { pw = w[5]; POSES.nadar(t, mv) } if (w[6]) { pw = w[6]; POSES.manejar(t, e.giro || 0) } if (w[8]) { pw = w[8]; POSES.sentado(t) }
        sal += ((e.saluda ? 1 : 0) - sal) * (1 - Math.exp(-dt * 12)); if (sal > .004) { for (const h_ of [BD, CD, MD]) for (let i = 0; i < 3; i++) PO[h_ * 3 + i] *= 1 - sal; pw = sal; p_(BD, -.20, 0, -2.35); p_(CD, -.12, 0, -.20 + Math.sin(t * 11) * .48); p_(CAB, 0, 0, .06) }
        for (let i = 0; i < h.length; i++) h[i].rotation.set(PO[i * 3], PO[i * 3 + 1], PO[i * 3 + 2], i ? 'XYZ' : 'YXZ')
        h[CAD].rotation.y += RZ[3]; h[CAD].position.set(RZ[0], .95 + RZ[1], RZ[2]); const pa = w[1] && w[11] === 5 ? w[1] : 0; if (pa !== pan) { pan = pa; h[PAN].scale.setScalar(Math.max(1e-4, pa)) } }
      o.guarda = () => { o.removeFromParent(); w.fill(0); w[0] = 1; sal = vs = 0; if (sobra.length < 12) sobra.push(o); else m.geometry.dispose() } }
    o.pinta(c); o.paso(1, { t: 0 }); return o }
  function auto(c) {
    if (!coche) { coche = hazAuto(T); matA = new T.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .25 }); matL = new T.MeshBasicMaterial({ vertexColors: true }); invA = [[0, 0, 0], [.80, .335, 1.36], [-.80, .335, 1.36], [.80, .335, -1.34], [-.80, .335, -1.34]] }
    let o = sobraA.pop(); if (!o) { const h = invA.map((q, i) => { const b = new T.Bone(); b.position.set(...q); b.rotation.order = 'YXZ'; return b }), m = new T.SkinnedMesh(copia(coche.c), matA); for (const b of h) m.add(b); m.bind(new T.Skeleton(h, invA.map(q => new T.Matrix4().makeTranslation(-q[0], -q[1], -q[2]))), new T.Matrix4()); m.boundingSphere = new T.Sphere(new T.Vector3(0, .7, 0), 2.9); m.raycast = () => {}
      const lg = copia(coche.l), l = new T.Mesh(lg, matL); lg.deleteAttribute('skinIndex'); lg.deleteAttribute('skinWeight'); l.raycast = () => {}; tine(lg.attributes.color, coche.l, [[2.6, 2.5, 2.2], [1.8, .05, .06]]); o = new T.Group(); o.add(m, l); let r = 0
      o.pinta = q => tine(m.geometry.attributes.color, coche.c, pal([[0xffffff], [q], [q], [q], [q], [0xb9bec6], [0x0c0e12], [q], [q, .6], [q, .7], [0x222222]]))
      o.paso = (dt, e) => { r = (r + (e.v || 0) * dt / .335) % TAU; for (let i = 1; i < 5; i++) h[i].rotation.set(r, i < 3 ? e.giro || 0 : 0, 0) }
      o.guarda = () => { o.removeFromParent(); if (sobraA.length < 10) sobraA.push(o) } }
    o.pinta(c); o.paso(0, {}); return o }
  function sombra() { if (!blob) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.45, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); blob = { g: new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), t: new T.CanvasTexture(c) } } const m = new T.Mesh(blob.g, new T.MeshBasicMaterial({ map: blob.t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })); m.renderOrder = 3; m.userData.sombra = 1; m.raycast = () => {}; return m }
  return { persona, auto, sombra }
}
