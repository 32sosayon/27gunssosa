// rayos32.mjs · Rayos de sol entre edificios para el motor común (modo real). Candidato, 23 dic 2026.
// Usa el color y la profundidad que el juego ya dibuja (rt y rt.depthTexture): desde cada punto camina hacia el sol en
// pantalla y suma solo lo que es cielo. Media resolución. Sin red ni archivos. Si el sol queda detrás o es de noche, no hace nada.
export function crearRayos32(T) {
  const rR = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false })
  const m = new T.ShaderMaterial({ depthTest: false, depthWrite: false,
    uniforms: { tC: { value: null }, tD: { value: null }, uS: { value: new T.Vector2(.5, .8) }, uSo: { value: new T.Vector3(1, 1, 1) } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D tC,tD;uniform vec2 uS;uniform vec3 uSo;varying vec2 v;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 d=(v-uS)*.94/40.,u=v-d*h(gl_FragCoord.xy);float k=1.;vec3 s=vec3(0.);
for(int i=0;i<40;i++){u-=d;vec2 c=clamp(u,0.,1.);float cie=step(.99995,texture2D(tD,c).r);s+=min(texture2D(tC,c).rgb,vec3(5.))*cie*k;k*=.96;}
gl_FragColor=vec4(s/40.*uSo,1.);}` })
  const v = new T.Vector3(), f = new T.Vector3()
  return {
    rt: rR,
    talla(W, H) { rR.setSize(Math.max(2, W >> 1), Math.max(2, H >> 1)) },
    // devuelve la fuerza a sumar en la imagen final (0 = nada que dibujar)
    paso(pase, color, prof, cam, L, so) {
      if (!so || so.x + so.y + so.z < .12 || L.y < -.02) return 0
      cam.getWorldDirection(f); if (f.dot(L) <= .05) return 0
      v.copy(cam.position).addScaledVector(L, 100).project(cam)
      const fuera = Math.max(Math.abs(v.x), Math.abs(v.y)), k = 1 - Math.min(1, Math.max(0, (fuera - .9) / .9)); if (k <= 0) return 0
      const n = Math.max(so.x, so.y, so.z, 1e-3)
      m.uniforms.tC.value = color; m.uniforms.tD.value = prof; m.uniforms.uS.value.set(v.x * .5 + .5, v.y * .5 + .5); m.uniforms.uSo.value.set(so.x / n, so.y / n, so.z / n)
      pase(m, rR); return .55 * k * Math.min(1, (L.y + .02) * 6)
    },
    dispose() { rR.dispose(); m.dispose() }
  }
}
