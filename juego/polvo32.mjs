// Sólo uniforme de material del auto virtual: no altera color/pintura persistida.
const unidos=new WeakMap();
const colorAnchor='#include <color_fragment>',roughAnchor='#include <roughnessmap_fragment>';
export function instalarPolvoAuto32(m){
 if(!m||typeof m.onBeforeCompile!=='function')return null;if(unidos.has(m))return unidos.get(m);
 const u={value:0},antes=m.onBeforeCompile,cache=m.customProgramCacheKey?.bind(m);
 const api={uniform:u,aplicar(v){u.value=Number.isFinite(v)?Math.max(0,Math.min(.24,v)):0}};
 m.onBeforeCompile=function(s,r){antes.call(this,s,r);if(!s.fragmentShader.includes(colorAnchor)||!s.fragmentShader.includes(roughAnchor))return;
  s.uniforms.uPolvoAuto32=u;s.fragmentShader='uniform float uPolvoAuto32;\n'+s.fragmentShader
  .replace(colorAnchor,colorAnchor+'\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.29,.23),uPolvoAuto32);')
  .replace(roughAnchor,roughAnchor+'\nroughnessFactor=mix(roughnessFactor,.72,uPolvoAuto32);')
 };
 m.customProgramCacheKey=()=> (cache?.()||'')+'|polvo32-v1';m.needsUpdate=true;unidos.set(m,api);return api
}
