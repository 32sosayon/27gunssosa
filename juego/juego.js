import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
const $ = i => document.getElementById(i), V3 = (x, y, z) => new T.Vector3(x, y, z), lerp = T.MathUtils.lerp, cl = T.MathUtils.clamp
const R = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: location.hash === '#foto' })
R.autoClear = false; document.body.prepend(R.domElement)
const S = new T.Scene(), NIEBLA = new T.Color(.012, .034, .037); S.background = NIEBLA; S.fog = new T.FogExp2(NIEBLA, .0125)
const cam = new T.PerspectiveCamera(58, 1, .08, 260), A0 = { alto: 1 }
const texs = {}, TL = new T.TextureLoader(), tex = (n, srgb = true) => texs[n] ??= (() => { const t = TL.load(`./t/${n}`); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t })()

// Reflejo real del suelo mojado: se dibuja la escena en espejo a media resolucion
const espejo = new T.WebGLRenderTarget(512, 288, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), camE = new T.PerspectiveCamera(), matE = new T.Matrix4()
const U = { tE: { value: espejo.texture }, mE: { value: matE }, tC: { value: null }, uE: { value: 1 } }
function sueloMojado(m, seco) {
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U)
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec4 vE;varying vec3 vP;uniform mat4 mE;void main() {').replace('#include <fog_vertex>', '#include <fog_vertex>\nvec4 wp=modelMatrix*vec4(position,1.);vP=wp.xyz;vE=mE*wp;')
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec4 vE;varying vec3 vP;uniform sampler2D tE,tC;uniform float uE;void main() {').replace('#include <fog_fragment>', `
      float ch=texture2D(tC,vP.xz*.045).r;float gr=texture2D(tC,vP.xz*.9).r;float moj=smoothstep(.42,.72,ch)*${seco ? '.45' : '1.'};
      vec3 ojo=normalize(cameraPosition-vP);float fr=pow(1.-clamp(ojo.y,0.,1.),4.);float rug=mix(4.2,.6,moj);
      vec2 q=vE.xy/vE.w+(vec2(gr,texture2D(tC,vP.zx*1.3).r)-.5)*mix(.05,.006,moj);
      vec3 re=textureLod(tE,q,rug).rgb*.5+textureLod(tE,q+vec2(0.,.012*rug),rug+.6).rgb*.3+textureLod(tE,q-vec2(0.,.012*rug),rug+.6).rgb*.2;
      float k=mix(.05+.38*fr,.12+.80*fr,moj)*uE;gl_FragColor.rgb=gl_FragColor.rgb*(1.-.45*moj)*(1.-k*.6)+re*k;
      #include <fog_fragment>`) }
  m.customProgramCacheKey = () => 'mojado' + seco; return m }
const suelos = new T.Group(), muros = new T.Group(); S.add(suelos, muros)
let env, luces = [], esc = 1
const cubo = new T.WebGLCubeRenderTarget(128, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter })

async function mundo() {
  const [j, b] = await Promise.all([fetch('./mundo.json').then(r => r.json()), fetch('./mundo.bin').then(r => r.arrayBuffer())])
  luces = j.luces; esc = j.esc; const lm = TL.load('./luz.png'); lm.channel = 1; lm.minFilter = T.LinearFilter; lm.generateMipmaps = false
  U.tC.value = tex('charcos.jpg', false)
  for (const e of j.mallas) { const d = j.mat[e.m], g = new T.BufferGeometry(), f = (o, n, k) => new T.BufferAttribute(new Float32Array(b, o, n * k), k)
    g.setAttribute('position', f(e.p, e.n, 3)); g.setAttribute('uv', f(e.uv, e.n, 2)); g.setIndex(new T.BufferAttribute(new Uint32Array(b, e.i, e.t), 1))
    const c = new T.Color(...d.c), m = new T.MeshBasicMaterial({ color: c, map: d.map ? tex(d.map + '.jpg') : null })
    if (d.e) m.color.multiplyScalar(d.k === 'emite' ? d.e * .55 : 1)
    else if (e.suelo) { g.setAttribute('uv1', f(e.uv1, e.n, 2)); m.lightMap = lm; const s = sueloMojado(m, e.m !== 'asfalto'), o = m.onBeforeCompile; m.onBeforeCompile = (x, r) => { o(x, r); x.fragmentShader = x.fragmentShader.replace('reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;', 'reflectedLight.indirectDiffuse += lightMapTexel.rgb*lightMapTexel.rgb;') } }
    else { g.setAttribute('color', new T.BufferAttribute(new Uint8Array(b, e.c, e.n * 3), 3, true)); m.vertexColors = true
      if (d.k === 'vidrio') { g.computeVertexNormals(); m.envMap = cubo.texture; m.combine = T.AddOperation; m.reflectivity = .09 }
      m.onBeforeCompile = x => { x.fragmentShader = x.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb*=vColor*vColor;') }; m.customProgramCacheKey = () => 'muro' + d.k }
    const q = new T.Mesh(g, m); q.matrixAutoUpdate = false; (e.suelo ? suelos : muros).add(q) }
  // letreros
  const cartel = (t, w, h, col, fz, bg) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 1024 * h / w | 0; const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height) } g.fillStyle = col; g.font = `900 ${fz * c.height}px Impact,"Arial Black",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 512, c.height / 2, 980); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; return x }
  const pone = (t, w, h, p, ry, col, k, bg, fz = .78) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: cartel(t, w, h, col, fz, bg), transparent: !bg })); m.material.color.setScalar(k); m.position.set(...p); m.rotation.y = ry; S.add(m); return m }
  pone('MADRUGADA', 9, .85, [-5.5, 5.74, -7.6], 0, '#17130a', .5); pone('MADRUGADA', 8, .7, [-4.6, 3.95, -26.84], 0, '#17130a', .5); pone('27', 1.5, .95, [6.5, 5.74, -7.6], 0, '#17130a', .6)
  for (const s of [-1, 1]) { pone('27', 1.6, 1.15, [19.5 + s * .3, 6, -7.6], s * Math.PI / 2, '#17130a', 1); pone('93  1.297', 1.6, .42, [19.5 + s * .3, 4.4, -7.6], s * Math.PI / 2, '#0b1512', 1); pone('24 HORAS', 1.6, .42, [19.5 + s * .3, 3.7, -7.6], s * Math.PI / 2, '#0b1512', 1) }
  'HOTEL'.split('').forEach((l, i) => { for (const s of [-1, 1]) pone(l, 1.25, 1.25, [j.hotel[0] + s * .15, 11.9 - i * 1.42, 7.6], s * Math.PI / 2, '#ff2b3a', 5.5, null, .95) })
  const hz = new T.Mesh(new T.CylinderGeometry(170, 170, 62, 48, 1, true), new T.MeshBasicMaterial({ map: tex('horizonte.jpg').clone(), side: T.BackSide, fog: false, blending: T.AdditiveBlending, depthWrite: false })); hz.material.map.repeat.set(3, 1); hz.material.map.needsUpdate = true; hz.material.color.setScalar(.5); hz.position.y = 22; S.add(hz)
}
// luces vivas solo para personaje y auto (el mundo ya trae la suya calculada)
const amb = new T.HemisphereLight(0x3c6a68, 0x1c2422, .8), vivas = Array.from({ length: 4 }, () => { const l = new T.PointLight(0xffffff, 0, 26, 1.7); S.add(l); return l }); S.add(amb)
function iluminar(p) { const o = luces.map(l => [l, (l[0] - p.x) ** 2 + (l[1] - p.y) ** 2 + (l[2] - p.z) ** 2]).sort((a, b) => a[1] - b[1]); vivas.forEach((v, i) => { const l = o[i][0]; v.position.set(l[0], l[1] - .3, l[2]); v.color.setRGB(l[4], l[5], l[6]); v.intensity = 13 * l[3] * cl(1.4 - Math.sqrt(o[i][1]) / 22, 0, 1) }); return o[0][0] }
// sombra: la propia figura aplastada contra el suelo desde la luz mas cercana
const uS = { value: V3(0, 5, 0) }
const mSombra = () => { const m = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .34, depthWrite: false, stencilWrite: true, stencilFunc: T.EqualStencilFunc, stencilRef: 0, stencilZPass: T.IncrementStencilOp, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); m.onBeforeCompile = s => { s.uniforms.uS = uS; s.vertexShader = s.vertexShader.replace('void main() {', 'uniform vec3 uS;void main() {').replace('#include <project_vertex>', 'vec4 wq=modelMatrix*vec4(transformed,1.);vec3 dl=wq.xyz-uS;float su=wq.z<-5.?.022:.02;wq.xyz=uS+dl*((uS.y-su)/max(.05,uS.y-wq.y));vec4 mvPosition=viewMatrix*wq;gl_Position=projectionMatrix*mvPosition;') }; return m }

const J = { pos: V3(-1.5, 0, -11.6), vel: V3(), dir: Math.PI, fase: 0, enAuto: false, obj: new T.Group(), h: {} }, C = { pos: V3(3.1, 0, -9.2), dir: 2.75, v: 0, giro: 0, obj: new T.Group(), ruedas: [] }
S.add(J.obj, C.obj)
const sombraDe = o => { const l = []; o.traverse(m => m.isMesh && l.push(m)); for (const m of l) { const s = m.isSkinnedMesh ? new T.SkinnedMesh(m.geometry, mSombra()) : new T.Mesh(m.geometry, mSombra()); if (m.isSkinnedMesh) s.bind(m.skeleton, m.bindMatrix); s.frustumCulled = false; s.renderOrder = 2; s.userData.sombra = 1; m.parent.add(s); s.position.copy(m.position); s.quaternion.copy(m.quaternion); s.scale.copy(m.scale) } }
async function cargar() {
  const G = new GLTFLoader(), [p, a] = await Promise.all([G.loadAsync('./sosa.glb'), G.loadAsync('./auto.glb')])
  J.obj.add(p.scene); p.scene.traverse(o => { if (o.isBone) J.h[o.name.replace('mixamorig', '')] = o; if (o.isMesh) { o.frustumCulled = false; o.material.envMap = cubo.texture; o.material.envMapIntensity = o.material.name === 'Metal' ? 1.6 : .22; o.material.normalScale?.setScalar(.5) } })
  for (const b of Object.values(J.h)) b.userData.q = b.quaternion.clone(); p.scene.updateWorldMatrix(true, true); sombraDe(p.scene)
  const ms = (c, r, m, e = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMap: cubo.texture, envMapIntensity: 1.5, ...e })
  const M = { pintura: new T.MeshPhysicalMaterial({ color: 0x8b9396, roughness: .34, metalness: .85, clearcoat: 1, clearcoatRoughness: .05, envMap: cubo.texture, envMapIntensity: 2.2 }), negro: ms(0x0a0b0c, .35, .3), vidrio: ms(0x05080a, .05, .2, { transparent: true, opacity: .72, envMapIntensity: 2.4 }), goma: ms(0x0b0b0c, .85, 0), llanta: ms(0x8d9498, .3, 1), cromo: ms(0xd5dadd, .1, 1), interior: ms(0x121314, .8, .1), rojo: ms(0x3a0508, .7, 0), freno: ms(0x2a0204, .3, 0, { emissive: 0xff0818, emissiveIntensity: 5 }), foco: ms(0xffffff, .2, 0, { emissive: 0xdff2ff, emissiveIntensity: 6 }), senal: ms(0x3a1a02, .4, 0, { emissive: 0xff8a10, emissiveIntensity: .6 }) }; C.freno = M.freno
  a.scene.rotation.y = 0; C.obj.add(a.scene); a.scene.traverse(o => { if (o.isMesh) o.material = M[o.material.name] || M.interior }); for (const n of ['FL', 'FR', 'RL', 'RR']) { const r = a.scene.getObjectByName(n), e = new T.Group(); r.parent.add(e); e.position.copy(r.position); e.add(r); r.position.set(0, 0, 0); C.ruedas.push([e, r, n[0] === 'F']) } sombraDe(a.scene)
  // haz de luz de los focos sobre el suelo
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (const x of [100, 156]) { const q = g.createRadialGradient(x, 210, 4, x, 120, 120); q.addColorStop(0, 'rgba(225,240,255,.85)'); q.addColorStop(1, 'rgba(225,240,255,0)'); g.fillStyle = q; g.globalCompositeOperation = 'lighter'; g.fillRect(0, 0, 256, 256) }
  const haz = new T.Mesh(new T.PlaneGeometry(9, 13), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: .16, polygonOffset: true, polygonOffsetFactor: -3 })); haz.rotation.set(-Math.PI / 2, 0, Math.PI); haz.position.set(0, .03, 8.4); haz.userData.sombra = 1; C.haz = haz; C.obj.add(haz)
}
const qa = new T.Quaternion(), qb = new T.Quaternion(), ej = V3()
const gira = (n, x, y, z, a) => { const b = J.h[n]; if (!b) return; ej.set(x, y, z).applyQuaternion(J.obj.quaternion); b.parent.getWorldQuaternion(qa); qb.setFromAxisAngle(ej, a); b.quaternion.premultiply(qa.clone().invert().multiply(qb).multiply(qa)); b.updateMatrixWorld(true) }
function andar(dt) { const v = Math.hypot(J.vel.x, J.vel.z), k = cl(v / 3.2, 0, 1), run = cl((v - 3) / 3, 0, 1); J.fase += dt * (v > .1 ? 3.4 + v * 1.55 : 0); const f = J.fase, s = Math.sin(f), t = performance.now() / 1000, re = Math.sin(t * 1.5) * .012
  for (const b of Object.values(J.h)) b.quaternion.copy(b.userData.q); J.obj.updateMatrixWorld(true); const am = (.44 + .3 * run) * k
  gira('Hips', 0, 1, 0, s * .07 * k); gira('Hips', 1, 0, 0, .03 * k + .14 * run); gira('Spine1', 0, 1, 0, -s * .14 * k); gira('Spine1', 1, 0, 0, .03 + re)
  for (const [n, q, sg] of [['Left', s, 1], ['Right', -s, -1]]) { const p = n === 'Left' ? f : f + Math.PI, dob = Math.max(0, Math.sin(p + 2.1)); gira(n + 'UpLeg', 1, 0, 0, -q * am + .02); gira(n + 'Leg', 1, 0, 0, (dob * (.95 + .7 * run) + .06) * k + .03); gira(n + 'Foot', 1, 0, 0, (q * .22 - dob * .25) * k)
    gira(n + 'Arm', 0, 0, 1, -sg * .10); gira(n + 'Arm', 1, 0, 0, q * am * .8 - .02); gira(n + 'ForeArm', 1, 0, 0, -.16 - (.22 + .9 * run) * k); gira(n + 'Hand', 0, 1, 0, sg * -.5); for (const d of ['Index', 'Middle', 'Ring', 'Pinky']) for (const i of [1, 2]) gira(`${n}Hand${d}${i}`, 0, 0, 1, -sg * .32) }
  gira('Neck', 0, 1, 0, -s * .05 * k); J.obj.children[0].position.y = -Math.abs(Math.cos(f)) * .035 * k }

// estetica propia: halo tenido, vineta curva, borde de color y grano que crece en lo oscuro
const op = { type: T.HalfFloatType, depthBuffer: true, stencilBuffer: true, samples: 2 }, rt = new T.WebGLRenderTarget(4, 4, op), br = [0, 1, 2, 3, 4].map(() => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }))
const pant = new T.Mesh(new T.PlaneGeometry(2, 2)), oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), ps = new T.Scene(); pant.frustumCulled = false; ps.add(pant)
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', sm = (f, u) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 v;' + f, uniforms: u, depthTest: false, depthWrite: false })
const mB = sm('uniform sampler2D t;uniform vec2 p;uniform float u;void main(){vec3 c=texture2D(t,v).rgb*.25;for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);c+=texture2D(t,v+d*p).rgb*.125+texture2D(t,v+d*p*2.2).rgb*.0625;}float l=max(c.r,max(c.g,c.b));if(u>0.)c*=smoothstep(u,u*3.,l);gl_FragColor=vec4(min(c,vec3(24.)),1.);}', { t: { value: null }, p: { value: new T.Vector2() }, u: { value: 0 } })
const mF = sm(`uniform sampler2D t,b0,b1,b2,b3,b4;uniform float ti,ex,as;uniform vec3 tin;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 c=v-.5;c.x*=as;float r2=dot(c,c);vec2 q=c*(1.+r2*.085)/(1.+.02125*(as*as+1.));q.x/=as;float ca=.0016+r2*.0042;vec3 col=vec3(texture2D(t,q*(1.+ca)+.5).r,texture2D(t,q+.5).g,texture2D(t,q*(1.-ca)+.5).b);
vec2 w=q+.5;vec3 g=texture2D(b0,w).rgb*.30+texture2D(b1,w).rgb*.26+texture2D(b2,w).rgb*.2+texture2D(b3,w).rgb*.14+texture2D(b4,w).rgb*.1;vec3 an=texture2D(b3,vec2(w.x*.55+.225,w.y)).rgb*.05;
float gl=dot(g,vec3(.33));col+=g*.17+gl*vec3(.10,.018,.03)+an*tin;col*=ex;float vi=1.-smoothstep(.18,.95,r2*1.35);col*=mix(.42,1.,vi);col=aces(col);
float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,1.08);col=mix(col,col*tin*1.12,(1.-l)*.30);col=pow(col,vec3(1./2.2));
float n=h(gl_FragCoord.xy+fract(ti)*311.)+h(gl_FragCoord.yx*1.7+fract(ti*1.3)*97.)-1.;col+=n*mix(.055,.012,smoothstep(0.,.55,l));gl_FragColor=vec4(col,1.);}`, { t: { value: rt.texture }, ti: { value: 0 }, ex: { value: 2.7 }, as: { value: 1 }, tin: { value: V3(.80, 1.04, 1.0) }, ...Object.fromEntries(br.map((b, i) => ['b' + i, { value: b.texture }])) })
let q = 1, W = 2, H = 2
function talla() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio, 1.5) * q; R.setPixelRatio(d); R.setSize(w, h, false); W = w * d | 0; H = h * d | 0; rt.setSize(W, H); br.forEach((b, i) => b.setSize(Math.max(2, W >> i + 1), Math.max(2, H >> i + 1))); espejo.setSize(W >> 1, H >> 1); cam.aspect = w / h; cam.updateProjectionMatrix(); mF.uniforms.as.value = w / h }
addEventListener('resize', talla)
const pase = (m, d) => { pant.material = m; R.setRenderTarget(d); R.render(ps, oc) }
const bal = new T.Vector4(), clipP = new T.Plane(V3(0, 1, 0), -.03)
function espejar() { const f = V3(0, 0, -1).applyQuaternion(cam.quaternion), u = V3(0, 1, 0).applyQuaternion(cam.quaternion), p = cam.position; camE.fov = cam.fov; camE.near = .1; camE.far = 220; camE.aspect = cam.aspect; camE.position.set(p.x, -p.y, p.z); f.y *= -1; u.y *= -1; camE.up.copy(u); camE.lookAt(camE.position.clone().add(f)); camE.updateProjectionMatrix(); camE.updateMatrixWorld()
  matE.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(camE.projectionMatrix).multiply(camE.matrixWorldInverse)
  suelos.visible = false; const oc_ = []; S.traverse(o => { if (o.userData.sombra && o.visible) { o.visible = false; oc_.push(o) } }); R.clippingPlanes = [clipP]; R.setRenderTarget(espejo); R.clear(); R.render(S, camE); R.clippingPlanes = []; suelos.visible = true; oc_.forEach(o => o.visible = true) }
function dibuja() { espejar(); R.setRenderTarget(rt); R.clear(); R.render(S, cam); let a = rt; br.forEach((b, i) => { mB.uniforms.t.value = a.texture; mB.uniforms.p.value.set(1 / a.width, 1 / a.height); mB.uniforms.u.value = i ? 0 : .28; pase(mB, b); a = b }); mF.uniforms.ti.value = performance.now() / 1000 % 10; pase(mF, null) }

// control
const K = {}, mira = { y: .25, p: .10 }, toque = { x: 0, y: 0 }; let modo = 'menu', cine = null, trauma = 0, pasoAnt = 0
const LUG = { bencinera: { n: 'La bencinera', j: [-1.5, -11.6, Math.PI], y: .55, cam: [[15, 9, 6], [9, 2.2, -2], [2.5, 1.5, -5.5]], ver: [[0, 4, -14], [0, 2, -14], [-1.5, 1.4, -11.6]] }, auto: { n: 'El auto', auto: 1, j: [3.1, -9.2, 2.75], cam: [[8, .5, 1], [7.4, .7, -4.5], [6.2, 1.3, -3.6]], ver: [[3, .8, -9], [3.1, .7, -9.2], [3.1, .8, -9.2]] }, hotel: { n: 'El hotel', j: [-14.5, 1.6, .1], y: Math.PI + .5, cam: [[-30, 9, -3.5], [-22, 4, -2], [-16.6, 1.7, -1.4]], ver: [[-10, 9, 8], [-12, 5, 8], [-14.5, 1.6, 1.6]] } }
function ir(k) { const l = LUG[k]; J.enAuto = !!l.auto; if (l.auto) { C.pos.set(l.j[0], 0, l.j[1]); C.dir = l.j[2]; C.v = 0 } else { J.pos.set(l.j[0], 0, l.j[1]); J.dir = l.j[2]; mira.y = l.y } J.obj.visible = !J.enAuto; J.vel.set(0, 0, 0); mira.p = .1; cine = { l, t: 0 }; modo = 'cine'; $('ini').hidden = true; document.body.classList.add('cine') }
const libre = () => { modo = 'juego'; cine = null; document.body.classList.remove('cine'); $('tac').hidden = false }
const menu = () => { modo = 'menu'; $('ini').hidden = false; $('tac').hidden = true; $('ay').textContent = ''; document.exitPointerLock?.() }
function subir() { if (modo !== 'juego') return; if (J.enAuto) { if (Math.abs(C.v) > 2) return; J.enAuto = false; J.obj.visible = true; J.pos.set(C.pos.x + Math.cos(C.dir) * 1.7, 0, C.pos.z - Math.sin(C.dir) * 1.7); J.dir = C.dir; C.v = 0 } else if (J.pos.distanceTo(C.pos) < 3.4) { J.enAuto = true; J.obj.visible = false } }
addEventListener('keydown', e => { K[e.code] = 1; if (e.code === 'KeyE') subir(); if (e.code === 'Escape') menu(); if (modo === 'cine' && e.code === 'Space') libre() }); addEventListener('keyup', e => K[e.code] = 0); addEventListener('blur', () => { for (const k in K) K[k] = 0 })
const cv = R.domElement; let arr = null; cv.onclick = () => { if (modo === 'juego' && matchMedia('(pointer:fine)').matches) cv.requestPointerLock?.()?.catch?.(() => {}) }
const mover = (x, y, s) => { mira.y -= x * s; mira.p = cl(mira.p + y * s, -.25, .8) }
addEventListener('mousemove', e => document.pointerLockElement === cv && mover(e.movementX, e.movementY, .0022)); cv.onpointerdown = e => { if (e.pointerType !== 'mouse') arr = { id: e.pointerId, x: e.clientX, y: e.clientY } }; addEventListener('pointermove', e => { if (arr?.id === e.pointerId) { mover(e.clientX - arr.x, e.clientY - arr.y, .006); arr.x = e.clientX; arr.y = e.clientY } }); addEventListener('pointerup', e => { if (arr?.id === e.pointerId) arr = null })
const pal = $('pal'), pm = e => { const r = pal.getBoundingClientRect(); toque.x = cl((e.clientX - r.left - 60) / 50, -1, 1); toque.y = cl((e.clientY - r.top - 60) / 50, -1, 1) }; pal.onpointerdown = e => { pal.setPointerCapture(e.pointerId); pm(e); pal.onpointermove = pm }; pal.onpointerup = pal.onpointercancel = () => { pal.onpointermove = null; toque.x = toque.y = 0 }; $('acc').onclick = subir
// choques: cajas en planta [x0,z0,x1,z1]
const caja = [[-64, 8.55, 64, 20], [-64, -40, -24.3, -8.5], [24.3, -40, 64, -8.5], [-25, -40, 25, -37.4], [-9.6, -34, -5, -26.9], [2.1, -34, 9.6, -26.9], [-6.1, -18.4, -5.1, -9.6], [5.1, -18.4, 6.1, -9.6], [19.2, -8.6, 19.8, -6.6], [23.2, -26, 23.6, -6], [-23.6, -27, -23.2, -13]]
function choca(p, r) { p.x = cl(p.x, -60, 60); for (const [a, b, c, d] of caja) { const x = cl(p.x, a, c), z = cl(p.z, b, d), dx = p.x - x, dz = p.z - z, l = Math.hypot(dx, dz); if (l < r) { if (l > 1e-4) { p.x = x + dx / l * r; p.z = z + dz / l * r } else { const s = [p.x - a, c - p.x, p.z - b, d - p.z], i = s.indexOf(Math.min(...s)); if (i < 2) p.x = i ? c + r : a - r; else p.z = i > 2 ? d + r : b - r } } } }
const alturaSuelo = (x, z) => z > 5.1 || (z < -5 && Math.abs(x) > 24) ? .14 : z < -5 ? .012 : 0
const ang = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t, cp = V3(4, 1.6, -4), cm = V3(0, 1.4, -12), v1 = V3(), v2 = V3(); let rol = 0
function paso(dt) { const f = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) - toque.y, l = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + toque.x, on = modo === 'juego'
  if (on && !J.enAuto) { const m = Math.min(1, Math.hypot(f, l)), vmax = (K.ShiftLeft || K.ShiftRight || m > .95 && toque.y < -.9 ? 5.4 : 1.75) * m; let tx = 0, tz = 0; if (m > .08) { const a = Math.atan2(-l, f) + mira.y; tx = -Math.sin(a) * vmax; tz = -Math.cos(a) * vmax; J.dir = ang(J.dir, a + Math.PI, 1 - Math.exp(-9 * dt)) } const k = 1 - Math.exp(-(m > .08 ? 6 : 9) * dt); J.vel.x = lerp(J.vel.x, tx, k); J.vel.z = lerp(J.vel.z, tz, k); J.pos.addScaledVector(J.vel, dt); choca(J.pos, .32); const d = v1.copy(J.pos).sub(C.pos); d.y = 0; if (d.length() < 1.7) { d.setLength(1.7); J.pos.x = C.pos.x + d.x; J.pos.z = C.pos.z + d.z } }
  if (on && J.enAuto) { C.v += (f * (f * C.v < 0 ? 13 : 5.5) - C.v * .32 - Math.sign(C.v) * Math.min(Math.abs(C.v), .5)) * dt; C.v = cl(C.v, -5, 20); if (K.Space) C.v *= Math.exp(-3 * dt); C.giro = lerp(C.giro, -l * .55 / (1 + Math.abs(C.v) * .07), 1 - Math.exp(-6 * dt)); C.dir += Math.tan(C.giro) * C.v / 2.8 * dt; C.pos.x += Math.sin(C.dir) * C.v * dt; C.pos.z += Math.cos(C.dir) * C.v * dt; v2.copy(C.pos); choca(C.pos, 1.25); if (v2.distanceTo(C.pos) > .01) { trauma = Math.min(1, trauma + Math.abs(C.v) * .04); C.v *= .55 } mira.y = ang(mira.y, C.dir + Math.PI, 1 - Math.exp(-(arr || document.pointerLockElement ? .8 : 2) * dt)) }
  if (C.haz) C.haz.visible = J.enAuto; C.freno && (C.freno.emissiveIntensity = J.enAuto && f < 0 && C.v > .5 ? 16 : 4)
  C.pos.y = lerp(C.pos.y, alturaSuelo(C.pos.x, C.pos.z), 1 - Math.exp(-10 * dt)); C.obj.position.copy(C.pos); C.obj.rotation.set(0, C.dir, 0); for (const [e, r, d] of C.ruedas) { if (d) e.rotation.y = C.giro; r.rotation.x += C.v * dt / .38 }
  J.pos.y = lerp(J.pos.y, alturaSuelo(J.pos.x, J.pos.z), 1 - Math.exp(-14 * dt)); J.obj.position.copy(J.pos); J.obj.rotation.y = J.dir; if (!J.enAuto) andar(dt)
  const t = performance.now() / 1000, foco = J.enAuto ? C.pos : J.pos, vel = J.enAuto ? Math.abs(C.v) : Math.hypot(J.vel.x, J.vel.z), n = iluminar(v1.copy(foco).setY(1.2)); uS.value.set(n[0], n[1], n[2])
  if (cine) { cine.t += dt / 7; const u = cl(cine.t, 0, 1), e = u * u * (3 - 2 * u), g = (a, o) => new T.CatmullRomCurve3(a.map(p => V3(...p))).getPoint(e, o); g(cine.l.cam, cp); g(cine.l.ver, cm); if (u >= 1) libre() }
  else { const di = J.enAuto ? 5.3 : 2.35, al = J.enAuto ? 1.35 : 1.52, la = J.enAuto ? 0 : .42, py = mira.p + (J.enAuto ? .06 : 0), dx = Math.sin(mira.y) * Math.cos(py), dz = Math.cos(mira.y) * Math.cos(py); v1.set(foco.x + dx * di + Math.cos(mira.y) * la, foco.y + al + Math.sin(py) * di, foco.z + dz * di - Math.sin(mira.y) * la); v1.y = Math.max(.35, v1.y); choca(v1, .25); cp.lerp(v1, 1 - Math.exp(-(J.enAuto ? 6 : 9) * dt)); v2.set(foco.x - dx * 3 + Math.cos(mira.y) * la, foco.y + al - Math.sin(py) * 3 - .05, foco.z - dz * 3 - Math.sin(mira.y) * la); cm.lerp(v2, 1 - Math.exp(-13 * dt)) }
  trauma *= Math.exp(-3 * dt); const s = (a, b) => Math.sin(t * a + b) * .6 + Math.sin(t * a * 2.3 + b * 3) * .4, am = .008 + vel * .0022 + trauma * .09, pb = J.enAuto ? 0 : Math.sin(J.fase * 2) * .014 * cl(vel / 2, 0, 1.4)
  cam.position.set(cp.x + s(.9, 1) * am, cp.y + s(1.1, 2) * am + pb, cp.z + s(.8, 5) * am); cam.lookAt(cm.x + s(.7, 3) * am * 1.6, cm.y + s(.95, 4) * am * 1.6, cm.z); rol = lerp(rol, s(.5, 6) * .008 + (J.enAuto ? -C.giro * vel * .006 : Math.sin(J.fase) * .004 * vel), .1); cam.rotateZ(rol); cam.fov = lerp(cam.fov, cine ? 40 : J.enAuto ? 60 + vel * .7 : 56 + vel, .06); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
  if (modo === 'juego') $('ay').textContent = J.enAuto ? (Math.abs(C.v) < 2 ? 'E: bajar del auto' : '') : J.pos.distanceTo(C.pos) < 3.4 ? 'E: subir al auto' : ''; else if (modo === 'cine') $('ay').textContent = '' }
let ant = 0, med = 16, cu = 0
function bucle(t) { requestAnimationFrame(bucle); const r = t - ant; ant = t; if (r > 0 && r < 300) med = lerp(med, r, .05); paso(Math.min(.05, r / 1000 || .016)); dibuja(); if (++cu > 70) { cu = 0; const o = q; if (med > 36 && q > .45) q -= .12; else if (med < 18 && q < 1) q += .06; q = cl(q, .4, 1); if (o !== q) talla() } }
window.J = J; window.C = C; window.cuadro = (x = {}) => { if (x.ir) { ir(x.ir); if (!x.cine) libre() } Object.assign(mira, x.mira || {}); if (x.pos) J.pos.set(...x.pos); if (x.dir != null) J.dir = x.dir; if (x.cpos) C.pos.set(...x.cpos); if (x.cdir != null) C.dir = x.cdir; if (x.k) Object.assign(K, x.k); $('ini').hidden = true; for (let i = 0; i < (x.n || 90); i++) paso(1 / 60); if (x.cam) { cam.position.set(...x.cam); cam.fov = x.fov || 40; cam.up.set(0, 1, 0); cam.lookAt(...x.ver); cam.updateProjectionMatrix(); cam.updateMatrixWorld() } $('ay').textContent = ''; $('tac').hidden = true; dibuja(); for (const k in K) K[k] = 0; return R.info.render.triangles }
;(async () => { try { talla(); await mundo(); await cargar(); C.obj.position.copy(C.pos); J.obj.visible = C.obj.visible = false; const cc = new T.CubeCamera(.1, 200, cubo); cc.position.set(1, 2, -7); S.add(cc); cc.update(R, S); S.remove(cc); J.obj.visible = C.obj.visible = true
  $('est').textContent = 'Elige dónde empezar. Todo queda en el mismo barrio.'; for (const k in LUG) { const b = document.createElement('button'); b.textContent = LUG[k].n; b.onclick = () => ir(k); $('lug').append(b) } window.listo = 1; if (location.hash !== '#foto') requestAnimationFrame(bucle) } catch (e) { $('est').textContent = 'No se pudo abrir el juego: ' + e.message; window.listo = -1; console.error(e) } })()
