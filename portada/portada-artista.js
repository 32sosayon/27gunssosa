// Portada de 27gunssosa: la radio del auto en la bencinera, de madrugada. Girar la perilla cambia de tema (videos reales de la pagina).
const temas = [...document.querySelectorAll('a.clip[data-clip]')].map(a => ({ id: a.dataset.clip, t: a.dataset.title, u: a.href }))
const css = document.createElement('style'); css.textContent = `
.rd{min-height:100svh;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:3.2svh;padding:18px;box-sizing:border-box;background:repeating-linear-gradient(115deg,#0a0d0a 0 38px,#0d110c 38px 76px);color:#eaff68;font-family:ui-monospace,Menlo,monospace}
.rd h1{margin:0;font:900 clamp(34px,11vw,92px) ui-monospace,monospace;letter-spacing:-.04em;transform:skewX(-9deg);color:#111;background:#f2c200;padding:2px 18px;border:4px solid #111;box-shadow:8px 8px 0 #1fa35a}
.rd .pan{width:min(640px,100%);aspect-ratio:16/9;border:10px solid #23271f;border-radius:6px;background:#000 center/cover;position:relative;box-shadow:0 0 0 3px #000,0 0 46px #eaff6830}
.rd .pan::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(transparent 0 2px,#0006 2px 4px)}
.rd .nom{width:min(640px,100%);background:#1c2b12;border:2px inset #56702f;padding:9px 12px;box-sizing:border-box;font-size:clamp(15px,4.4vw,22px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 0 8px #eaff68}
.rd .fila{display:flex;align-items:center;gap:18px}
.rd .perilla{width:112px;height:112px;border-radius:50%;border:0;cursor:grab;touch-action:none;background:repeating-conic-gradient(#555 0 6deg,#2b2b2b 6deg 12deg);box-shadow:inset 0 0 0 16px #161616,0 8px 18px #000;position:relative}
.rd .perilla::after{content:"";position:absolute;left:52px;top:19px;width:8px;height:30px;border-radius:4px;background:#f2c200}
.rd a{color:#111;background:#eaff68;font:900 15px ui-monospace,monospace;text-decoration:none;padding:13px 16px;border-bottom:5px solid #7d8a2f;border-radius:4px}
.rd small{opacity:.7}`
document.head.append(css)
const s = document.createElement('section'); s.className = 'rd'; s.setAttribute('aria-label', 'Radio de 27gunssosa')
s.innerHTML = `<h1>27GUNSSOSA</h1><div class="pan"></div><div class="nom" role="status"></div><div class="fila"><a href="juego/index.html">JUGAR</a><button type="button" class="perilla" aria-label="Cambiar de tema"></button><a class="ver" target="_blank" rel="noopener">VER</a></div><small>gira la perilla</small>`
document.body.prepend(s)
const pan = s.querySelector('.pan'), nom = s.querySelector('.nom'), k = s.querySelector('.perilla'), ver = s.querySelector('.ver')
let i = 0, giro = 0, de = null, movido = 0
const pon = () => { const t = temas[i]; if (!t) { nom.textContent = '27 MADRUGADA'; ver.hidden = true; return } pan.style.backgroundImage = `url(https://i.ytimg.com/vi/${t.id}/hqdefault.jpg)`; nom.textContent = `${(88 + i * .7).toFixed(1)} FM · ${t.t}`; ver.href = t.u }
const paso = d => { if (!temas.length) return; i = (i + d + temas.length) % temas.length; giro += d * 40; k.style.transform = `rotate(${giro}deg)`; pon() }
const ang = e => { const r = k.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 57.3 }
k.onpointerdown = e => { de = ang(e); movido = 0; k.setPointerCapture(e.pointerId) }
k.onpointermove = e => { if (de === null) return; let d = ang(e) - de; d = (d + 540) % 360 - 180; if (Math.abs(d) > 30) { paso(Math.sign(d)); de = ang(e); movido = 1 } }
k.onpointerup = k.onpointercancel = () => de = null
k.onclick = () => { if (!movido) paso(1); movido = 0 }
pon()
