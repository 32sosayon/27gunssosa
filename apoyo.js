// Lo que el artista publica desde admin.html: aviso y enlaces para ganar plata. Si esta vacio no se muestra nada.
fetch('sitio.json', { cache: 'no-cache' }).then(r => r.json()).then(s => {
  const b = [["apoyo", "Apóyame"], ["tienda", "Mi ropa"], ["shows", "Contrátame"], ["auspicio", "Auspicia"]].filter(([k]) => /^https:\/\//.test(s[k] || ''))
  if (!s.aviso && !b.length) return
  const c = document.createElement('section'); c.style.cssText = 'padding:28px 18px;text-align:center;background:#10150f;color:#fff;font-family:ui-monospace,monospace'
  if (s.aviso) c.append(Object.assign(document.createElement('p'), { textContent: String(s.aviso).slice(0, 200), style: 'font-size:20px;margin:0 0 14px' }))
  for (const [k, t] of b) c.append(Object.assign(document.createElement('a'), { href: s[k], textContent: t, target: '_blank', rel: 'noopener sponsored', style: 'display:inline-block;margin:6px;padding:13px 20px;border-radius:4px;background:#f2c200;color:#111;font-weight:800;text-decoration:none' }))
  const antes = document.querySelector('.rd, .vd'); antes ? antes.after(c) : document.body.prepend(c)
}).catch(() => { })
