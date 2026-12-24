// Navegador del telefono: la mascota hace la busqueda a la vista y aqui se lee completa. Los sitios propios se abren dentro.
export function appNavegador(T, el, texto, boton, cerrar) {
  let dentro = null
  return function (q, re) {
    q.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding-bottom:10px'
    if (dentro) { q.append(boton('‹ Volver', () => { dentro = null; re() }), el('iframe', { src: dentro, title: dentro, st: 'flex:1;min-height:420px;border:0;border-radius:10px;background:#fff' })); return }
    const i = el('input', { type: 'search', placeholder: 'Qué quieres que busque', 'aria-label': 'Buscar en internet', enterKeyHint: 'search', maxLength: 120 })
    const manda = () => { const v = i.value.trim(); if (!v || !window.pug32) return; window.pug32.busca(v); cerrar() }
    i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') manda() }
    q.append(i, boton(`Que lo busque ${window.mascota32n || 'tu mascota'}`, manda), boton('Buscar en toda la web (pestaña nueva)', () => { const v = i.value.trim(); if (v) window.open('https://duckduckgo.com/?q=' + encodeURIComponent(v), '_blank', 'noopener') }))
    if (window.pug32) q.append(boton(window.pug32.solo ? 'Busca cosas por su cuenta: SÍ' : 'Busca cosas por su cuenta: NO', () => { window.pug32.solo = !window.pug32.solo; re() }, window.pug32.solo))
    const u = window.pug32?.ultimo
    if (u?.lista.length) { q.append(texto('Lo que encontró sobre ' + u.q)); for (const p of u.lista.slice(0, 4)) q.append(el('a', { href: p.url, target: '_blank', rel: 'noopener', textContent: p.titulo, st: 'color:#7ab7ff;font-weight:700' }), texto(p.texto.slice(0, 260) + (p.texto.length > 260 ? '…' : ''), 'mut')) }
    q.append(texto('Sitios'))
    for (const [n, url] of [['32SOSAYON', 'https://32sosayon.com/'], ['Orbe', 'https://32sosayon.com/orbe/'], ['Wikipedia', 'https://es.m.wikipedia.org/']]) q.append(boton(n, () => { dentro = url; re() }))
  }
}

// Garaje y pronostico del lugar donde esta el personaje
export function appGaraje(el, texto, boton, cerrar, lista) { return function (q) { q.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding-bottom:10px'; const v = window.veh32; if (!v) return
  for (const [k, d] of Object.entries(lista)) q.append(boton((v.actual === k ? '✓ ' : '') + d.n, () => { v.elige(k); cerrar() }, v.actual === k)); if (v.actual) q.append(boton('Bajarse', () => { v.elige(null); cerrar() })) } }
export function appClima(texto) { return function (q) { q.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding-bottom:10px'; const t = window.clima32
  if (!t) return q.append(texto('El pronóstico aparece cuando estás en un lugar real. Abre el Mapa y viaja.'))
  const dias = new Map()
  for (const h of t) { const d = new Date(h.time), k = d.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric' }), x = dias.get(k) || { min: 99, max: -99, mm: 0 }; const c = h.data.instant.details.air_temperature; x.min = Math.min(x.min, c); x.max = Math.max(x.max, c); x.mm += (h.data.next_1_hours || h.data.next_6_hours)?.details?.precipitation_amount || 0; dias.set(k, x) }
  for (const [k, x] of [...dias].slice(0, 7)) q.append(texto(`${k}: ${Math.round(x.min)}° a ${Math.round(x.max)}° · ${x.mm > .2 ? 'lluvia ' + x.mm.toFixed(1) + ' mm' : 'sin lluvia'}`))
  q.append(texto('Datos: MET Norway', 'mut')) } }
