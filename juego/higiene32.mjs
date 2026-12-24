// Higiene: baño, manos, dientes, ducha, afeitado, uñas y ropa. Manos, ropa y barba se notan en el personaje.
const DATOS = [ // clave, nombre del estado, segundos de juego para llenarse, por metro caminado
  ['vejiga', 'Ganas de ir al baño', 600, 0], ['manos', 'Manos sucias', 420, 1 / 1500], ['dientes', 'Dientes sin cepillar', 900, 0],
  ['cuerpo', 'Falta de ducha', 1500, 1 / 3000], ['barba', 'Barba', 900, 0], ['unas', 'Uñas largas', 2400, 0], ['ropa', 'Ropa manchada', 3600, 1 / 900]
]
const ACCIONES = [ // botón, segundos que toma, cambios
  ['Ir al baño', 4, { vejiga: 0 }, { manos: .5 }], ['Lavarse las manos', 3, { manos: 0 }], ['Cepillarse los dientes', 5, { dientes: 0 }],
  ['Ducharse', 7, { cuerpo: 0, manos: 0 }], ['Afeitarse', 5, { barba: 0 }], ['Cortarse las uñas', 3, { unas: 0 }], ['Lavar la ropa', 6, { ropa: 0 }]
]
export function crearHigiene32(T, J, num) {
  const clave = 'higiene32.' + num, s = Object.fromEntries(DATOS.map(d => [d[0], 0]))
  try { const g = JSON.parse(localStorage.getItem(clave)) || {}; for (const k in s) if (Number.isFinite(g[k])) s[k] = Math.min(1, Math.max(0, g[k])) } catch { }
  const guardar = () => { try { localStorage.setItem(clave, JSON.stringify(s)) } catch { } }
  const U = { uManos: { value: 0 }, uCuerpo: { value: 0 }, uRopa: { value: 0 }, uBarba: { value: 0 }, uEstilo: { value: 0 }, uCorte: { value: 0 } }
  const est = { barba: 0, pelo: 0 }
  try { Object.assign(est, JSON.parse(localStorage.getItem(clave + '.estilo'))) } catch { }
  const pintar = () => { U.uManos.value = s.manos; U.uCuerpo.value = s.cuerpo; U.uRopa.value = s.ropa; U.uBarba.value = s.barba; U.uEstilo.value = est.barba; U.uCorte.value = est.pelo }
  let px = null, pz = 0, ahorro = 0, ocupado = false

  function viste(raiz) {
    raiz.traverse(o => {
      const m = o.material; if (!o.isMesh || !m || m.userData.higiene) return
      const piel = m.name === 'Piel', pelo = m.name === 'Pelo'; if (!piel && !pelo && !/^(Poleron|Polera|Pantalon|ZapatillaA|ZapatillaB)$/.test(m.name)) return
      m.userData.higiene = 1; const antes = m.onBeforeCompile, llave = m.customProgramCacheKey.bind(m)
      m.onBeforeCompile = (sh, r) => {
        antes?.call(m, sh, r); Object.assign(sh.uniforms, U)
        if (pelo) { sh.vertexShader = 'uniform float uCorte;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          if (position.y > 1.655 && position.z < .12) transformed = mix(transformed, vec3(0., 1.69, .045) + (transformed - vec3(0., 1.69, .045)) * (1. - uCorte * .035), smoothstep(1.66, 1.72, position.y));`); return }
        sh.vertexShader = 'varying vec3 vH;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vH = position;')
        sh.fragmentShader = `varying vec3 vH;uniform float uManos,uCuerpo,uRopa,uBarba,uEstilo;
float azarH(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5453);}
float ruidoH(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(azarH(i),azarH(i+vec3(1,0,0)),f.x),mix(azarH(i+vec3(0,1,0)),azarH(i+vec3(1,1,0)),f.x),f.y),mix(mix(azarH(i+vec3(0,0,1)),azarH(i+vec3(1,0,1)),f.x),mix(azarH(i+vec3(0,1,1)),azarH(i+vec3(1,1,1)),f.x),f.y),f.z);}
` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float mancha = smoothstep(.42, .72, ruidoH(vH * 22.) * .7 + ruidoH(vH * 80.) * .3);
        float sucio = ${piel ? 'max(uManos * (1. - smoothstep(.99, 1.03, vH.y)), uCuerpo * .45)' : 'uRopa'};
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.075, .052, .032), sucio * mancha * .8);
        ${piel ? 'float menton = smoothstep(1.575, 1.595, vH.y) * (1. - smoothstep(1.636, 1.652, vH.y)) * smoothstep(.06, .1, vH.z); if (uEstilo > .5) menton *= (1. - smoothstep(.026, .034, abs(vH.x))) * (uEstilo > 1.5 ? smoothstep(1.618, 1.626, vH.y) : 1.); diffuseColor.rgb *= 1. - uBarba * menton * (.25 + .5 * step(.55, ruidoH(vH * 900.)));' : ''}`)
      }
      m.customProgramCacheKey = () => llave() + 'higiene' + (piel ? 'piel' : pelo ? 'pelo' : 'ropa'); m.needsUpdate = true
    })
    pintar()
  }

  function paso(dt) {
    const d = px === null ? 0 : Math.hypot(J.pos.x - px, J.pos.z - pz); px = J.pos.x; pz = J.pos.z
    for (const [k, , seg, metro] of DATOS) s[k] = Math.min(1, s[k] + dt / seg + (d < 5 ? d * metro : 0))
    pintar(); if ((ahorro += dt) > 5) { ahorro = 0; guardar() }
  }

  function app(q, { el, texto, boton }, re) {
    q.append(texto('Cuida a tu personaje. La suciedad de manos y ropa y la barba se ven en él.', 'mut'))
    for (const [k, n] of DATOS) q.append(el('label', { st: 'display:flex;justify-content:space-between;gap:8px' }, el('span', { textContent: n }), el('progress', { max: 1, value: s[k], 'aria-label': n })))
    const aviso = texto('', 'mut'), fila = el('div', { className: 'fil' })
    for (const [n, seg, pone, suma] of ACCIONES) fila.append(boton(n, () => {
      if (ocupado) return; ocupado = true; aviso.textContent = n + '…'
      setTimeout(() => { ocupado = false; Object.assign(s, pone); for (const k in suma) s[k] = Math.min(1, s[k] + suma[k]); pintar(); guardar(); if (q.isConnected) re() }, seg * 1000)
    }))
    q.append(fila, aviso)
    for (const [t, k, l] of [['Estilo de barba', 'barba', ['Completa', 'Candado', 'Bigote']], ['Corte de pelo', 'pelo', ['Con volumen', 'Corto', 'Muy corto']]]) {
      const f = el('div', { className: 'fil' }); l.forEach((n, i) => f.append(boton(n, () => { est[k] = i; try { localStorage.setItem(clave + '.estilo', JSON.stringify(est)) } catch { } pintar(); re() }, est[k] === i))); q.append(texto(t), f)
    }
  }
  return { viste, paso, app, estado: () => ({ ...s }), pon: v => { Object.assign(s, v); pintar(); guardar() } }
}
