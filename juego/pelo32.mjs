// Pelo: hebras y acabado mate (antes era un casco liso).
export function pelo32(T, raiz) {
  raiz.traverse(o => {
    const m = o.material; if (!o.isMesh || m?.name !== 'Pelo' || m.userData.pelo32) return
    const g = o.geometry, eje = 'y'
    g.computeBoundingBox(); const alto = g.boundingBox.max.y
    m.userData.pelo32 = 1
    const antes = m.onBeforeCompile, clave = m.customProgramCacheKey.bind(m)
    m.roughness = .82; m.metalness = 0; 
    m.onBeforeCompile = (s, r) => {
      antes?.call(m, s, r)
      s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vP = position / ${alto.toFixed(5)};`)
      s.fragmentShader = `varying vec3 vP;
float azar32(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float ruido32(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(azar32(i),azar32(i+vec3(1,0,0)),f.x),mix(azar32(i+vec3(0,1,0)),azar32(i+vec3(1,1,0)),f.x),f.y),mix(mix(azar32(i+vec3(0,0,1)),azar32(i+vec3(1,0,1)),f.x),mix(azar32(i+vec3(0,1,1)),azar32(i+vec3(1,1,1)),f.x),f.y),f.z);}
` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float hebra = ruido32(vP * ${eje === 'y' ? 'vec3(420.,120.,420.)' : 'vec3(420.,420.,120.)'}), mecha = ruido32(vP * 90.);
        float tam = fwidth(vP.x) * 420.; hebra = mix(hebra, .5, smoothstep(.8, 2., tam)); // de lejos no centellea
        diffuseColor.rgb *= .7 + hebra * .5 + mecha * .25;
        diffuseColor.rgb += vec3(.055, .04, .028) * hebra * hebra;`)
    }
    m.customProgramCacheKey = () => clave() + 'pelo32' + eje; m.needsUpdate = true
  })
}
