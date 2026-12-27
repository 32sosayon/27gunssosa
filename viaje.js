// Viajar a la otra pagina pilotando: arrastra el avion hasta el otro lado y despega
{
const s = document.createElement('section'); s.setAttribute('aria-label', 'Viajar a la página de LaFnn509')
s.style.cssText = 'position:relative;height:62svh;overflow:hidden;touch-action:none;background:linear-gradient(#0b1a3a,#3a5f9a 62%,#2b2f2b 62%,#14170f);color:#fff;font-family:ui-monospace,monospace;user-select:none;-webkit-user-select:none'
s.innerHTML = `<p style="position:absolute;top:14px;left:0;right:0;text-align:center;margin:0">arrastra el avión para despegar</p><div style="position:absolute;right:5%;top:22%;font:900 20px ui-monospace,monospace">LaFnn509</div><svg viewBox="0 0 100 100" role="button" tabindex="0" aria-label="Volar a la página de LaFnn509" style="position:absolute;width:112px;height:112px;cursor:grab;left:8%;bottom:30%;filter:drop-shadow(0 10px 8px #0008)"><path fill="#e9eef5" d="M8 56h52l-22-30h12l32 30h6q10 2 10 8t-10 7H42L26 86h-9l8-16H12L4 46h8z"/><path fill="#f2c200" d="M12 62h74v4H12z"/></svg>`
document.body.append(s)
const v = s.querySelector('svg'); let de = null, x = 0, y = 0, fue = false
const parte = () => { if (fue) return; fue = true; v.animate([{ transform: `translate(${x}px,${y}px)` }, { transform: `translate(${innerWidth}px,${y - 260}px) rotate(-18deg)` }], { duration: 1100, easing: 'ease-in', fill: 'forwards' }).onfinish = () => location.href = 'https://lafnn509.pages.dev/' }
v.onpointerdown = e => { de = [e.clientX - x, e.clientY - y]; v.setPointerCapture(e.pointerId) }
v.onpointermove = e => { if (!de || fue) return; x = e.clientX - de[0]; y = Math.min(30, e.clientY - de[1]); v.style.transform = `translate(${x}px,${y}px)`; if (x > s.clientWidth * .5) { de = null; parte() } }
v.onpointerup = v.onpointercancel = () => { if (!de) return; de = null; x = y = 0; v.style.transform = '' }
v.onkeydown = e => { if (e.key === 'Enter') parte() }
addEventListener('pageshow', () => { fue = false; x = y = 0; v.style.transform = ''; v.getAnimations().forEach(a => a.cancel()) })
}
