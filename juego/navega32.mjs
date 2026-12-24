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
