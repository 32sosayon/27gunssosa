// Rueda rápida: mantén Q (o ábrela desde el teléfono). El tiempo va lento mientras está abierta.
export function crearRueda32(opciones) {
  let caja = null
  const cerrar = () => { caja?.remove(); caja = null; window.lento32 = 1 }
  function abrir() {
    if (caja) return; const l = opciones().slice(0, 10); window.lento32 = .2
    caja = document.createElement('div'); caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-label', 'Rueda rápida')
    caja.style.cssText = 'position:fixed;inset:0;z-index:40;background:radial-gradient(circle,rgba(0,0,0,.25),rgba(0,0,0,.6));font:700 13px system-ui;touch-action:none'
    const boton = (n, x, y, f, activo) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.style.cssText = `position:absolute;left:calc(50% + ${x}vmin);top:calc(50% + ${y}vmin);transform:translate(-50%,-50%);width:19vmin;height:19vmin;max-width:118px;max-height:118px;border-radius:50%;border:2px solid ${activo ? '#ffd23e' : '#ffffff55'};background:#101218e6;color:#fff;font:inherit;padding:4px;cursor:pointer`; b.onclick = () => { cerrar(); f() }; caja.append(b) }
    l.forEach(([n, f, activo], i) => { const a = i / l.length * 6.283; boton(n, Math.sin(a) * 34, -Math.cos(a) * 34, f, activo) })
    boton('Cerrar', 0, 0, () => { }); document.body.append(caja)
  }
  addEventListener('keydown', e => { if (e.code === 'Escape' && caja) cerrar() })
  return { abrir, cerrar, get abierta() { return !!caja } }
}
