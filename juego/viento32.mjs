// Viento en la ropa y el pelo: ondula los vertices segun la velocidad, la caida y el clima.
export function crearViento32(T, J) {
  const U = { uT: { value: 0 }, uF: { value: 0 }, uP: { value: 0 } }; let listo = false, px = 0, pz = 0
  const prepara = () => J.obj.traverse(o => {
    if (!o.isSkinnedMesh) return
    o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox, t = new T.Vector3(); b.getSize(t); const eje = t.z > t.y ? 'z' : 'y', alto = t[eje]
    for (const m of [o.material].flat()) {
      // Solo tela de encima y pelo. Piel, gorros, lentes y metal no se mueven: se atravesaban.
      const esPelo = m.name === 'Pelo', tela = /^(Poleron|Estampa|Puno|PunoRaya|Polera|Pantalon)$/.test(m.name)
      if (!esPelo && !tela || m.userData.viento) continue; m.userData.viento = 1
      const antes = m.onBeforeCompile
      m.onBeforeCompile = (s, r) => {
        antes?.call(m, s, r); s.uniforms.uT = U.uT; s.uniforms.uF = esPelo ? U.uP : U.uF
        s.vertexShader = 'uniform float uT;uniform float uF;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
          { float h = (position.${eje} - (${b.min[eje].toFixed(4)})) / ${alto.toFixed(4)};
            float zona = ${esPelo ? 'smoothstep(.955,.99,h) * .002' : '(smoothstep(.42,.5,h) * (1. - smoothstep(.56,.72,h)) + .35 * smoothstep(.56,.66,h) * (1. - smoothstep(.76,.82,h)) + .25 * (1. - smoothstep(.3,.42,h)) * smoothstep(.08,.16,h)) * .003'};
            float onda = sin(uT*13. + h*46. + position.x/${alto.toFixed(4)}*31.) + .5*sin(uT*21. + h*83.);
            transformed += normalize(normal) * (onda + 1.5) / 3. * uF * zona * ${alto.toFixed(4)}; }`) // solo hacia afuera
      }
      const clave = m.customProgramCacheKey.bind(m); m.customProgramCacheKey = () => clave() + 'viento' + esPelo + eje + alto.toFixed(3); m.needsUpdate = true
    }
    listo = true
  })
  return { paso(dt, lluvia = 0, conGorro = false) {
    if (!listo) prepara(); U.uT.value += dt
    const v = Math.hypot(J.pos.x - px, J.pos.z - pz) / Math.max(dt, .001); px = J.pos.x; pz = J.pos.z
    const f = Math.min(1.6, (v < 20 ? v : 0) * .14 + (J.alt > .3 ? Math.abs(J.vy || 0) * .2 : 0) + Math.min(1, lluvia) * .3)
    U.uF.value += (f - U.uF.value) * Math.min(1, dt * 4); U.uP.value = conGorro ? 0 : U.uF.value // bajo un gorro el pelo no flamea
  } }
}
