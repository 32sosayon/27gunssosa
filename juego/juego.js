import {misiones32,medir32,prepararPanel32,variante32} from './expedicion32.mjs'
import {crearFluidez32,mostrarFluidez32} from './fluidez32.mjs'
import {rolTouch32,marcarTouch32,permiteTap32} from './touch32.mjs';
import {crearTelefonoMano32} from './telefono-mano32.mjs';
import {crearHogar32} from './hogar32.mjs';
import {anclas32,fichas32,marcador32,visita32} from './portadas32.mjs';
import * as T from 'three'
import { crearSalud32,crearCosmetica32 } from './salud32.mjs'
import { instalarPolvoAuto32 } from './polvo32.mjs'
import { rayo32,geo32,destino32,ndc32 } from './descenso32.mjs'
import { crearMar32,orillaMar32 } from './mar32.mjs'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { crearEspacio } from './espacio.js'
import { crearCosas } from './cosas.js'
import { crearMundos } from './mundos32.mjs'
import { crearCohete, crearNave } from './cohete32.mjs'
import { crearMarcianos } from './marcianos32.mjs'
import { crearReal } from './real.js'
import { crearCielo } from './cielo.js'
import { crearVida } from './vida.js'
import { crearRadio } from './radio.js'
import { crearSistema } from './sistema.js'
import { crearCrimen } from './crimen.js'
let crimen = null, cielo = null, vida = null, radio = null, sis = null
const AJ = { calidad: 0, sonido: true, gotas: true }; try { Object.assign(AJ, JSON.parse(localStorage.getItem('ajustes32') || '{}')) } catch { }
let REAL = false, real = null, lluvia = null
// SUP: mundo que se pisa (Luna, Marte...); coh: cohete; nave: la que se ve al viajar; origen: ciudad desde donde se salio
let SUP = null, mundos = null, coh = null, nave = null, mar = null, origen = null, motor = false; try { motor = localStorage.getItem('motor32') === '1' } catch { }
const CFG = window.CFG || {}, NUM = CFG.num || '27'
const storageSalud32=(()=>{try{return localStorage}catch{return null}})(),salud32=crearSalud32(String(NUM),storageSalud32),cosmetica32=crearCosmetica32(String(NUM),storageSalud32);
let uniformePolvo32=null;function actualizaPolvo32(){uniformePolvo32?.aplicar(cosmetica32.mezclaAuto())}
const seguroSalud32=()=>cargado&&!cargaMapa32&&!bajando&&modo==='juego'&&!enEsp&&!sube&&!J.sec&&!J.enAuto&&Math.abs(J.alt||0)<.08&&Math.hypot(J.vel.x,J.vel.z)<.3&&!SUP&&(!REAL||!crimen?.preso&&!(crimen?.est>0));
const $ = i => document.getElementById(i), V3 = (x, y, z) => new T.Vector3(x, y, z), lerp = T.MathUtils.lerp, cl = T.MathUtils.clamp
const R = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: location.hash === '#foto' })
R.autoClear = false; document.body.prepend(R.domElement)
const uL_ = { t: { value: 0 } }, S = new T.Scene(), NIEBLA = new T.Color(...(CFG.niebla || [.012, .034, .037])); S.background = NIEBLA; S.fog = new T.FogExp2(NIEBLA, .0125)
const cam = new T.PerspectiveCamera(58, 1, .08, 260), A0 = { alto: 1 }
const texs = {}, TL = new T.TextureLoader(), tex = (n, srgb = true) => texs[n] ??= (() => { const t = TL.load(`./t/${n}`); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t })()

// Reflejo real del suelo mojado: se dibuja la escena en espejo a media resolucion
const espejo = new T.WebGLRenderTarget(512, 288, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), camE = new T.PerspectiveCamera(), matE = new T.Matrix4()
const U = { tE: { value: espejo.texture }, mE: { value: matE }, tC: { value: null }, uE: { value: 1 } }
U.oleaje32={value:new T.Vector2(0,0)}
U.cubiertas32={value:Array.from({length:4},()=>new T.Vector4(0,0,0,0))}
U.altura32={value:[0,0,0,0]}
function sueloMojado(m, seco) {
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U)
    s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec4 vE;varying vec3 vP;uniform mat4 mE;void main() {').replace('#include <fog_vertex>', '#include <fog_vertex>\nvec4 wp=modelMatrix*vec4(position,1.);vP=wp.xyz;vE=mE*wp;')
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec4 vE;varying vec3 vP;uniform sampler2D tE,tC;uniform float uE;'+(seco?'':`
// Ondas32 inicio
uniform vec2 oleaje32;
uniform vec4 cubiertas32[4];
uniform float altura32[4];
vec2 onda32(vec3 mundo,float agua,float distancia){
  if(oleaje32.y<=0.||agua<=.12||distancia>=10.)return vec2(0.);
  vec2 x=mundo.xz;
  for(int i=0;i<4;i++){
    vec4 r=cubiertas32[i];
    if(mundo.y<altura32[i]&&x.x>r.x&&x.y>r.y&&x.x<r.z&&x.y<r.w)return vec2(0.);
  }
  // Fase y centro en coordenadas de mundo. La cresta se extingue antes del borde.
  vec2 celda=x*1.65;
  vec3 semilla=fract(floor(celda).xyx*vec3(.1031,.1030,.0973));
  semilla+=dot(semilla,semilla.yzx+33.33);
  vec3 azar=fract((semilla.xxy+semilla.yzz)*semilla.zyx);
  float fase=fract(oleaje32.x+azar.z);
  vec2 delta=fract(celda)-(.36+.28*azar.xy);
  float radio=length(delta);
  float frente=radio-.29*fase;
  float intensidad=(1.-smoothstep(.0,.055,abs(frente)))*(1.-fase);
  intensidad*=smoothstep(.0,.09,fase)*(1.-smoothstep(3.,10.,distancia));
  return delta/max(.018,radio)*frente*intensidad*agua*oleaje32.y*.15;
}
// Ondas32 fin
`)+'void main() {').replace('#include <fog_fragment>', `
      float ch=texture2D(tC,vP.xz*.045).r;float gr=texture2D(tC,vP.xz*.9).r;float moj=smoothstep(.42,.72,ch)*${seco ? '.45' : '1.'};
      vec3 ojo=normalize(cameraPosition-vP);float fr=pow(1.-clamp(ojo.y,0.,1.),4.);float rug=mix(4.2,.6,moj);
      vec2 q=vE.xy/vE.w+(vec2(gr,texture2D(tC,vP.zx*1.3).r)-.5)*mix(.05,.006,moj);
      ${seco?'':'q+=onda32(vP,moj,length(cameraPosition-vP));'}
      vec3 re=textureLod(tE,q,rug).rgb*.5+textureLod(tE,q+vec2(0.,.012*rug),rug+.6).rgb*.3+textureLod(tE,q-vec2(0.,.012*rug),rug+.6).rgb*.2;
      re=min(max(re,vec3(0.)),vec3(.55));float k=mix(.05+.38*fr,.12+.80*fr,moj)*uE;gl_FragColor.rgb=gl_FragColor.rgb*(1.-.45*moj)*(1.-k*.6)+re*k;
      #include <fog_fragment>`) }
  m.customProgramCacheKey = () => 'mojado' + seco; return m }
const uZ = { zc: { value: [0, 1, 2, 3].map(() => new T.Vector4()) }, zk: { value: [1, 1, 1, 1] } }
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
      m.onBeforeCompile = x => { Object.assign(x.uniforms, uZ); x.vertexShader = x.vertexShader.replace('void main() {', 'varying vec3 vQ;void main() {').replace('#include <fog_vertex>', '#include <fog_vertex>\nvQ=(modelMatrix*vec4(position,1.)).xyz;'); x.fragmentShader = x.fragmentShader.replace('void main() {', 'varying vec3 vQ;uniform vec4 zc[4];uniform float zk[4];void main() {').replace('#include <color_fragment>', 'diffuseColor.rgb*=vColor*vColor;for(int i=0;i<4;i++){vec4 z=zc[i];if(vQ.x>z.x&&vQ.x<z.z&&vQ.z>z.y&&vQ.z<z.w&&vQ.y<3.05)diffuseColor.rgb*=zk[i];}') }; m.customProgramCacheKey = () => 'muro' + d.k }
    const q = new T.Mesh(g, m); q.matrixAutoUpdate = false; (e.suelo ? suelos : muros).add(q) }
  // letreros
  const cartel = (t, w, h, col, fz, bg) => { const c = document.createElement('canvas'); c.width = 1024; c.height = 1024 * h / w | 0; const g = c.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height) } g.fillStyle = col; g.font = `900 ${fz * c.height}px Impact,"Arial Black",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 512, c.height / 2, 980); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 8; return x }
  const pone = (t, w, h, p, ry, col, k, bg, fz = .78) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: cartel(t, w, h, col, fz, bg), transparent: !bg })); m.material.color.setScalar(k); m.position.set(...p); m.rotation.y = ry; S.add(m); return m }
  if (CFG.letreros) for (const l of CFG.letreros) pone(...l); else {
  pone(CFG.cartel || 'MADRUGADA', 9, .85, [-5.5, 5.74, -7.6], 0, '#17130a', .5); pone(CFG.cartel || 'MADRUGADA', 8, .7, [-4.6, 3.95, -26.84], 0, '#17130a', .5); pone(NUM, 1.5, .95, [6.5, 5.74, -7.6], 0, '#17130a', .6)
  for (const s of [-1, 1]) { pone(NUM, 1.6, 1.15, [19.5 + s * .3, 6, -7.6], s * Math.PI / 2, '#17130a', 1); pone(CFG.precio || '93  1.297', 1.6, .42, [19.5 + s * .3, 4.4, -7.6], s * Math.PI / 2, '#0b1512', 1); pone('24 HORAS', 1.6, .42, [19.5 + s * .3, 3.7, -7.6], s * Math.PI / 2, '#0b1512', 1) }
  'HOTEL'.split('').forEach((l, i) => { for (const s of [-1, 1]) pone(l, 1.25, 1.25, [j.hotel[0] + s * .15, 11.9 - i * 1.42, 7.6], s * Math.PI / 2, '#ff2b3a', 5.5, null, .95) })
  }
  const hz = new T.Mesh(new T.CylinderGeometry(CFG.mar ? 230 : 170, CFG.mar ? 230 : 170, 62, 48, 1, true), new T.MeshBasicMaterial({ map: tex('horizonte.jpg').clone(), side: T.BackSide, fog: false, blending: T.AdditiveBlending, depthWrite: false })); hz.material.map.repeat.set(3, 1); hz.material.map.needsUpdate = true; hz.material.color.setScalar(.5); hz.position.y = 22; S.add(hz)
}
// luces vivas solo para personaje y auto (el mundo ya trae la suya calculada)
const solL = new T.DirectionalLight(0xffffff, 0); S.add(solL, solL.target);
const amb = new T.HemisphereLight(CFG.amb || 0x3c6a68, CFG.amb2 || 0x1c2422, CFG.ambk || .8), vivas = Array.from({ length: 4 }, () => { const l = new T.PointLight(0xffffff, 0, 26, 1.7); S.add(l); return l }); S.add(amb)
function iluminar(p) { if (SUP) { for (const v of vivas) v.intensity = 0; const s = mundos.sol; return [p.x + s.x * 60, p.y + Math.max(.12, s.y) * 60, p.z + s.z * 60] } const o = (REAL ? real.luces : luces).map(l => [l, (l[0] - p.x) ** 2 + (l[1] - p.y) ** 2 + (l[2] - p.z) ** 2]).sort((a, b) => a[1] - b[1]); vivas.forEach((v, i) => { const l = o[i][0]; v.position.set(l[0], l[1] - .3, l[2]); v.color.setRGB(l[4], l[5], l[6]); v.intensity = 13 * l[3] * cl(1.4 - Math.sqrt(o[i][1]) / 22, 0, 1) }); return o[0][0] }
// sombra: la propia figura aplastada contra el suelo desde la luz mas cercana
const uS = { value: V3(0, 5, 0) }, uSy = { value: 0 }
const mSombra = () => { const m = new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .34, depthWrite: false, stencilWrite: true, stencilFunc: T.EqualStencilFunc, stencilRef: 0, stencilZPass: T.IncrementStencilOp, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); m.onBeforeCompile = s => { s.uniforms.uS = uS; s.uniforms.uSy = uSy; s.vertexShader = s.vertexShader.replace('void main() {', 'uniform vec3 uS;uniform float uSy;void main() {').replace('#include <project_vertex>', 'vec4 wq=modelMatrix*vec4(transformed,1.);vec3 dl=wq.xyz-uS;float su=uSy+(wq.z<-5.?.022:.02);vec2 sombra32=dl.xz*(max(0.,wq.y-su)/max(.25,uS.y-wq.y));wq.xz+=sombra32*min(1.,5./max(.001,length(sombra32)));wq.y=su;vec4 mvPosition=viewMatrix*wq;gl_Position=projectionMatrix*mvPosition;') }; return m }

const J = { pos: V3(...(CFG.jpos || [-1.5, 0, -11.6])), vel: V3(), dir: Math.PI, fase: 0, enAuto: false, obj: new T.Group(), h: {} }, C = { pos: V3(...(CFG.cpos || [3.1, 0, -9.2])), dir: CFG.cdir ?? 2.75, v: 0, giro: 0, obj: new T.Group(), ruedas: [] }
S.add(J.obj, C.obj);let telefonoMano32=null;
const sombraDe = o => { const l = []; o.traverse(m => m.isMesh && l.push(m)); for (const m of l) { const s = m.isSkinnedMesh ? new T.SkinnedMesh(m.geometry, mSombra()) : new T.Mesh(m.geometry, mSombra()); if (m.isSkinnedMesh) s.bind(m.skeleton, m.bindMatrix); s.frustumCulled = false; s.renderOrder = 2; s.userData.sombra = 1; s.userData.de = m;
    // La pieza y su sombra comparten padre. Actualizar antes de calcular matrixWorld.
    if(!m.isSkinnedMesh) s.updateMatrix = function(){
      this.position.copy(m.position)
      this.quaternion.copy(m.quaternion)
      this.scale.copy(m.scale)
      T.Object3D.prototype.updateMatrix.call(this)
    }
    m.parent.add(s); s.position.copy(m.position); s.quaternion.copy(m.quaternion); s.scale.copy(m.scale) } }
// Taller local. Los créditos son del personaje, no del saldo de la ciudad.
const taller32 = (() => {
  const catalogo = {
    '27': [['Cancha','#174638','#e6daba','#ebad36'],['Asfalto','#282c30','#10141c','#efca5a']],
    '509': [['Granate','#811731','#191519','#f9c8ab'],['Medianoche','#151223','#292139','#ff668c']],
    '32': [['Órbita','#382766','#191e32','#7de6ee'],['Bruma','#b6c7cf','#29344b','#b99aff']]
  }[NUM] || []
  const clave = 'taller.v1.' + NUM
  let saldo = 1, compras = 0, metros = 0, persistente = true
  try {
    const d = JSON.parse(localStorage.getItem(clave))
    if (d && Number.isInteger(d.saldo) && d.saldo >= 0 && d.saldo <= 9 &&
        Number.isInteger(d.compras) && d.compras >= 0 && d.compras <= 3) {
      saldo = d.saldo
      compras = d.compras
      if (Number.isFinite(d.metros) && d.metros >= 0 && d.metros < 100) metros = d.metros
    }
  } catch { persistente = false }
  let pendiente = false
  function guardar() {
    pendiente = false
    try { localStorage.setItem(clave, JSON.stringify({saldo, compras, metros})); persistente = true }
    catch { persistente = false }
  }
  function pausa() { if (pendiente) guardar() }
  window.addEventListener('pagehide', pausa)
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausa() })
  const preparados = new WeakSet()
  function material(m) {
    if (!m?.normalMap || !m.normalScale || preparados.has(m)) return
    preparados.add(m)
    // GLTFLoader puede haber invertido Y para mallas sin tangentes.
    const fuerza = ({Poleron:.62, Pantalon:.56, JockeyTela:.45})[m.name] ?? .5
    m.normalScale.multiplyScalar(fuerza)
  }
  function caminar(d) {
    if (compras === 3 || saldo >= 9 || !(d > 0 && d <= 2)) return
    const tramo = Math.floor(metros / 25)
    metros += d
    pendiente = true
    if (metros >= 100 - 1e-8) { metros = Math.max(0, metros - 100); saldo++; guardar() }
    else if (Math.floor(metros / 25) !== tramo) guardar()
  }
  function panel(c) {
    if (!catalogo.length) return
    pausa()
    const caja = document.createElement('div')
    caja.className = 'f'
    caja.style.flexWrap = 'wrap'
    const titulo = document.createElement('small')
    titulo.style.width = '100%'
    titulo.textContent = (compras === 3 ? 'Colección completa' : 'Taller · '+saldo+(saldo===1?' ficha':' fichas')+(saldo===9?' · Máximo':' · '+Math.floor(metros)+'/100 m a pie')) + (persistente ? '' : ' · Solo sesión')
    caja.append(titulo)
    catalogo.forEach(([nombre,top,base,acento],i) => {
      const b = document.createElement('button'), bit = 1 << i
      b.type = 'button'
      b.style.borderBottom = '3px solid '+acento
      b.textContent = nombre + (compras & bit ? ' · Usar' : ' · Comprar 1')
      b.disabled = !(compras & bit) && !saldo
      b.onclick = () => {
        if (!(compras & bit)) {
          if (!saldo) return
          saldo--
          compras |= bit
          guardar()
        }
        Object.assign(ropa.c,{Poleron:top,Pantalon:base,Estampa:acento,JockeyTela:base,
          JockeyLinea1:acento,JockeyLinea2:top,ZapatillaA:base,ZapatillaB:acento})
        ropa.numero = 'si'
        rp.cabeza = 0
        vestir()
        guardarRopa()
        pintarRopero()
      }
      caja.append(b)
    })
    c.append(caja)
  }
  return {material, caminar, panel}
})()

async function cargar() {
  const G = new GLTFLoader(), [p, a] = await Promise.all([G.loadAsync('./sosa.glb'), G.loadAsync('./auto.glb')])
  J.obj.add(p.scene); p.scene.traverse(o => { if (o.isBone) J.h[o.name.replace('mixamorig', '')] = o; if (o.isMesh) { o.frustumCulled = false; o.material.envMap = cubo.texture; o.material.envMapIntensity = o.material.name === 'Metal' ? 1.6 : .22; taller32.material(o.material) } })
  J.huesos32=Object.values(J.h); for (const b of J.huesos32) b.userData.q = b.quaternion.clone(); p.scene.updateWorldMatrix(true, true); sombraDe(p.scene); prepararRopa(p.scene);telefonoMano32=crearTelefonoMano32(T,J)
  const ms = (c, r, m, e = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMap: cubo.texture, envMapIntensity: 1.5, ...e })
  const M = { pintura: new T.MeshPhysicalMaterial({ color: CFG.auto || 0x8b9396, roughness: .31, metalness: .62, clearcoat: 1, clearcoatRoughness: .13, envMap: cubo.texture, envMapIntensity: 1.4 }), negro: ms(0x0a0b0c, .35, .3), vidrio: ms(0x10181c, .07, 0, { transparent: true, depthWrite: false, opacity: .42, envMapIntensity: 1.35 }), goma: ms(0x0b0b0c, .85, 0), llanta: ms(0x8d9498, .3, 1), cromo: ms(0xd5dadd, .1, 1), interior: ms(0x121314, .8, .1), rojo: ms(0x3a0508, .7, 0), freno: ms(0x2a0204, .3, 0, { emissive: 0xff0818, emissiveIntensity: 5 }), foco: ms(0xffffff, .2, 0, { emissive: 0xdff2ff, emissiveIntensity: 6 }), senal: ms(0x3a1a02, .4, 0, { emissive: 0xff8a10, emissiveIntensity: .6 }) }; C.freno = M.freno
  C.pint = M.pintura; uniformePolvo32=instalarPolvoAuto32(C.pint);actualizaPolvo32(); a.scene.rotation.y = 0; C.obj.add(a.scene); a.scene.traverse(o => { if (o.isMesh) o.material = M[o.material.name] || (/^Paint 1/.test(o.material.name) ? M.pintura : /^Paint 2/.test(o.material.name) ? M.negro : M.interior) }); for (const n of ['FL', 'FR', 'RL', 'RR']) { const r = a.scene.getObjectByName(n), e = new T.Group(); r.parent.add(e); e.position.copy(r.position); e.add(r); r.position.set(0, 0, 0); C.ruedas.push([e, r, n[0] === 'F']) } C.puerta = { 1: a.scene.getObjectByName('PL'), '-1': a.scene.getObjectByName('PR') }; sombraDe(a.scene)
  // haz de luz de los focos sobre el suelo
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (const x of [100, 156]) { const q = g.createRadialGradient(x, 210, 4, x, 120, 120); q.addColorStop(0, 'rgba(225,240,255,.85)'); q.addColorStop(1, 'rgba(225,240,255,0)'); g.fillStyle = q; g.globalCompositeOperation = 'lighter'; g.fillRect(0, 0, 256, 256) }
  const haz = new T.Mesh(new T.PlaneGeometry(9, 13), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: .16, polygonOffset: true, polygonOffsetFactor: -3 })); haz.rotation.set(-Math.PI / 2, 0, Math.PI); haz.position.set(0, .03, 8.4); haz.userData.sombra = 1; C.haz = haz; C.obj.add(haz)
}
// Uso secuencial en la pose. Ningún hueso conserva referencias a estos temporales.
const qLocal32=new T.Quaternion()
const tmpMano32=Array.from({length:6},()=>V3())
const curva32=[['Index',.85],['Middle',1],['Ring',1.12],['Pinky',1.25]]
const falanges32=[[1,.8],[2,1],[3,.7]]
const qa = new T.Quaternion(), qb = new T.Quaternion(), ej = V3()
const gira = (n, x, y, z, a) => { const b = J.h[n]; if (!b) return; ej.set(x, y, z).applyQuaternion(J.obj.quaternion); b.parent.getWorldQuaternion(qa); qb.setFromAxisAngle(ej, a); b.quaternion.premultiply(qLocal32.copy(qa).invert().multiply(qb).multiply(qa)); b.updateMatrixWorld(true) }
// lleva un hueso a apuntar en una direccion (en el espacio del personaje): asi los brazos caen naturales, parta como parta el modelo
const ap = V3(), aq = V3(), ar = V3()
function apunta(n, hijo, x, y, z, k = 1) { const b = J.h[n], c = J.h[hijo]; if (!b || !c) return; b.getWorldPosition(ap); c.getWorldPosition(aq).sub(ap).normalize(); ar.set(x, y, z).normalize().applyQuaternion(J.obj.quaternion); qb.setFromUnitVectors(aq, ar); if (k < 1) qb.slerp(qI, 1 - k); b.parent.getWorldQuaternion(qa); b.quaternion.premultiply(qLocal32.copy(qa).invert().multiply(qb).multiply(qa)); b.updateMatrixWorld(true) }
const qI = new T.Quaternion()
// gira la muneca sobre su eje hasta que el pulgar mire hacia donde se pide, repartido entre antebrazo y mano
function muneca(L, x, y, z) { const f = J.h[L + 'ForeArm'], h = J.h[L + 'Hand'], t = J.h[L + 'HandThumb2']; if (!f || !h || !t) return; const eje = h.getWorldPosition(tmpMano32[0]).sub(f.getWorldPosition(tmpMano32[1])).normalize(), a = t.getWorldPosition(tmpMano32[2]).sub(h.getWorldPosition(tmpMano32[3])), b = tmpMano32[4].set(x,y,z).applyQuaternion(J.obj.quaternion); a.addScaledVector(eje, -a.dot(eje)).normalize(); b.addScaledVector(eje, -b.dot(eje)).normalize(); const an = Math.atan2(eje.dot(tmpMano32[5].crossVectors(a,b)), a.dot(b)); for (const o of [f, h]) { o.parent.getWorldQuaternion(qa); qb.setFromAxisAngle(eje, an / 2); o.quaternion.premultiply(qLocal32.copy(qa).invert().multiply(qb).multiply(qa)); o.updateMatrixWorld(true) } }
function dedos(L, c) { const h = J.h[L + 'Hand'], i1 = J.h[L + 'HandIndex1'], p1 = J.h[L + 'HandPinky1'], m1 = J.h[L + 'HandMiddle1'], t = J.h[L + 'HandThumb2']; if (!h || !i1 || !p1 || !m1) return; const lado=i1.getWorldPosition(tmpMano32[0]).sub(p1.getWorldPosition(tmpMano32[1])).normalize()
 const dir=m1.getWorldPosition(tmpMano32[2]).sub(h.getWorldPosition(tmpMano32[3])).normalize()
 const palma=tmpMano32[4].crossVectors(lado,dir)
 if(t&&palma.dot(t.getWorldPosition(tmpMano32[1]).sub(i1.getWorldPosition(tmpMano32[3])))<0)palma.negate()
 const eje=tmpMano32[5].crossVectors(dir,palma).normalize()
 for(const [d,k] of curva32)for(const [n,q] of falanges32){ const o = J.h[`${L}Hand${d}${n}`]; if (!o) continue; o.parent.getWorldQuaternion(qa); qb.setFromAxisAngle(eje, c * k * q); o.quaternion.premultiply(qLocal32.copy(qa).invert().multiply(qb).multiply(qa)); o.updateMatrixWorld(true) } }
const LD = [['Left', 1], ['Right', -1]]
const {avanceValido32,ciclo32}=(()=>{const tau=2*Math.PI, cl=(x,a,b)=>Math.min(b,Math.max(a,x));const smooth=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);};
function avanceValido32(dx,dz,vx,vz,dt){
 if(!Number.isFinite(dx)||!Number.isFinite(dz)||!Number.isFinite(vx)||!Number.isFinite(vz)||!Number.isFinite(dt)||dt<=0)return 0;
 const v=Math.hypot(vx,vz);if(v<.02)return 0;
 const max=v*dt;if(Math.hypot(dx,dz)>max*1.6+.02)return 0;
 return cl((dx*vx+dz*vz)/v,0,max);
}
function locomocion32(){
 const s={fase:0,peso:0,run:0,vel:0};return {paso(dt,dist,activo){
  if(!Number.isFinite(dt)||dt<=0)return s;
  dt=Math.min(dt,.06);const d=activo&&Number.isFinite(dist)?cl(dist,0,18*dt):0;
  const v=d/dt,a=1-Math.exp(-dt*11);s.vel+=(v-s.vel)*a;
  s.peso+=(smooth(.08,1.65,v)-s.peso)*a;s.run+=(smooth(2.35,5.1,v)-s.run)*a;
  if(s.peso<.0001)s.peso=0;if(s.run<.0001)s.run=0;if(s.vel<.0001)s.vel=0;
  const ciclo=1.42+(2.28-1.42)*smooth(2.35,5.1,v);
  if(d>.00001)s.fase+=tau*d/ciclo;return s;
 }};
}return {avanceValido32,ciclo32:locomocion32()};})();
function andar(dt, sent = 0, mano = 0, rel = 0, distancia32 = 0, pasos32 = false) { const pie32=pasos32&&!sent&&!J.enAuto&&!J.sec&&!J.silla&&!(J.alt>.18); if(pie32 && modo==="juego" && !TR.vuela) taller32.caminar(distancia32); const ciclo=ciclo32.paso(dt,distancia32,pie32); const v=ciclo.vel,k=ciclo.peso,run=ciclo.run; const am=(.27+.32*run)*k; J.fase=ciclo.fase; J.gi = lerp(J.gi || 0, cl(Math.atan2(Math.sin(J.dir - (J.d0 ?? J.dir)), Math.cos(J.dir - (J.d0 ?? J.dir))) / Math.max(.001, dt), -4, 4) * v, 1 - Math.exp(-6 * dt)); J.d0 = J.dir; J.ac = lerp(J.ac || 0, (v - (J.v0 ?? v)) / Math.max(.001, dt), 1 - Math.exp(-5 * dt)); J.v0 = v; const flota = (REAL || SUP) && !J.enAuto && !J.sec && (TR.vuela && J.alt > .6 || REAL && J.pos.y < -.5 && !(J.alt > .3)), air = flota ? 0 : cl((J.alt || 0) * 3, 0, 1); const f = J.fase, s = Math.sin(f), t = performance.now() / 1000, re = Math.sin(t * 1.5) * .012, w = Math.sin(t * .45) * (1 - k)
  for (const b of J.huesos32) b.quaternion.copy(b.userData.q); J.obj.updateMatrixWorld(true); const de = 1 - sent
  gira('Hips', 0, 1, 0, s * .09 * k * de); gira('Hips', 0, 0, 1, (-J.gi * .018 + Math.cos(f) * .035 * k * (1 - run)) * de); gira('Hips', 1, 0, 0, cl(J.ac * .012, -.10, .13) * de); gira('Hips', 0, 0, 1, w * .018 * de); gira('Spine1', 0, 1, 0, -s * .14 * k * de); gira('Spine', 1, 0, 0, (.02 + .05 * k + .16 * run) * de - .48 * sent); gira('Spine1', 1, 0, 0, re - .03 * de); gira('Neck', 1, 0, 0, .04 * de + .34 * sent)
  for (const [n, sg] of LD) { const q = sg > 0 ? s : -s, p = sg > 0 ? f : f + Math.PI, dob = Math.max(0, Math.sin(p + 2.1)); gira(n + 'UpLeg', 1, 0, 0, (-q * am + (sg > 0 ? -.75 : .15) * air) * de + .02); gira(n + 'Leg', 1, 0, 0, ((dob * (.95 + .7 * run) + .06) * k * (1 - air) + .04 + .95 * air * (sg > 0 ? 1 : .6)) * de); gira(n + 'Foot', 1, 0, 0, (q * (.10+.12*run) - dob * (.11+.14*run)) * k * de)
    if (sent) { apunta(n + 'UpLeg', n + 'Leg', sg * .13, .10, 1, sent); apunta(n + 'Leg', n + 'Foot', -sg * .02, rel ? -1 : -.55, rel ? .12 : 1, sent) }
    const z = -q * am * .95 + .03; let A = [sg * .15, -1, z], B = [sg * .05, -1, z + .20 + (.35 + 1.5 * run) * k * .6 + Math.max(0, -q) * .35 * k], T_ = [-sg * .25, 0, 1]
    if (sent) { A = [lerp(A[0], sg * .22, sent), lerp(-1, -.62, sent), lerp(A[2], .7, sent)]; B = [lerp(B[0], -sg * .16, sent), lerp(-1, .12, sent), lerp(B[2], 1, sent)]; T_ = [-sg * .3, 1, .1]; if (rel) { A = [sg * .30, -1, .30 * sent]; B = [-sg * .10, -.55, 1]; T_ = [-sg, .5, 0] } }
    if (mano && Math.sign(mano) === sg) { const m = Math.abs(mano); A = [lerp(A[0], sg * .25, m), lerp(A[1], -.55, m), lerp(A[2], .8, m)]; B = [lerp(B[0], sg * .05, m), lerp(B[1], -.05, m), lerp(B[2], 1, m)] }
    // Guardia y extensión en el espacio del torso, sin sumar giros sobre el brazo.
    const golpe=J.pu&&!sent&&!J.enAuto&&!J.sec&&!flota&&!sis?.abierto?J.pu:null
    let cierre=0
    if(golpe){
      const u=cl(golpe.t/(golpe.k===3?.42:.28),0,1)
      cierre=suave(0,.19,u)*(1-suave(.73,1,u))
      const lanza=golpe.k===(sg>0?1:2)
      const extension=lanza?suave(.12,.44,u)*(1-suave(.51,.92,u)):0
      const hombro=[sg*.14,-.76+.87*extension,.64+.36*extension]
      const codo=[-sg*.22+.13*sg*extension,.96-.89*extension,.4+.6*extension]
      for(let i=0;i<3;i++){
        A[i]=lerp(A[i],hombro[i],cierre)
        B[i]=lerp(B[i],codo[i],cierre)
      }
      T_=[-sg*.6,.45,.35]
    }
    apunta(n + 'Arm', n + 'ForeArm', ...A); apunta(n + 'ForeArm', n + 'Hand', ...B); apunta(n + 'Hand', n + 'HandMiddle1', B[0] - sg * .03, B[1], B[2] - .06); muneca(n, ...T_); dedos(n, lerp(.26 + .22 * run + .55 * sent + .3 * Math.abs(mano),1.14,cierre)) }
  gira('Neck', 0, 1, 0, -s * .05 * k * de + w * .10); J.obj.scale.setScalar(REAL || SUP ? TR.tam : 1); if ((REAL || SUP) && !J.enAuto && !J.sec) { const na = REAL && J.pos.y < -.5 && !(J.alt > .3), vo = TR.vuela && J.alt > .6, mv = J.mv = lerp(J.mv || 0, cl(Math.hypot(J.vel.x, J.vel.z) / 2.2, 0, 1), 1 - Math.exp(-4 * dt)); if (na || vo && mv > .3) { J.br = (J.br || 0) + dt * (na ? 2.4 + mv * 2.4 : 0); gira('Hips', 1, 0, 0, 1.3 * mv); for (const [L, o] of [['Left', 0], ['Right', Math.PI]]) { gira(L + 'Arm', 1, 0, 0, na ? mv > .3 ? -(J.br + o) % 6.2832 : -.9 + .4 * Math.sin(J.br * 2 + o) : -2.8); gira(L + 'UpLeg', 1, 0, 0, na ? Math.sin(J.br * 4 + o) * .3 : 0); if (!na) { const a = 1.3 * mv, q = (L === 'Left' ? .05 : -.05) * (1 - mv * .6), w = Math.sin(performance.now() / 700 + o) * .05; apunta(L + 'UpLeg', L + 'Leg', q, -Math.cos(a + w), -Math.sin(a + w)); apunta(L + 'Leg', L + 'Foot', q * .5, -Math.cos(a + .14 + w), -Math.sin(a + .14 + w)); gira(L + 'Foot', 1, 0, 0, .5) } } if (!na) gira('Neck', 1, 0, 0, -.75 * mv) } } if(air && largo32 && !sent){gira('Spine',1,0,0,.23*air);gira('RightUpLeg',1,0,0,-.65*air);gira('RightLeg',1,0,0,.42*air)}
 if(J.enAuto||J.sec||sent||sis?.abierto)J.pu=null; if (J.pu && !J.enAuto) { const p = J.pu; p.t += dt; const d = p.k === 3 ? .42 : .28, w = Math.sin(Math.min(1, p.t / d) * Math.PI); if (p.k === 3) { gira('RightUpLeg', 1, 0, 0, -1.55 * w); gira('Spine', 1, 0, 0, -.25 * w) } else { const L = p.k === 1 ? 'Left' : 'Right'; gira('Spine', 0, 1, 0, (p.k === 1 ? -.4 : .4) * w); gira('Spine',1,0,0,.09*w) } if (p.t > d) J.pu = null } if (REAL && crimen?.arma && !J.enAuto && !J.sec) { gira('RightArm', 1, 0, 0, -1.35); gira('LeftArm', 1, 0, 0, -1.1) } const posaTelefono32=!!(sis?.telefonoAbierto&&modo==='juego'&&!enEsp&&!J.enAuto&&!J.sec&&!J.silla&&!(J.alt>.18)&&!(REAL&&crimen?.arma));if(posaTelefono32){apunta('RightArm','RightForeArm',-.15,-.55,.65,.9);apunta('RightForeArm','RightHand',.12,.72,.48,.9);apunta('RightHand','RightHandMiddle1',.04,.88,.26,.9);muneca('Right',-.85,0,-.5);dedos('Right',.65)}telefonoMano32?.actualizar(posaTelefono32);if(posaTelefono32)telefonoMano32?.tocar?.(dt,apunta,dedos);const h0 = J.obj.children[0]; h0.position.y = (-(1 - Math.abs(Math.sin(f))) * (.028 + .03 * run) * k - .035 * run) * de; h0.position.x = Math.sin(f) * -.022 * k * (1 - run) * de; if (vuelta32 && v > .4 && !sent && !air && (REAL || SUP)) { const b = Math.floor(f / Math.PI + .5); if (b !== J.pi) { J.pi = b; if (SUP) mundos.huella(J.pos.x, J.pos.z, J.dir, b % 2 ? 1 : -1); pisada(v) } } }
let vuelta32 = 1, acP = null, buP = null
function pisada(v) { if (!AJ.sonido || SUP && mundos.sinAire()) return; if (!acP) { const X = window.AudioContext || window.webkitAudioContext; if (!X || !navigator.userActivation?.hasBeenActive) return; acP = new X(); buP = acP.createBuffer(1, 4000, acP.sampleRate); const d = buP.getChannelData(0); for (let i = 0; i < 4000; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 520) } const s = acP.createBufferSource(), k = acP.createBiquadFilter(), g = acP.createGain(); s.buffer = buP; const ag = cielo?.est.moj > .5; k.type = 'bandpass'; k.frequency.value = (ag ? 1900 : 620) * (.85 + Math.random() * .3); k.Q.value = .8; g.gain.value = (ag ? .10 : .16) * Math.min(1.3, .5 + v * .14); s.connect(k).connect(g).connect(acP.destination); s.start() }

// estetica propia: halo tenido, vineta curva, borde de color y grano que crece en lo oscuro
const op = { type: T.HalfFloatType, depthBuffer: true, stencilBuffer: true, samples: CFG.real ? 4 : 2 }, rt = new T.WebGLRenderTarget(4, 4, CFG.real ? { ...op, depthTexture: new T.DepthTexture(4, 4, T.UnsignedInt248Type, undefined, undefined, undefined, undefined, undefined, undefined, T.DepthStencilFormat) } : op), rAO = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }), br = [0, 1, 2, 3, 4].map(() => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }))
const pant = new T.Mesh(new T.PlaneGeometry(2, 2)), oc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), ps = new T.Scene(); pant.frustumCulled = false; ps.add(pant)
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', sm = (f, u) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 v;' + f, uniforms: u, depthTest: false, depthWrite: false })
const mB = sm('uniform sampler2D t;uniform vec2 p;uniform float u;void main(){vec3 c=texture2D(t,v).rgb*.25;for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);c+=texture2D(t,v+d*p).rgb*.125+texture2D(t,v+d*p*2.2).rgb*.0625;}float l=max(c.r,max(c.g,c.b));if(u>0.)c*=smoothstep(u,u*3.,l);gl_FragColor=vec4(min(c,vec3(24.)),1.);}', { t: { value: null }, p: { value: new T.Vector2() }, u: { value: 0 } })
const mF = sm(`uniform sampler2D t,b0,b1,b2,b3,b4;uniform float ti,ex,as,nu,fl,ll,vj;uniform vec3 tin;uniform float tl,gra,aoK,ne,dls32;uniform sampler2D tAO;uniform vec2 px;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec2 len(vec2 p,float ti,float am){vec2 o=vec2(0.);float t=tl;
for(int i=0;i<2;i++){float s=15.+17.*float(i);vec2 g=p*s,id=floor(g)+float(i)*31.;if(h(id)<am*.20){float a=fract(t*.05+h(id+5.)),R=(.10+.26*h(id+4.)*h(id+8.))*smoothstep(0.,.08,a)*(1.-smoothstep(.75,1.,a));vec2 d=fract(g)-.5-(vec2(h(id+1.),h(id+2.))-.5)*.45;d.y*=.88+.2*h(id+6.);float l=length(d);o-=d/s*(1.-smoothstep(R*.2,max(R,.00001),l))*1.25;}}
for(int i=0;i<2;i++){float s=5.5+4.*float(i),cx=floor(p.x*s),r=h(vec2(cx,float(i)*7.+2.));float ve=.10+.16*r,y=p.y*1.15+r*5.+t*ve;vec2 id=vec2(cx,floor(y)+float(i)*50.);float n=h(id+3.);if(n<am*.34){float f=fract(y),k=fract(t*(.22+.1*n)+n*7.),pa=.16+.5*(1.-smoothstep(.55,1.,k)*.9);float wx=(n-.5)*.5+sin(p.y*23.+n*30.)*.07;vec2 d=vec2(fract(p.x*s)-.5-wx,(f-pa)*s/1.15);float R=.13+.07*n,l=length(d*vec2(1.,.82));o-=d/s*(1.-smoothstep(R*.2,max(R,.00001),l))*1.2;float es=(1.-smoothstep(.02,.07,abs(d.x)))*step(0.,d.y)*(1.-smoothstep(.0,1.6,d.y));vec2 gt=vec2(d.x,fract(d.y*6.)-.5);o-=gt*vec2(1./s,.02)*(1.-smoothstep(.02,.10,length(gt*vec2(1.,.22))))*es*.6;}}
return o;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 c=v-.5;c.x*=as;float r2=dot(c,c);vec2 q=c;if(vj>0.){float R=length(q),A=R>0.?atan(q.y,q.x):0.,s6=1.0472;float ka=abs(mod(A+ti*.15*6.2832/10.,s6*2.)-s6);vec2 kq=R*vec2(cos(ka),sin(ka));q=mix(q,kq,smoothstep(.55,1.,vj)*.65);q+=vj*.028*vec2(sin(q.y*11.+ti*1.2566*2.),cos(q.x*10.+ti*1.2566*3.));q*=1.+vj*.06*sin(R*18.-ti*1.2566*4.);}q.x/=as;float ca=min(.00035,(.0004+r2*.0006)*gra)+vj*.012;if(ll>0.&&fl>.5)q+=len(v*vec2(as,1.),ti,ll);vec3 col=vec3(texture2D(t,q*(1.+ca)+.5).r,texture2D(t,q+.5).g,texture2D(t,q*(1.-ca)+.5).b);
if(gra<1.){
 vec2 uv32=q+.5;
 vec3 ce=texture2D(t,uv32).rgb;
 vec3 iz=texture2D(t,uv32-vec2(px.x,0.)).rgb, de=texture2D(t,uv32+vec2(px.x,0.)).rgb;
 vec3 ar=texture2D(t,uv32-vec2(0.,px.y)).rgb, ab=texture2D(t,uv32+vec2(0.,px.y)).rgb;
 vec3 ve=(iz+de+ar+ab)*.25;
 vec3 df=(ce-ve)*(.28+dls32);
 vec3 ajuste=clamp(df,-ce*.14,ce*.14);
 if(dls32>0.){
   vec3 bajo=min(ce,min(min(iz,de),min(ar,ab)));
   vec3 alto=max(ce,max(max(iz,de),max(ar,ab)));
   ajuste=clamp(ajuste,bajo-ce,alto-ce);
 }
 col=max(col+ajuste,0.);
 if(aoK>0.){float a=0.;for(int i=0;i<4;i++)a+=texture2D(tAO,q+.5+vec2(i<2?-1.:1.,i==0||i==2?-1.:1.)*px*1.5).r;col*=mix(1.,a*.25,aoK);}}
vec2 w=q+.5;vec3 g=texture2D(b0,w).rgb*.30+texture2D(b1,w).rgb*.26+texture2D(b2,w).rgb*.2+texture2D(b3,w).rgb*.14+texture2D(b4,w).rgb*.1;vec3 an=texture2D(b3,vec2(w.x*.55+.225,w.y)).rgb*.05;
float gl=dot(g,vec3(.33));col+=g*.105+gl*vec3(.016,.014,.012)+an*tin*fl;col*=ex;float vi=1.-smoothstep(.15,.5,dot(v-.5,v-.5));col*=mix(mix(.97,.85,gra),1.,vi);col=aces(col);
if(nu>0.){float z=0.,am=.5;vec2 k=v*vec2(as,1.)*2.4;for(int i=0;i<5;i++){vec2 a=floor(k),f=fract(k);f=f*f*(3.-2.*f);z+=am*mix(mix(h(a),h(a+vec2(1,0)),f.x),mix(h(a+vec2(0,1)),h(a+vec2(1,1)),f.x),f.y);k=k*2.03+vec2(ti*.35,0.);am*=.5;}col=mix(col,vec3(.055,.085,.09)*(.6+.9*z),smoothstep(z*.75,z*.75+.3,nu*1.35));}
if(vj>0.){float g0=dot(col,vec3(.333));vec3 f=.5+.5*cos(6.2832*(g0*1.4+length(c)*.8-ti*.2+vec3(0.,.33,.67)));col=mix(col,(col*.55+f*g0*1.5)*vec3(1.15,.95,1.25),vj*.8);}
float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,1.025);col=mix(col,col*tin*1.12,(1.-l)*.30);col=pow(max(col,vec3(0.)),vec3(1./2.2));
float n=h(gl_FragCoord.xy+fract(ti)*311.)+h(gl_FragCoord.yx*1.7+fract(ti*1.3)*97.)-1.;col+=n*mix(.055,.012,smoothstep(0.,.55,l))*gra;gl_FragColor=vec4(col*(1.-ne),1.);}`, { dls32: { value: 0 }, ne: { value: 0 }, t: { value: rt.texture }, ti: { value: 0 }, ex: { value: 2.7 }, as: { value: 1 }, nu: { value: 0 }, fl: { value: 1 }, ll: { value: 0 }, tl: { value: 0 }, gra: { value: 1 }, aoK: { value: 0 }, tAO: { value: rAO.texture }, px: { value: new T.Vector2() }, vj: { value: 0 }, tin: { value: V3(.80, 1.04, 1.0) }, ...Object.fromEntries(br.map((b, i) => ['b' + i, { value: b.texture }])) })
// sombra de contacto calculada en pantalla
const mAO = sm(`uniform sampler2D d;uniform mat4 ip;uniform vec2 px;uniform float pr;vec3 P(vec2 u){vec4 p=ip*vec4(u*2.-1.,texture2D(d,u).r*2.-1.,1.);return p.xyz/p.w;}void main(){vec3 p=P(v);if(-p.z>70.){gl_FragColor=vec4(1.);return;}vec3 a=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(px.x,0.)),c=P(v+vec2(0.,px.y))-p,e=p-P(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));float R=min(.09,.42*pr/-p.z),g=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.2832,s=0.;for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,an=g+float(i)*2.399;vec3 q=P(v+vec2(cos(an),sin(an)*pr/pr)*R*sqrt(f))-p;float l=dot(q,q);s+=max(0.,dot(q,n)-.02-.002*-p.z)/(l+.05)*smoothstep(.55,.10,l);}gl_FragColor=vec4(vec3(pow(max(0.,1.-s*.12),1.2)),1.);}`, { d: { value: rt.depthTexture }, ip: { value: new T.Matrix4() }, px: { value: new T.Vector2() }, pr: { value: 1 } })
if (CFG.seco) lluvia?.geometry.setDrawRange(0, 0)
let negro = 0, q = 1, W = 2, H = 2, enEsp = false, nube = 0, cargado = false, viaje = 0
const esp = crearEspacio(R, TL)
let ultimoAncho32=0,ultimoAlto32=0,ultimaEscala32=0,ultimoExtra32=-1,pendienteTam32=false
function talla(){
  pendienteTam32=false
  const w=innerWidth,h=innerHeight
  if(!(w>0&&h>0))return
  const d=Math.min(devicePixelRatio||1,CFG.real?(AJ.calidad===2?2:1.75):1.5)*(AJ.calidad===2?1:q)
  const extra=fluidez32.extraDLS()
  if(extra===ultimoExtra32&&w===ultimoAncho32&&h===ultimoAlto32&&d===ultimaEscala32)return
  const escala=Math.max(d,1/w,1/h)
  // DLS32 espacial. Mantener los pases 3D a escala interna. Solo elevar
  // la salida final con margen y hasta 12.5% por eje o 2 MP.
  const nativa=Math.min(devicePixelRatio||1,CFG.real?(AJ.calidad===2?2:1.75):1.5)
  const limite=Math.sqrt(2000000/(w*h))
  const salida=q>=.75&&q<1&&AJ.calidad!==2?Math.max(escala,Math.min(nativa,escala*(1+extra),limite)):escala
  R.setDrawingBufferSize(w,h,salida)
  if(mF.uniforms.dls32)mF.uniforms.dls32.value=salida/escala-1
  W=Math.floor(w*escala);H=Math.floor(h*escala)
  rt.setSize(W,H)
  br.forEach((b,i)=>b.setSize(Math.max(2,W>>(i+1)),Math.max(2,H>>(i+1))))
  espejo.setSize(Math.max(1,W>>1),Math.max(1,H>>1))
  rAO.setSize(Math.max(2,W>>1),Math.max(2,H>>1))
  cam.aspect=w/h;cam.updateProjectionMatrix();mF.uniforms.as.value=w/h
  ultimoAncho32=w;ultimoAlto32=h;ultimaEscala32=d;ultimoExtra32=extra
}
addEventListener('resize',()=>{if(!pendienteTam32){
  pendienteTam32=true
  requestAnimationFrame(()=>{if(pendienteTam32)talla()})
}})
const pase = (m, d) => { pant.material = m; R.setRenderTarget(d); R.render(ps, oc) }
const bal = new T.Vector4(), clipP = new T.Plane(V3(0, 1, 0), -.03)
const frenteE32 = V3(), arribaE32 = V3(), destinoE32 = V3()
const planosE32 = [clipP], ocultosE32 = []
function ocultarSombraE32(o) {
  if (o.userData.sombra) {
    ocultosE32.push(o)
    o.visible = false
  }
}
function espejar() {
  if (SUP || U.uE.value === 0) return
  const f = frenteE32.set(0,0,-1).applyQuaternion(cam.quaternion)
  const u = arribaE32.set(0,1,0).applyQuaternion(cam.quaternion)
  const p = cam.position
  camE.fov = cam.fov
  camE.near = .1
  camE.far = 220
  camE.aspect = cam.aspect
  camE.position.set(p.x,-p.y,p.z)
  f.y *= -1
  u.y *= -1
  camE.up.copy(u)
  camE.lookAt(destinoE32.copy(camE.position).add(f))
  camE.updateProjectionMatrix()
  camE.updateMatrixWorld()
  matE.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
    .multiply(camE.projectionMatrix).multiply(camE.matrixWorldInverse)
  const sueloPrevio = suelos.visible, planosPrevios = R.clippingPlanes
  const anterior = R.getRenderTarget()
  let completo = false
  try {
    suelos.visible = false
    S.traverseVisible(ocultarSombraE32)
    R.clippingPlanes = planosE32
    R.setRenderTarget(espejo)
    R.clear()
    R.render(S,camE)
    completo = true
  } finally {
    R.clippingPlanes = planosPrevios
    suelos.visible = sueloPrevio
    for (let i=0;i<ocultosE32.length;i++) ocultosE32[i].visible = true
    ocultosE32.length = 0
    // En éxito dibuja() enlaza rt inmediatamente, sin un cambio de destino extra.
    if (!completo) R.setRenderTarget(anterior)
  }
}
const TIN = V3(...(CFG.tin || [.80, 1.04, 1.0])), BL = V3(1, 1, 1), TINR = V3(...(CFG.tinReal || [1, 1, 1]))
function dibuja() { if ((REAL || SUP) && !enEsp && TR.tam > 1 && !J.enAuto) { cam.translateZ((TR.tam - 1) * 2.9); cam.translateY((TR.tam - 1) * 1.3); cam.position.y = Math.max((SUP ? mundos.altura(cam.position.x, cam.position.z) : 0) + .5, cam.position.y); cam.updateMatrixWorld() } const e = enEsp; if (lluvia?.visible && !e && !SUP) {
    const segundos32=performance.now()/1000
    actualizarLluvia32(segundos32, cam)
    U.oleaje32.value.set((segundos32*1.5)%1,mF.uniforms.ll.value)
  } else U.oleaje32.value.y=0; mF.uniforms.ne.value = negro; mF.uniforms.ex.value = e ? 1.15 : SUP ? 1.05 : REAL ? cielo.exp : 2.7; mF.uniforms.tin.value = e || SUP ? BL : REAL ? TINR : TIN; mF.uniforms.px.value.set(1 / W, 1 / H); mF.uniforms.gra.value = e ? 0 : SUP ? .04 : CFG.real ? .12 : .18; mF.uniforms.aoK.value = 0; if (REAL && !e) cielo.sombras(real.g, J.enAuto ? C.pos : J.pos); mF.uniforms.nu.value = nube; mF.uniforms.vj.value = viaje; mF.uniforms.fl.value = e || SUP ? 0 : 1; if (!e) espejar(); else { esp.cam.aspect = cam.aspect; esp.cam.fov = cam.aspect < 1 ? 62 : 42; esp.cam.updateProjectionMatrix() } R.setRenderTarget(rt); R.clear(); if (SUP && !e && mundos.sinAire()) { mundos.cielo(cam); R.render(esp.S, esp.cam); R.clearDepth() } R.render(e ? esp.S : S, e ? esp.cam : cam); if (e && nave?.tipo && !esp.bajar?.nube) { R.clearDepth(); R.render(nave.S, nave.cam) } if (CFG.real && !e && (AJ.calidad || q > .6)) { mAO.uniforms.ip.value.copy(cam.projectionMatrixInverse); mAO.uniforms.px.value.set(1 / W, 1 / H); mAO.uniforms.pr.value = cam.projectionMatrix.elements[5] * .5; pase(mAO, rAO); mF.uniforms.aoK.value = .48 } let a = rt; br.forEach((b, i) => { mB.uniforms.t.value = a.texture; mB.uniforms.p.value.set(1 / a.width, 1 / a.height); mB.uniforms.u.value = i ? 0 : .28; pase(mB, b); a = b }); mF.uniforms.ti.value = performance.now() / 1000 % 10; mF.uniforms.tl.value = performance.now() / 1000 % 900; uL_.t.value = performance.now() / 1000 % 1000; pase(mF, null) }

// lluvia: cada gota cae en el mundo alrededor de la camara; bajo techo no llueve
// 2080 s es un múltiplo de los períodos de traslación de X e Y.
const uL = { t: { value: 0 }, c: { value: V3() } }
function actualizarLluvia32(tiempo, camara) {
  uL.t.value = tiempo % 2080
  uL.c.value.copy(camara.position)
}
if (CFG.lluvia) { const n = CFG.lluvia, a = new Float32Array(n * 6), h = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = Math.random() * 26, y = Math.random() * 16, z = Math.random() * 26; a.set([x, y, z, x, y, z], i * 6); h[i * 2 + 1] = 1 } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('h', new T.BufferAttribute(h, 1)); const m = new T.LineSegments(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...uL, te4: { value: [0, 1, 2, 3].map(i => new T.Vector4(...((CFG.techos || [[-12.7, -20.4, 12.7, -7.6, 5.9], [-9.6, -34, 9.6, -27, 5]])[i] || [0, 0, 0, 0]).slice(0, 4))) }, teh: { value: [0, 1, 2, 3].map(i => (CFG.techos || [[-12.7, -20.4, 12.7, -7.6, 5.9], [-9.6, -34, 9.6, -27, 5]])[i]?.[4] || 0) }, col: { value: V3(...(CFG.gota || [.5, .4, .45])) } }, vertexShader: `attribute float h;uniform float t,teh[4];
uniform vec4 te4[4];
uniform vec3 c;
varying float a;
void main(){
  vec3 p=position;
  p.y-=t*11.;
  p.x+=t*.9;
  vec3 o=vec3(13.,6.,13.);
  p=mod(p-c+o,vec3(26.,16.,26.))-o+c;

  // Reutilizar el segmento que acaba de cruzar el suelo. El viento
  // sigue moviendo la gota virtual, así que recuperamos el punto de impacto.
  float edad=max(0.,-p.y/11.);
  p.x-=edad*.9;
  bool techo=false;
  for(int i=0;i<4;i++){
    vec4 b=te4[i];
    if(p.x>b.x&&p.x<b.z&&p.z>b.y&&p.z<b.w&&p.y<teh[i])techo=true;
  }
  if(techo||edad>=.19){
    a=0.;
    gl_Position=vec4(2.,2.,2.,1.);
    return;
  }
  if(p.y>=0.){
    a=mix(.35,.0,h)*(1.-smoothstep(3.,14.,distance(p,c)));
    p+=h*vec3(-.03109,.38,0.);
  }else{
    // Arco balístico corto. Ambos extremos comparten el mismo origen.
    float f=fract(dot(position,vec3(.713,.971,.329)));
    float v=.66+.26*f;
    float vida=2.*v/9.81;
    float dt=max(0.,edad-.014*h);
    float angulo=6.2831853*fract(f*17.);
    p.xz+=vec2(cos(angulo),sin(angulo))*(.45+.35*f)*dt;
    p.y=max(0.,dt*(v-4.905*dt));
    a=.29*(1.-.85*h)*(1.-smoothstep(.02,vida,edad))
      *(1.-smoothstep(2.,8.,distance(p,c)));
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`, fragmentShader: 'uniform vec3 col;varying float a;void main(){gl_FragColor=vec4(col*a,1.);}' })); m.frustumCulled = false; m.userData.sombra = 1; S.add(m); lluvia = m; mF.uniforms.ll.value = 1
  U.cubiertas32=m.material.uniforms.te4
  U.altura32=m.material.uniforms.teh
}

// control
const K = {}, mira = { y: .25, p: .10 }, toque = { x: 0, y: 0 }; let modo = 'menu', cine = null, trauma = 0, pasoAnt = 0
const LUG = CFG.lugares || { bencinera: { n: 'La bencinera', j: [-1.5, -11.6, Math.PI], y: .55, cam: [[15, 9, 6], [9, 2.2, -2], [2.5, 1.5, -5.5]], ver: [[0, 4, -14], [0, 2, -14], [-1.5, 1.4, -11.6]] }, auto: { n: 'El auto', auto: 1, j: [3.1, -9.2, 2.75], cam: [[8, .5, 1], [7.4, .7, -4.5], [6.2, 1.3, -3.6]], ver: [[3, .8, -9], [3.1, .7, -9.2], [3.1, .8, -9.2]] }, hotel: { n: 'El hotel', j: [-14.5, 1.6, .1], y: Math.PI + .5, cam: [[-30, 9, -3.5], [-22, 4, -2], [-16.6, 1.7, -1.4]], ver: [[-10, 9, 8], [-12, 5, 8], [-14.5, 1.6, 1.6]] } }
const BAJA = [-33.45, -70.66]
let vuelta = null
function volver() { if (esp.bajar || esp.viajando()) return; if (origen && !REAL) { const o = origen; aterrizar(o[0], o[1], o[2]); return } modo = 'baja'; $('nav').hidden = true; viaje = Math.min(viaje, .5); const f = () => esp.lanzar(...BAJA, 6.5, () => cargado, () => { enEsp = false; nube = 1; const [x, z] = vuelta || [J.pos.x, J.pos.z]; LUG._v = { j: [x, z, .4], y: .55, cam: [[x + 9, 6, z + 9], [x + 5, 3, z + 5], [x + 1.6, 1.7, z + 2.1]], ver: [[x, 2, z], [x, 1.6, z], [x, 1.4, z]] }; ir('_v', true); const g = coh.g.position; if (nave.tipo === 'cohete') coh.pon(V3(g.x, 0, g.z), 0, coh.dir); nave.ver(null) }); f() }
// ---- cohete y otros mundos
function aEspacio(n, up, tipo) { enEsp = true; modo = 'espacio'; negro = 0; calB.hidden = true; nave.ver(tipo || null); if (n === 'Tierra') esp.salir(...(REAL ? real.coord(J.pos) : BAJA)); else esp.salirDe(n, up); mostrar(); $('nav').hidden = false; $('ini').hidden = true; $('ay').textContent = ''; document.exitPointerLock?.() }
function llamarCohete() { if (!coh || J.enAuto || J.sec || sube || modo !== 'juego') return false; if (REAL && real.bajoTecho(J.pos)) { aviso('Sal a la calle para que pueda bajar.'); return false } if (coh.listo && Math.hypot(coh.g.position.x - J.pos.x, coh.g.position.z - J.pos.z) < 60) { aviso('El cohete ya está cerca.'); return false } let m = null; for (const d of [13, 17, 22, 10, 28, 8]) { for (let k = 0; k < 12 && !m; k++) { const a = J.dir + (k & 1 ? 1 : -1) * Math.ceil(k / 2) * .524, q = V3(J.pos.x + Math.sin(a) * d, 0, J.pos.z + Math.cos(a) * d), w = q.clone(); if (REAL) real.choca(q, 2.4, 1); else if (!SUP) choca(q, 2.4, 1); if (q.distanceTo(w) < .02 && !(REAL && real.enAgua(q.x, q.z)) && !(!REAL && !SUP && (CFG.techos || []).some(b => q.x > b[0] - 2 && q.x < b[2] + 2 && q.z > b[1] - 2 && q.z < b[3] + 2))) m = q } if (m) break } if (!m) { aviso('No hay espacio para que baje. Busca una calle ancha o una plaza.'); return false } coh.sinAire = !!SUP && mundos.sinAire(); coh.llamar(m, alturaSuelo(m.x, m.z), J.dir); aviso('Viene bajando. Aléjate un poco.', 4) }
function abordar() { if (!coh.listo || modo !== 'juego') return; sis?.cerrar(); J.vel.set(0, 0, 0); J.alt = J.vy = 0; J.sec = J.silla = null; J.enAuto = false; J.obj.visible = false; vuelta = [J.pos.x, J.pos.z]; origen = REAL ? [...real.coord(J.pos), real.nombre] : SUP ? origen : null; for (const k in K) K[k] = 0; coh.motor = motor; coh.sinAire = !!SUP && mundos.sinAire(); modo = 'sube'; sube = { t: 0, como: 'cohete' }; $('tac').hidden = true; $('ay').textContent = ''; coh.prende(); offC.copy(cp).sub(coh.g.position) }
const offC = V3(), v3 = V3()
function camCohete(dt) { const g = coh.g.position, h = coh.h, d = coh.dir, sale = coh.estado === 'vuela', lejos = innerWidth < innerHeight ? 1.5 : 1; if (sale ? h < 34 : h < 200) { const a = d + (sale || coh.estado === 'cuenta' ? .16 : .30), r = 20 * lejos; v1.set(g.x + Math.sin(a) * r, 0, g.z + Math.cos(a) * r); choca(v1, .5, 1); v1.y = Math.max(alturaSuelo(v1.x, v1.z), coh.y0 - 1) + 1.7; if (sube.t < .05 && sube.como === 'posa') cp.copy(v1); cp.lerp(v1, 1 - Math.exp(-2.6 * dt)); offC.copy(cp).sub(g); cm.lerp(v2.set(g.x, g.y + 6.4, g.z), 1 - Math.exp(-(sale ? 9 : 7) * dt)) } else { v3.set(Math.sin(d + 2.5) * 17 * lejos, 12.5, Math.cos(d + 2.5) * 17 * lejos); offC.lerp(v3, 1 - Math.exp(-1.5 * dt)); cp.copy(g).add(offC); cm.lerp(v2.set(g.x, g.y + 1.5, g.z), 1 - Math.exp(-14 * dt)); if (cm.distanceTo(v2) > 14) cm.copy(v2) } }
function pasoCohete(dt) { const q = sube; q.t += dt
  if (q.como === 'posa') { $('ay').textContent = coh.h > .5 ? `Altura ${num(coh.h)} m · ${num(-coh.vel * 3.6)} km/h` : ''; negro = Math.max(0, negro - dt * 1.4); nube = Math.max(0, nube - dt); if (coh.listo && (q.f = (q.f || 0) + dt) > 1.1) { const a = coh.dir, g = coh.g.position; J.pos.set(g.x + Math.sin(a) * 4.5, 0, g.z + Math.cos(a) * 4.5); J.pos.y = alturaSuelo(J.pos.x, J.pos.z); J.alt = J.vy = 0; J.dir = a; mira.y = a + Math.PI; mira.p = SUP && mundos.vecino() != null ? -.13 : .04; J.obj.visible = true; sube = null; $('ay').textContent = ''; libre(); if (SUP) alPosarse32() } return }
  const n = 3 - Math.floor(q.t); $('ay').textContent = coh.estado === 'cuenta' ? n > 0 ? String(n) : 'Despegue' : `${num(coh.h)} m · ${num(coh.vel * 3.6)} km/h`; if (coh.estado !== 'vuela') return; const f = suave(8.2, 9.4, coh.tv); if (SUP && mundos.sinAire()) negro = f; else nube = Math.max(nube, f)
  if (coh.tv > 9.4) { sube = null; const de = SUP, up = SUP ? mundos.up.clone() : null, w = coh.g.position.clone(), h = nube; coh.quita(); J.obj.visible = true; if (de) cerrarMundo(); else coh.g.position.copy(w); aEspacio(de || 'Tierra', up, 'cohete'); nube = de ? 0 : h } }
let guardaM = null, traje = null, transecto32=null
function alPosarse32(){
 const m=misiones32[SUP]
 if(!m?.superficie)return
 transecto32={x:J.pos.x,z:J.pos.z,y:alturaSuelo(J.pos.x,J.pos.z),leido:false}
 aviso(SUP+' · '+mundos.dato.temp+' · '+m.tipo+' · '+m.equipo+' · Recorre 12 m para medir el relieve simulado.',9)
}
function explorar32(){
 if(!SUP||!transecto32||transecto32.leido||sube||J.alt>.05||sis?.abierto||TR.vuela||modo!=='juego')return
 const lectura=medir32(transecto32,J.pos,mundos.dato.g)
 if(lectura)aviso('Relieve simulado · '+lectura.distancia.toFixed(1)+' m · Desnivel '+lectura.desnivel.toFixed(2)+' m · ΔEp (10 kg) '+lectura.trabajo.toFixed(1)+' J',8)
}
function entrarMundo(n, dir) { if (REAL) { origen = [...real.coord(J.pos), real.nombre]; salirReal() } if (SUP) cerrarMundo(); mundos.entrar(n, dir, variante32(n)); SUP = n; const q = new Set([mundosG, coh.g, ...cohX, solL, solL.target, amb, J.obj, ...vivas]); guardaM = { oc: S.children.filter(o => !q.has(o) && o.visible), amb: [amb.color.clone(), amb.groundColor.clone(), amb.intensity], fog: S.fog.color.clone(), den: S.fog.density, far: cam.far, c: C.pos.clone(), fr: FR.position.clone() }; for (const o of guardaM.oc) o.visible = false; S.background = null; cam.far = 7000; cam.updateProjectionMatrix(); C.pos.set(1e5, 0, 1e5); FR.position.set(1e6, -500, 0); OV.visible = false
  const m = mundos.dato, l = mundos.luz(); S.fog.color.copy(l.niebla); S.fog.density = 0; amb.color.copy(l.amb); amb.groundColor.copy(l.suelo); amb.intensity = 2.6; solL.color.copy(l.sol); solL.intensity = 2.4; J.enAuto = false; J.sec = J.silla = null; J.vel.set(0, 0, 0); J.alt = J.vy = 0; J.obj.visible = false; ponTraje(true); coh.motor = motor; coh.sinAire = mundos.sinAire(); coh.polvo = l.polvo; const p = V3(0, 0, 0), a = mundos.vecino() ?? Math.atan2(mundos.sol.x, mundos.sol.z) + 2.2; coh.llamar(p, alturaSuelo(0, 0), a); J.pos.set(Math.sin(a) * 4.5, 0, Math.cos(a) * 4.5); J.pos.y = alturaSuelo(J.pos.x, J.pos.z); J.dir = a; if (n === 'Marte') { mar.pon(mundos.altura, Math.sin(a + 2.5) * 19, Math.cos(a + 2.5) * 19, motor); mundos.solidos = mar.solidos } modo = 'sube'; sube = { t: 0, como: 'posa' }; enEsp = false; nave.ver(null); $('nav').hidden = true; $('ini').hidden = true; $('tac').hidden = true; cp.set(0, 3, 20); offC.set(0, 0, 0) }
function cerrarMundo() { if (!SUP) return; transecto32=null; mundos.salir(); mar.quita(); coh.quita(); ponTraje(false); SUP = null; const g = guardaM; for (const o of g.oc) o.visible = true; S.background = NIEBLA; amb.color.copy(g.amb[0]); amb.groundColor.copy(g.amb[1]); amb.intensity = g.amb[2]; solL.intensity = 0; S.fog.color.copy(g.fog); S.fog.density = g.den; cam.far = g.far; cam.updateProjectionMatrix(); C.pos.copy(g.c); FR.position.copy(g.fr); J.pos.set(...(CFG.jpos || [-1.5, 0, -11.6])); J.alt = J.vy = 0; J.obj.visible = true; vuelta = null; guardaM = null; negro = 0 }
function bajarMundo(n) { if (!mundos?.puede(n) || esp.bajar || esp.viajando() || !enEsp) return false; const dir = mundos.sitio(n); modo = 'baja'; $('nav').hidden = true; esp.lanzarA(n, dir, 5.5, () => cargado, () => { negro = 1; entrarMundo(n, dir) }); return true }
function irMundo(n) { if (!mundos || J.enAuto || J.sec || sube || enEsp) return false; if (SUP === n) return false; sis?.cerrar(); negro = 1; entrarMundo(n, null) }
function ponerMotor(v) { motor = !!v; if (coh) coh.motor = motor; try { localStorage.setItem('motor32', motor ? '1' : '0') } catch { } if (motor) aviso('Motor estelar instalado: ya puedes viajar a otras estrellas y galaxias.', 7); bloqueos() }
// traje: burbuja de vidrio y mochila de aire
function ponTraje(v) { if (!traje) { traje = [new T.Mesh(new T.SphereGeometry(.185, 32, 24), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { s: { value: V3(0, 1, 0) }, k: { value: 1 } }, vertexShader: 'varying vec3 n,w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'varying vec3 n,w;uniform vec3 s;uniform float k;void main(){vec3 v=normalize(cameraPosition-w),m=normalize(n);float f=pow(1.-max(dot(m,v),0.),3.2);float e=pow(max(dot(m,normalize(v+s)),0.),180.);gl_FragColor=vec4(vec3(.72,.86,.95)*f*.8+vec3(1.,.96,.88)*e*3.,(f*.55+e)*k);}' })), new T.Group()]; const m = new T.MeshStandardMaterial({ color: 0x8d9296, roughness: .55, metalness: .3, envMap: cubo.texture }), k = new T.MeshStandardMaterial({ color: 0x23272c, roughness: .6, metalness: .5 }); const a = (g, x, y, z, q = m) => { const o = new T.Mesh(g, q); o.position.set(x, y, z); traje[1].add(o) }; a(new T.BoxGeometry(.25, .34, .09), 0, 0, 0); a(new T.CylinderGeometry(.046, .046, .32, 18), -.07, 0, -.065, k); a(new T.CylinderGeometry(.046, .046, .32, 18), .07, 0, -.065, k); a(new T.TorusGeometry(.105, .016, 10, 32), 0, .20, .14, k); S.add(...traje) } for (const o of traje) { o.visible = !!v; o.frustumCulled = false } }
function pasoTraje() { if (!traje?.[0].visible) return; const h = J.h.Head, e = J.h.Spine2 || J.h.Spine1, k = TR.tam; for (const o of traje) o.scale.setScalar(k); h.getWorldPosition(traje[0].position); traje[0].position.y += .085 * k; e.getWorldPosition(traje[1].position); e.getWorldQuaternion(qa); traje[1].quaternion.copy(J.obj.quaternion); traje[1].position.x -= Math.sin(J.dir) * .19 * k; traje[1].position.z -= Math.cos(J.dir) * .19 * k; traje[1].position.y += .06 * k; const v = J.obj.visible; traje[0].material.uniforms.k.value = v ? 1 : 0; traje[0].material.uniforms.s.value.copy(mundos.sol); traje[1].visible = v }
let mundosG = null, cohX = []
// llegar al espacio: siempre desde donde esta el personaje, en una sola toma
function despegar(como) { vuelta = [J.pos.x, J.pos.z]; modo = 'sube'; sube = { t: 0, y: J.pos.y, como }; $('ay').textContent = ''; $('tac').hidden = true; for (const k in K) K[k] = 0 }
let sube = null, reloj = 0
const OV = new T.Group(); OV.visible = false; S.add(OV)
{ const per = [[0, .62], [.5, .58], [.95, .36], [1.15, .16], [2.6, .02], [3.1, -.10], [2.9, -.2], [1.7, -.42], [.9, -.5], [0, -.52]].map(q => new T.Vector2(q[0], q[1])).reverse(), m = new T.MeshStandardMaterial({ color: 0x7d868c, metalness: 1, roughness: .28, envMap: cubo.texture, envMapIntensity: 2.4 }); OV.add(new T.Mesh(new T.LatheGeometry(per, 64), m)); const cu = new T.Mesh(new T.SphereGeometry(.95, 32, 16, 0, 7, 0, 1.5), new T.MeshStandardMaterial({ color: 0x0b1a22, metalness: .4, roughness: .08, envMap: cubo.texture, envMapIntensity: 3, emissive: 0x1b7f8a, emissiveIntensity: .5 })); cu.position.y = .22; OV.add(cu)
  for (let i = 0; i < 18; i++) { const l = new T.Mesh(new T.SphereGeometry(.075, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff })); const a = i / 18 * 6.2832; l.position.set(Math.cos(a) * 2.55, -.24, Math.sin(a) * 2.55); l.userData.a = i; OV.add(l) } OV.userData.l = OV.children.slice(2)
  const h = new T.Mesh(new T.CylinderGeometry(.55, 2.1, 1, 40, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { k: { value: 1 }, t: uL_.t }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k,t;void main(){float b=.55+.45*sin(u.y*46.+t*9.);gl_FragColor=vec4(vec3(.35,1.,.86)*(.05+.10*b)*k*smoothstep(0.,.15,u.y),1.);}' })); h.userData.sombra = 1; OV.add(h); OV.userData.h = h }
// el brebaje: una fruta que brilla y no es de este mundo
const FR = new T.Group(); S.add(FR); { const p = CFG.fruta || [7.2, -6.6]; FR.position.set(p[0], 0, p[1]); for (let i = 0; i < 5; i++) { const g = new T.Group(), a = i * 1.26, q = i ? .16 : 0, e = i ? .5 + .1 * i : 1; const t = new T.Mesh(new T.CylinderGeometry(.018, .03, .3, 10), new T.MeshBasicMaterial({ color: 0x4a6f78 })); t.position.y = .15; const c = new T.Mesh(new T.SphereGeometry(.13, 24, 12, 0, 7, 0, 1.7), new T.MeshBasicMaterial({ color: new T.Color().setHSL(.78 + i * .05, .95, .55).multiplyScalar(2.6) })); c.position.y = .28; c.scale.y = .8; g.add(t, c); g.position.set(Math.cos(a) * q, 0, Math.sin(a) * q); g.scale.setScalar(e); FR.add(g) } }
function eventos(dt, on) { const O = OV.userData; reloj += on && !J.sec ? dt : 0; const t = performance.now() / 1000; FR.children.forEach((g, i) => g.children[1].material.color.setHSL((t * .06 + i * .07) % 1, .95, .55).multiplyScalar(2 + Math.sin(t * 2 + i)))
  if (sube?.como === 'cohete' || sube?.como === 'posa') return pasoCohete(dt)
  if (!OV.visible && on && !SUP && !J.enAuto && reloj > (CFG.ovni || 70) && !O.no) { OV.visible = true; O.t = 0; O.x = J.pos.x; O.z = J.pos.z; const a = J.dir; O.x += Math.sin(a) * 9; O.z += Math.cos(a) * 9; [O.x, O.z] = (REAL ? (x, z) => [x, z] : CFG.cielo || ((x, z) => [cl(x, -22, 22), cl(z, -5, 2)]))(O.x, O.z) }
  if (OV.visible) { O.t += dt; const e = suave(0, 5, O.t), y = lerp(70, 7.4, e) + Math.sin(t * 1.3) * .15; if (sube?.como === 'ovni') { O.x = J.pos.x; O.z = J.pos.z } OV.position.set(O.x + (1 - e) * 60, sube?.como === 'ovni' ? Math.max(y, J.pos.y + 3.4) : y, O.z - (1 - e) * 40); OV.rotation.set(Math.sin(t * .9) * .05, t * .5, Math.cos(t * .7) * .05); O.l.forEach(l => { const a = l.userData.a; if (a != null) l.material.color.setHSL(.5 + .12 * Math.sin(t * 3 + a), .9, .6).multiplyScalar(1 + 3 * Math.max(0, Math.sin(t * 6 - a * .7))) }); const h = OV.position.y; O.h.scale.set(1, h, 1); O.h.position.y = -h / 2; O.h.material.uniforms.k.value = suave(4.6, 6, O.t); vivas[3].position.set(O.x, 3, O.z); vivas[3].color.setRGB(.4, 1, .9); vivas[3].intensity = 40 * e
    if (on && O.t > 5.5 && !J.enAuto && !J.sec && Math.hypot(J.pos.x - O.x, J.pos.z - O.z) < 1.5) despegar('ovni'); if (O.t > 60 && !sube) { OV.visible = false; reloj = 0 } }
  if (sube) { const q = sube; q.t += dt; const e = q.como === 'ovni' ? 4.2 : 7; if (q.como !== 'ovni') viaje = suave(0, 3, q.t); J.pos.y = q.y + (q.como === 'ovni' ? 9 * suave(.3, e, q.t) : 5 * suave(2.5, e, q.t)); J.dir += dt * (q.como === 'ovni' ? 1.4 : .5); nube = suave(e - 1.1, e, q.t); if (q.t >= e) { sube = null; OV.visible = false; O.no = 1; reloj = 0; aEspacio('Tierra', null, q.como === 'ovni' ? 'ovni' : null); if (q.como === 'fruta') setTimeout(() => modo === 'espacio' && guiar('agujero negro'), 9000) } }
  else if (!enEsp) viaje = Math.max(0, viaje - dt * .12) }
// guia: entiende lo que quieres ver y te lleva
const ALIAS = [[/supernova|estrella que muere|cassiopeia/, 'Supernova'], [/sagitario|centro de la galaxia|sgr/, 'Sagitario A*'], [/agujero|hoyo negro|black|cygnus/, 'Agujero negro'], [/cometa|encke/, 'Cometa Encke'], [/via lactea|nuestra galaxia|la galaxia/, 'Vía Láctea'], [/m31|andromeda/, 'Andrómeda'], [/m33/, 'Triángulo'], [/m51|whirlpool|remolino/, 'Remolino'], [/m101/, 'Molinete'], [/m104/, 'Sombrero'], [/magallanes/, 'Gran Nube de Magallanes'], [/1300|barrada/, 'NGC 1300'], [/universo|cumulo|galaxias/, 'Galaxias cercanas'], [/proxima b|exoplaneta/, 'Próxima b'], [/trappist.*e\b/, 'TRAPPIST-1 e'], [/trappist/, 'TRAPPIST-1'], [/proxima/, 'Próxima Centauri'], [/centauri/, 'Alfa Centauri A'], [/estrella mas cercana/, 'Próxima Centauri'], [/casa|volver|barrio|tierra/, 'Tierra']]
const llano = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
function guiar(t) { const n = llano(t), M = [...ALIAS, ...Object.keys(esp.cuerpos).map(k => [new RegExp('\\b' + llano(k).replace(/[*.+]/g, '\\$&')), k]), [/anillo/, 'Saturno'], [/viento|tormenta/, 'Neptuno'], [/mancha/, 'Júpiter'], [/volcan/, 'Ío'], [/oceano|hielo/, 'Europa'], [/geiser|nitrogeno/, 'Tritón'], [/lluvia|metano|mar/, 'Titán']], m = M.find(q => q[0].test(n)); if (!m) { $('dis').textContent = 'Eso todavía no lo tengo. Pídeme un planeta, una luna, una estrella, una galaxia, una supernova o un agujero negro.'; return null } if (/aterriza|baja|pisa|camina/.test(n) && mundos?.puede(m[1]) && esp.est.foco === m[1]) { bajarMundo(m[1]); return m[1] } viajarA(m[1]); return m[1] }
// estrellas y galaxias piden el motor estelar de los marcianos
const LEJOS = { estrellas: 1, galaxias: 1 }
function viajarA(n) { if (esp.bajar || modo !== 'espacio' || !esp.cuerpos[n]) return false; if (!motor && LEJOS[esp.cuerpos[n].grupo]) { $('dis').textContent = 'Con este cohete no se llega a ' + n + ': la estrella más cercana queda a más de setenta mil años. En Marte hay quienes saben cómo. Ve a Marte y aterriza.'; return false } esp.ir(n); mostrar(); return true }
function ir(k, cielo) { if (!cargado || !LUG[k]) return; if (SUP) cerrarMundo(); if (!cielo) { coh?.quita(); nave?.ver(null) } entradaPortada = modo === 'intro'; if (REAL && !cielo) salirReal(); const l = LUG[k]; J.enAuto = !!l.auto; if (l.auto) { C.pos.set(l.j[0], 0, l.j[1]); C.dir = l.j[2]; C.v = 0 } else { J.pos.set(l.j[0], 0, l.j[1]); J.dir = l.j[2]; mira.y = l.y } J.obj.visible = true; J.sec = null; C.ab = 0; J.vel.set(0, 0, 0); mira.p = .1; const alto = cielo ? { cam: [[l.cam[0][0] * 1.4, 210, l.cam[0][2]], [l.cam[0][0] * 1.2, 70, l.cam[0][2]], ...l.cam], ver: [[l.ver[0][0], 0, l.ver[0][2]], [l.ver[0][0], 0, l.ver[0][2]], ...l.ver] } : l; cine = { l: alto, t: 0, d: cielo ? 9.5 : 7 }; if (cielo) { cp.set(...alto.cam[0]); cm.set(...alto.ver[0]) } modo = 'cine'; $('ini').hidden = true; if(entradaPortada&&movRed32.matches){cp.set(...alto.cam.at(-1));cm.set(...alto.ver.at(-1));return libre()} document.body.classList.add('cine') }
const libre = () => { entradaPortada = false; modo = 'juego'; cine = null; document.body.classList.remove('cine'); $('tac').hidden = !!sis }
const seguir = () => { $('ini').hidden = true; libre() }
const menu = () => { if (enEsp) return; if (modo === 'menu') return seguir(); $('est').textContent = 'Pausa. Elige un lugar o sigue donde estabas.'; if (!$('seg32')) { const b = document.createElement('button'); b.id = 'seg32'; b.type = 'button'; b.textContent = 'Seguir jugando'; b.onclick = seguir; $('lug').prepend(b) } modo = 'menu'; cine = null; document.body.classList.remove('cine'); $('ini').hidden = false; $('tac').hidden = true; $('ay').textContent = ''; document.exitPointerLock?.() }
const enAutoLocal = p => { const dx = p.x - C.pos.x, dz = p.z - C.pos.z, c = Math.cos(C.dir), s = Math.sin(C.dir); return [dx * c - dz * s, dx * s + dz * c] }, delAuto = (x, z, o) => { const c = Math.cos(C.dir), s = Math.sin(C.dir); return o.set(C.pos.x + x * c + z * s, C.pos.y, C.pos.z - x * s + z * c) }
const ASI = [0, .22, -.70]
// secuencia: camina a la puerta, estira la mano, la abre, se sienta, cierra. Para bajar, al reves.
const TR = { vel: 1, salto: 3.7, vuela: 0, tam: 1, ki: 0, grav: 1, lento: 1, fant: 0, autov: 0, fuerza: 0, hielo: 0, fov: 0 }, TR0 = { ...TR }; window.TR = TR
const enCiudad = f => () => { if (REAL) return f(); aviso('Ese truco es para la ciudad. Viaja desde el Mapa.'); return false }
// nombre, accion, estado (si se prende y apaga)
// Concierto de siete movimientos, a 140 BPM. Un único reloj musical.
const actos32=['Eclipse','Sobrecarga','Dimensión negra','Ascensión','Recuerdo','Mutación','Pulso infinito']
const pulso32=60/140
let directo32=null, lente32=false
// Partitura original de 112 pulsos (48 s), repetida en sesiones de 16 min.
// El reloj UTC permite incorporar oyentes a la fase en curso sin un servidor.
const DURACION_DIRECTO32=112*pulso32
const SESION_DIRECTO32=20*DURACION_DIRECTO32
const moduloDirecto32=(x,m)=>((x%m)+m)%m
function relojDirecto32(ms=Date.now()){
 const t=ms/1000, sesion=Math.floor(t/SESION_DIRECTO32)
 const total=moduloDirecto32(t,SESION_DIRECTO32), fase=moduloDirecto32(total,DURACION_DIRECTO32)
 return {sesion,total,fase,acto:Math.min(6,Math.floor(fase/(16*pulso32)))}
}
function diferenciaDirecto32(a,b){
 return moduloDirecto32(a-b+DURACION_DIRECTO32/2,DURACION_DIRECTO32)-DURACION_DIRECTO32/2
}
let ultimoIngresoDirecto32=null,ultimoAvisoDirecto32=null,ultimoChequeoDirecto32=-Infinity,bufferMusicalDirecto32=null
function puedeDirecto32(){
 return cargado&&modo==='juego'&&!SUP&&!enEsp&&!sube&&!bajando&&!cargaMapa32&&!mar32.activa&&!instancia32
}
let proximoAvisoDirecto32=0
function avisoDirecto32(){
 const ahora=performance.now()
 if(ahora-ultimoChequeoDirecto32<1000)return
 ultimoChequeoDirecto32=ahora
 if(document.hidden||!sis||sis.abierto||directo32||!puedeDirecto32()||J.enAuto||J.sec||J.alt>.18)return
 const ahoraMs=Date.now()
 if(ahoraMs<proximoAvisoDirecto32||!document.getElementById('avisosEscena32')?.checked)return
 const {sesion}=relojDirecto32(ahoraMs)
 if(ultimoAvisoDirecto32===sesion||ultimoIngresoDirecto32===sesion)return
 // Al vencer el plazo, comprobar si otra pestaña ya mostró el aviso.
 const dia=86400000
 try{
  const key='avisoDirecto32:'+document.title
  const anterior=Number(localStorage.getItem(key))
  if(anterior>0&&Number.isFinite(anterior)&&ahoraMs<anterior+dia){
   proximoAvisoDirecto32=anterior+dia
   return
  }
  localStorage.setItem(key,String(ahoraMs))
 }catch{
  proximoAvisoDirecto32=(sesion+1)*SESION_DIRECTO32*1000
  return
 }
 proximoAvisoDirecto32=ahoraMs+dia
 ultimoAvisoDirecto32=sesion
 aviso('Siete mareas en curso · abre tu teléfono para unirte',5)
}
const conciertoTelefono32={
 estado(){const t=relojDirecto32();return {sesion:t.sesion,movimiento:actos32[t.acto],activo:!!directo32,puede:puedeDirecto32(),auto:AJ.conciertoAuto===true}},
 entrar(){if(directo32){sis?.cerrar();return true}return iniciarDirecto32()},
 salir(){finDirecto32()},
 activarAuto(v){AJ.conciertoAuto=!!v;try{localStorage.setItem('ajustes32',JSON.stringify(AJ))}catch{}},
 entradaAutomatica(){return AJ.conciertoAuto===true&&!directo32&&ultimoIngresoDirecto32!==relojDirecto32().sesion&&iniciarDirecto32()},
 habilitarSonido(){if(directo32&&AJ.sonido)audioDirecto32(directo32)}
}

// Marea viva · inicio
// Cada acto abre una voz del instrumento. La potencia es un objetivo de ficción.
let pasosMarea32=0,instanteMarea32=-Infinity,xMarea32=0,zMarea32=0
function nivelMarea32(marcas){
 let n=0
 for(let i=0;i<7;i++)n+=(marcas>>i)&1
 return .73+.01*n/7
}
function saltoMarea32(){
 if(!puedeDirecto32())return
 const t=performance.now()/1000
 if(!directo32){
   const dt=t-instanteMarea32
   if(dt<.55)return
   pasosMarea32=dt<=2.1&&Math.hypot(J.pos.x-xMarea32,J.pos.z-zMarea32)<1.4?pasosMarea32+1:1
   instanteMarea32=t;xMarea32=J.pos.x;zMarea32=J.pos.z
   if(pasosMarea32===2)aviso('Otro salto aquí abre Siete mareas',1.8)
   if(pasosMarea32<3)return
   pasosMarea32=0
   if(!iniciarDirecto32())return
 }
 const d=directo32,e=d.eco,p=d.esc.raiz.position
 const dx=J.pos.x-p.x,dz=J.pos.z-p.z
 if(Math.hypot(dx,dz)>32||t-e.ultimo<.45)return
 const r=relojDirecto32(),i=r.acto,bit=1<<i
 e.ultimo=t
 e.angulo=Math.atan2(dx,dz)-(d.esc.raiz.rotation?.y||0)
 e.ritmo=Math.abs(r.total/pulso32-Math.round(r.total/pulso32))<.23
 e.forma=i
 if(!(e.marcas&bit)){
   e.marcas|=bit
   const nivel=nivelMarea32(e.marcas)
   const tw=10**(10*nivel-6)
   aviso('Simulación · '+Math.round((nivel-.73)*700)+'/7 · K '+nivel.toFixed(4).replace('.',',')+' · '+tw.toFixed(2).replace('.',',')+' TW',2.4)
 }
 if(AJ.sonido)activarInstrumento32(d)
}
// Marea viva · fin

// Motivo original de síntesis aditiva. Reloj UTC común, sin descargas ni micrófono.
const notasMarea32=[0,3,7,10,12,15,19]
function activarInstrumento32(d){
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio||!AJ.sonido||document.hidden)return
 try{
   if(!d.instrumento){
     const ctx=new Audio()
     d.instrumento=ctx
     d.salida=ctx.createGain();d.salida.gain.value=.18;d.salida.connect(ctx.destination)
     d.ultimoBeat=-Infinity
   }
   if(d.instrumento.state==='suspended')d.instrumento.resume().catch(()=>{})
 }catch{ /* El juego sigue en modo visual si no hay dispositivo de audio. */ }
}
function compasMarea32(d,r,distancia){
 const c=d.instrumento
 if(!c||c.state!=='running'||!d.salida)return
 const volumen=AJ.sonido&&!document.hidden ? .18*Math.max(0,1-distancia/40):0
 if(volumen!==d.volumen){
   d.salida.gain.setTargetAtTime(volumen,c.currentTime,.04)
   d.volumen=volumen
 }
 if(!volumen)return
 const b=r.total/pulso32,paso=Math.ceil(b),espera=(paso-b)*pulso32
 const indice=r.sesion*2240+paso
 if(d.ultimoBeat===indice||espera>.15)return
 d.ultimoBeat=indice
 const acto=Math.floor(paso/16)%7,acento=paso%4===0
 const base=NUM==='27'?49:NUM==='509'?65.406:55
 const nota=notasMarea32[(acto+paso%4+(d.eco.marcas===127?2:0))%7]
 const inicio=c.currentTime+espera
 const o=c.createOscillator(),g=c.createGain()
 o.type=acento?'sine':NUM==='27'?'triangle':'sine'
 const freq=acento?base:base*2**(1+nota/12)
 o.frequency.setValueAtTime(acento?freq*2:freq,inicio)
 if(acento)o.frequency.exponentialRampToValueAtTime(freq,inicio+.09)
 g.gain.setValueAtTime(0,inicio)
 g.gain.linearRampToValueAtTime(acento ? .6 : (d.eco.marcas&(1<<acto)) ? .38 : .16,inicio+.015)
 g.gain.exponentialRampToValueAtTime(.0001,inicio+.39)
 o.connect(g).connect(d.salida)
 o.onended=()=>{o.disconnect();g.disconnect()}
 o.start(inicio);o.stop(inicio+.4)
}

function escenario32(id){
 const raiz=new T.Group(),obj=new T.Object3D(),color=new T.Color()
 const geo=new T.BoxGeometry(1,1,1),mat=new T.MeshBasicMaterial({transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending})
 const bandas=new T.InstancedMesh(geo,mat,96)
 bandas.frustumCulled=false;bandas.instanceMatrix.setUsage(T.DynamicDrawUsage)
 raiz.add(bandas)
 const aro=new T.TorusGeometry(1,.012,6,96)
 const halo=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 const anillos=Array.from({length:4},()=>{const o=new T.Mesh(aro,halo);raiz.add(o);return o})
 const disco=new T.Mesh(new T.SphereGeometry(1,32,20),new T.MeshStandardMaterial({color:0x111222,metalness:.45,roughness:.48}))
 raiz.add(disco)
 const luz=new T.PointLight(0xffffff,0,32,2);raiz.add(luz)
 // Ramas tramadas con un solo lote por escenario. La luz sube desde la raíz.
 const ramas=[],ejeY=new T.Vector3(0,1,0)
 function rama(origen,angulo,inclinacion,largo,nivel){
   const direccion=new T.Vector3(Math.cos(angulo)*Math.sin(inclinacion),Math.cos(inclinacion),Math.sin(angulo)*Math.sin(inclinacion))
   obj.position.copy(origen).addScaledVector(direccion,largo*.5)
   obj.quaternion.setFromUnitVectors(ejeY,direccion)
   const ancho=.025+.013*nivel*nivel
   obj.scale.set(ancho,largo,ancho);obj.updateMatrix()
   ramas.push({matriz:obj.matrix.clone(),nivel})
   if(nivel===0)return
   const fin=origen.clone().addScaledVector(direccion,largo)
   for(const signo of [-1,1])rama(fin,angulo+signo*(.64+.14*nivel),.52+signo*.22+.10*(3-nivel),largo*.73,nivel-1)
 }
 for(let i=0;i<12;i++){
   const a=(i+1)*Math.PI/7
   rama(new T.Vector3(Math.sin(a)*10,0,Math.cos(a)*10),a,.11,3.3+.85*Math.sin(i*7),3)
 }
 const tallo=new T.CylinderGeometry(.55,1,1,6)
 const corteza=new T.MeshBasicMaterial()
 const bosque=new T.InstancedMesh(tallo,corteza,ramas.length)
 ramas.forEach((r,i)=>bosque.setMatrixAt(i,r.matriz))
 bosque.computeBoundingSphere();raiz.add(bosque)
 const niveles=Array.from({length:4},()=>new T.Color())
 const tonos=[.08,.97,.71,.53,.87,.34,.64],desfase=id==='27'?.15:id==='509'?.46:0
 // Las ondas cierran ciclos completos en 112 pulsos y los anillos en una sesión UTC.
 const vuelta=2*Math.PI,giros=.22*SESION_DIRECTO32/vuelta
 const direcciones=new Float32Array(192)
 for(let i=0;i<96;i++){
   const ang=i*Math.PI/48
   direcciones[2*i]=Math.sin(ang);direcciones[2*i+1]=Math.cos(ang)
 }
 function animar(t,bajo,brillo,reducir,eco=null){
   const b=t/pulso32%112,n=Math.floor(b/16),u=b%16/16,trans=T.MathUtils.smoothstep(u,.78,1)
   const a=reducir?.18:1, pulso=bajo*a
   const fase=b*vuelta/112,sesion=t*vuelta/SESION_DIRECTO32
   const golpe=eco?eco.intensidad*a:0
   const coro=eco?.marcas===127?a*(.5-.5*Math.cos(b*Math.PI/2)):0
   const giro=sesion*Math.round(giros*a),siguiente=(n+1)%7
   const tono=(tonos[n]+desfase)%1
   color.setHSL(tono,.85,.56).lerp(halo.color.setHSL((tonos[(n+1)%7]+desfase)%1,.85,.56),trans)
   halo.color.copy(color).multiplyScalar(2.2);halo.opacity=.54+.21*pulso
   luz.color.copy(color);luz.intensity=110+135*pulso;luz.position.set(0,5,5)
   for(let j=0;j<4;j++){
     const fase=(b/2+j*.17)%1
     niveles[j].copy(color).multiplyScalar(.07+a*(.18+pulso)*Math.pow(Math.sin(fase*Math.PI),8))
   }
   for(let i=0;i<ramas.length;i++)bosque.setColorAt(i,niveles[ramas[i].nivel])
   bosque.instanceColor.needsUpdate=true
   const ola=Math.sin(b*Math.PI/8),alza=8+a*(1-Math.cos(b*Math.PI/8))*(n===3?5:1)
   disco.position.set(0,alza,0);disco.scale.setScalar(2.6+.36*pulso)
   for(let i=0;i<4;i++){
     const h=anillos[i]
     h.position.copy(disco.position)
     h.rotation.set(.18*i+a*.25*ola,i*.32+a*.28*Math.sin(sesion*107+i),giro)
     h.scale.setScalar(3+i*.75+.45*pulso+golpe*(i+1)*.5+coro*i*.85)
   }
   for(let i=0;i<96;i++){
     const ang=i*Math.PI/48,actual=Math.sin(ang*(3+n)+fase*14)
     // El cambio de forma comparte la transición de color y conserva la unión del círculo.
     const onda=.5+.5*(trans>0?actual+trans*(Math.sin(ang*(3+siguiente)+fase*14)-actual):actual)
     // La ola nace del lado del salto y viaja por las 96 bandas existentes.
     const cresta=golpe>0?golpe*(.5+.5*Math.cos((ang-eco.angulo)*(1+eco.forma)-eco.edad*vuelta)):0
     const alto=1.3+cresta*3+coro*onda*4+a*(onda*(2+4*brillo)+pulso*2)
     const radio=8+1.2*Math.sin(ang*6+fase*7)*a
     obj.position.set(direcciones[2*i]*radio,alto*.5+.25,direcciones[2*i+1]*radio)
     obj.rotation.set(.12*a*ola,ang,.07*a*Math.cos(ang*3+fase*18))
     obj.scale.set(.09,alto,.09);obj.updateMatrix();bandas.setMatrixAt(i,obj.matrix)
     bandas.setColorAt(i,color)
   }
   bandas.instanceMatrix.needsUpdate=true;bandas.instanceColor.needsUpdate=true
   return n
 }
 return {raiz,animar,liberar(){raiz.removeFromParent();bandas.dispose();bosque.dispose();for(const r of [tallo,corteza,geo,mat,aro,halo,disco.geometry,disco.material])r.dispose()}}
}
function soltarFuenteDirecto32(d){
 const src=d.src;d.src=null
 if(src){try{src.stop()}catch{};try{src.disconnect()}catch{}}
}
function finDirecto32(){
 const d=directo32;if(!d)return
 directo32=null
 d.esc.liberar()
 soltarFuenteDirecto32(d)
 if(d.radio&&J.enAuto&&AJ.sonido&&modo==="juego"&&!enEsp)radio?.prender(true)
 if(d.instrumento)d.instrumento.close().catch(()=>{})
 if(d.ctx)d.ctx.close().catch(()=>{})
}
function sincronizarDirecto32(d,r=relojDirecto32()){
 if(directo32!==d||!d.ctx||d.ctx.state!=='running'||!d.buffer)return false
 soltarFuenteDirecto32(d)
 const src=d.ctx.createBufferSource()
 src.buffer=d.buffer;src.loop=true;src.connect(d.fft)
 const offset=moduloDirecto32(r.fase,d.buffer.duration)
 const ahora=d.ctx.currentTime
 try{src.start(ahora,offset)}catch(e){src.disconnect();throw e}
 d.src=src;d.inicio=ahora-r.fase;d.t=r.total
 d.revision=ahora
 return true
}
function audioDirecto32(d){activarInstrumento32(d)}
function alternarDirecto32(){
 if(directo32){finDirecto32();return true}
 return iniciarDirecto32()
}
function iniciarDirecto32(){
 if(directo32)return true
 if(!puedeDirecto32())return false
 sis?.cerrar()
 const esc=escenario32(String(NUM)),p=J.enAuto?C.pos:J.pos
 const x=p.x-16*Math.sin(mira.y),z=p.z-16*Math.cos(mira.y)
 const suelo=alturaSuelo(x,z)
 esc.raiz.position.set(x,Number.isFinite(suelo)?suelo:p.y-(J.alt||0),z)
 esc.raiz.rotation.y=mira.y
 esc.raiz.scale.setScalar(movRed32.matches?1:.001)
 S.add(esc.raiz)
 const r=relojDirecto32(),d=directo32={esc,nace:performance.now(),eco:{marcas:0,ultimo:-Infinity,intensidad:0},real:REAL,t:r.total,acto:r.acto,datos:new Uint8Array(256)}
 ultimoIngresoDirecto32=ultimoAvisoDirecto32=r.sesion
 d.radio=!!radio?.on
 if(d.radio)radio.prender(false)
 if(AJ.sonido)audioDirecto32(d)
 aviso('Siete mareas · salta en cada movimiento',3)
 return true
}
function avanzarDirecto32(dt){
 const d=directo32;if(!d)return
 if(enEsp||SUP||sube||mar32.activa||d.real!==REAL||cargaMapa32||modo!=='juego'){finDirecto32();return}
 const r=relojDirecto32()
 let bajos=0,altos=0
 if(d.ctx&&d.ctx.state==='running'){
   const ahora=d.ctx.currentTime
   // Si el reloj salta o el navegador suspende el sonido, retoma la posición global.
   if(!d.src||ahora-d.revision>4&&Math.abs(diferenciaDirecto32(ahora-d.inicio,r.fase))>.35){
     try{sincronizarDirecto32(d,r)}catch{soltarFuenteDirecto32(d)}
   }else if(ahora-d.revision>4)d.revision=ahora
   if(d.audible!==AJ.sonido){d.audible=AJ.sonido;d.gain.gain.setTargetAtTime(AJ.sonido?.37:0,ahora,.035)}
   if(d.src){
     d.t=r.total+diferenciaDirecto32(ahora-d.inicio,r.fase)
     d.fft.getByteFrequencyData(d.datos)
     bajos=(d.datos[0]+d.datos[1]+d.datos[2])/765
     for(let i=12;i<60;i++)altos+=d.datos[i]/12240
   }else d.t=r.total
 }else{d.t=r.total;bajos=Math.exp(-7*(d.t/pulso32%1));altos=.25}
 const ahora32=performance.now(),eco=d.eco
 const u=movRed32.matches?1:Math.min(1,(ahora32-d.nace)/1800)
 d.esc.raiz.scale.setScalar(Math.max(.001,u*u*(3-2*u)))
 eco.edad=ahora32/1000-eco.ultimo
 eco.intensidad=eco.edad<1.5?Math.sin(Math.PI*eco.edad/1.5)*(eco.ritmo?1.4:1):0
 const origen=d.esc.raiz.position,posicion=J.enAuto?C.pos:J.pos
 compasMarea32(d,r,Math.hypot(posicion.x-origen.x,posicion.z-origen.z))
 const n=d.esc.animar(Math.max(0,d.t),bajos,altos,movRed32.matches,eco)
 if(d.acto!==n){if(d.acto>=0)aviso(actos32[n],1.4);d.acto=n}
}
document.addEventListener('visibilitychange',()=>{
 const d=directo32
 if(d?.instrumento){
   if(document.hidden)d.instrumento.suspend().catch(()=>{})
   else if(AJ.sonido)activarInstrumento32(d)
 }
 if(!d?.ctx)return
 if(document.hidden){
   soltarFuenteDirecto32(d)
   d.ctx.suspend().catch(()=>{})
 }else audioDirecto32(d)
})
addEventListener('pagehide',evento=>{
 // Al volver desde el historial, el siguiente fotograma toma la fase UTC actual.
 if(!evento.persisted)finDirecto32()
})
let apoyoVista32 = 0
function apoyoCamara32(anterior,dt,vel,activo,aire){
  if (!activo) return 0
  const meta = aire ? 0 : Math.min(1,vel / 3)
  const tasa = meta < anterior ? 22 : 12
  return anterior + (meta - anterior) * -Math.expm1(-tasa * dt)
}
function primera32(){
 return lente32&&modo==='juego'&&!cine&&!enEsp&&!sube&&!SUP&&!J.silla&&!J.enAuto&&!J.sec&&!sis?.abierto&&TR.tam===1&&!TR.vuela&&J.pos.y>-.5
}
function dibujarVista32(){
 const telefono= sis?.telefonoAbierto && telefonoMano32?.visible && modo==='juego' && !enEsp && !sube && !SUP && !J.enAuto && !J.sec && !J.silla && !TR.vuela && TR.tam===1 && !cargaMapa32;
 if(telefono){
   telefonoMano32.vincular?.($('tel'));
   if(telefonoMano32.vista?.(cam,cv.getBoundingClientRect(),dibuja))return;
 }else telefonoMano32?.cerrarVista?.();
 if(!primera32())return dibuja()
 const visible=J.obj.visible
 try{
   const paso=movRed32.matches?0:apoyoVista32
   const balance32=paso*Math.sin(J.fase)
   cam.position.copy(J.pos)
   cam.position.x+=.012*balance32*Math.cos(mira.y)
   cam.position.z-=.012*balance32*Math.sin(mira.y)
   cam.position.y+=1.64+.014*paso*Math.sin(2*J.fase)
   if(REAL&&real.bajoTecho(J.pos))cam.position.y=Math.min(cam.position.y,real.techo(J.pos)-.14)
   cam.rotation.set(-mira.p,mira.y,-.003*balance32,'YXZ')
   cam.fov=TR.fov||(cam.aspect<1?79:68)
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   J.obj.visible=false;dibuja()
 }finally{J.obj.visible=visible}
}

// Resonancia: instancia aislada. Tiempo en segundos, escenario en metros.
const linajes32={
 '32':{titulo:'Cielo partido',color:0x55f8ff,contra:0xff9e53,base:0x101128,
 formas:['Centella','Manto orbital','Titán del alba'],rivales:['Sonda de sal','La Cartógrafa','El Sol Hueco'],
 guion:['Una señal sube desde el puerto.','El cielo se pliega sobre la avenida.','Solo queda el pulso del eclipse.'],
 final:'Las estrellas recuperan su órbita.',don:'Golpea al pulso para lanzar una onda.',intervalo:6},
 '27':{titulo:'Distrito de hierro',color:0xff5345,contra:0xffda53,base:0x210d19,
 formas:['Brasa','Coraza sísmica','Titán del riel'],rivales:['Remache','Sirena de cobre','El Último Tren'],
 guion:['El túnel despierta bajo tus pies.','Las vías se doblan con el bajo.','La ciudad contiene el aliento.'],
 final:'Los motores se apagan. El barrio respira.',don:'Encadena tres golpes para romper la guardia.',intervalo:5},
 '509':{titulo:'El reverso de la lluvia',color:0xc987ff,contra:0x52e6be,base:0x091b25,
 formas:['Rocío','Doble de niebla','Titán de marea'],rivales:['Gota negra','Espejo de agua','El Faro Errante'],
 guion:['Una gota cae hacia arriba.','Tu reflejo se adelanta un segundo.','El faro busca la última ola.'],
 final:'El agua devuelve las luces a la calle.',don:'Esquiva el impacto para cargar el contragolpe.',intervalo:7}
}
function duelo32(id){
 const perfil=linajes32[id],beat=pulso32
 let aviso=''
 const d={perfil,id,t:0,cap:0,vida:100,escudo:0,rival:0,max:0,modo:'intro',hasta:0,siguiente:0,combo:0,ultimo:-10,evade:-10,contra:false,flash:-10,impacto:-10,onda:-10,pendiente:null,bloqueo:0,avisar:()=>aviso}
 function preparar(){
   d.max=d.rival=72+d.cap*31;d.hasta=d.t+4*beat;d.modo='intro'
   d.combo=0;d.contra=false;d.pendiente=null;d.ultimo=d.evade=d.flash=d.impacto=d.onda=-10
   d.lanzado=-10;d.vida=Math.min(100,d.vida+23);d.escudo=d.cap*6;aviso=perfil.guion[d.cap]
 }
 function arremeter(){
   if(d.modo!=='pelea'||d.t-d.ultimo<.31||d.t-d.evade<.24||d.t<d.bloqueo)return
   d.combo=d.t-d.ultimo<.9?d.combo%3+1:1
   d.ultimo=d.t
   const exacto=Math.abs(d.t/beat-Math.round(d.t/beat))<.21
   const onda=id==='32'&&exacto,quiebre=id==='27'&&d.combo===3,reflejo=id==='509'&&d.contra
   d.pendiente={cuando:d.t+.135,valor:7+2*d.cap+(exacto?3:0)+(onda?7:quiebre?15:reflejo?19:0),onda,quiebre,reflejo}
   d.contra=false
 }
 function esquivar(){
   if(d.modo!=='pelea'||d.t-d.evade<.72||d.t<d.bloqueo)return
   d.evade=d.t;d.pendiente=null;aviso='Paso lateral'
 }
 function paso(dt){
   if(!Number.isFinite(dt)||dt<=0)return
   // Separar impactos que caen dentro del mismo cuadro. En empate prima el jugador.
   const meta=d.t+Math.min(.1,dt)
   while(d.t<meta){
     const evento=d.modo==='intro'?d.hasta:d.modo==='pelea'?Math.min(d.siguiente,d.pendiente?.cuando??Infinity):Infinity
     if(evento>meta){d.t=meta;break}
     d.t=Math.max(d.t,evento)
     resolver()
   }
 }
 function resolver(){
   if(d.modo==='intro'&&d.t>=d.hasta){
     d.modo='pelea';d.siguiente=(Math.ceil(d.hasta/beat-1e-8)+perfil.intervalo)*beat;aviso=perfil.don
   }
   if(d.modo!=='pelea')return
   const p=d.pendiente
   if(p&&d.t>=p.cuando){
     d.pendiente=null;d.flash=d.t
     if(p.onda||p.quiebre||p.reflejo)d.onda=d.t
     const guardia=id==='27'&&d.cap>0&&!p.quiebre
     d.rival=Math.max(0,d.rival-(guardia?Math.ceil(p.valor*.6):p.valor))
     aviso=p.onda?'Onda orbital':p.quiebre?'Guardia rota':p.reflejo?'Contraataque':guardia?'En guardia':'Combo ×'+d.combo
     if(!d.rival){
       if(d.cap===2){d.modo='victoria';aviso=perfil.final;return}
       ++d.cap;preparar();return
     }
   }
   if(d.t>=d.siguiente){
     d.lanzado=d.siguiente;const edad=d.siguiente-d.evade
     if(edad>=0&&edad<.42){
       d.contra=id==='509';aviso=d.contra?'Contraataque listo':'Esquiva perfecta'
     }else{
       let golpe=16+d.cap*4
       const amortigua=Math.min(d.escudo,golpe)
       d.escudo-=amortigua;d.vida=Math.max(0,d.vida-golpe+amortigua)
       d.impacto=d.t;d.combo=0;d.bloqueo=d.t+.22;d.pendiente=null;aviso='Impacto'
       if(!d.vida){d.modo='derrota';aviso='Se cortó la señal.';return}
     }
     d.siguiente+=(perfil.intervalo-d.cap)*beat
   }
 }
 preparar()
 return Object.assign(d,{paso,arremeter,esquivar})
}
function figuras32(id){
 let d=duelo32(id);const p=d.perfil,scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.08,110)
 const grupo=()=>new T.Group(),recursos=new Set(),guardar=o=>{recursos.add(o);return o}
 scene.background=new T.Color(p.base);scene.fog=new T.FogExp2(p.base,.034)
 const campo=escenario32(id);scene.add(campo.raiz);campo.raiz.position.z=-13
 const suelo=guardar(new T.CylinderGeometry(9,9.4,.42,72)),piedra=guardar(new T.IcosahedronGeometry(1,1))
 const banda=guardar(new T.TorusGeometry(1,.016,6,64)),punta=guardar(new T.OctahedronGeometry(1))
 const esmalte=c=>guardar(new T.MeshStandardMaterial({color:c,roughness:.38,metalness:.42}))
 const brillo=c=>guardar(new T.MeshBasicMaterial({color:c}))
 const base=esmalte(0x222939),oscuro=esmalte(0x101726),luz=brillo(p.color),rival=brillo(p.contra)
 function pieza(g,geo,mat,x,y,z,a,b=a,c=a){
   const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(a,b,c);g.add(o);return o
 }
 pieza(scene,suelo,base,0,-.21,0,1)
 for(const r of [3.4,6,8.85])pieza(scene,banda,luz,0,.01,0,r,r,.54).rotation.x=-Math.PI/2
 scene.add(new T.HemisphereLight(0xe8f1ff,0x987aaa,1.72))
 const sol=new T.DirectionalLight(0xffead5,2.6);sol.position.set(-4,7,5);scene.add(sol)
 const borde=new T.PointLight(p.color,65,14,2);borde.position.set(-2,3,-2);scene.add(borde)
 const heroe=grupo(),enemigo=grupo();scene.add(heroe,enemigo)
 // Exoesqueleto simiesco. El pivote del brazo está en el hombro.
 const torso=pieza(heroe,piedra,esmalte(p.color),0,1.09,0,.43,.52,.29)
 pieza(heroe,piedra,oscuro,0,1.62,.055,.265,.275,.25)
 pieza(heroe,piedra,base,0,1.55,.25,.21,.136,.135)
 pieza(heroe,piedra,luz,0,1.69,.277,.19,.036,.045)
 const brazos=[],placas=[]
 for(const lado of [-1,1]){
   const brazo=grupo();heroe.add(brazo);brazo.position.set(lado*.41,1.33,0);brazos.push(brazo)
   pieza(brazo,piedra,oscuro,lado*.07,-.23,0,.175,.31,.18)
   pieza(brazo,piedra,base,lado*.08,-.5,.16,.185,.22,.33).rotation.x=-.55
   pieza(brazo,piedra,luz,lado*.08,-.61,.43,.17,.155,.15)
   pieza(heroe,piedra,oscuro,lado*.21,.48,-lado*.12,.175,.455,.18)
   pieza(heroe,piedra,base,lado*.21,.12,.11-lado*.12,.2,.12,.27)
   placas.push(pieza(brazo,punta,luz,0,.11,0,.22,.31,.24))
 }
 // Cada edición desarrolla una silueta distinta en la última transformación.
 const insignias=[]
 for(let i=0;i<8;i++){
   const signo=i%2?1:-1,j=i>>1
   const o=pieza(heroe,id==='509'?banda:punta,luz,0,0,0,1)
   if(id==='27'){
     o.position.set(signo*(.27+j*.085),1.29+j*.10,-.24)
     o.scale.set(.095,.42-j*.04,.095);o.rotation.z=-signo*(.46+j*.12)
   }else if(id==='509'){
     o.position.set(signo*.24,1.33-j*.09,-.18-j*.13)
     o.scale.set(.42+j*.08,.55+j*.065,.75);o.rotation.y=signo*.52
   }else{
     o.position.set(Math.sin(i*Math.PI/4)*.79,1.66+Math.cos(i*Math.PI/4)*.79,-.26)
     o.scale.set(.068,.19,.068);o.rotation.z=-i*Math.PI/4
   }
   insignias.push(o)
 }
 const corona=pieza(heroe,banda,luz,0,1.63,-.17,.7)
 const nucleo=pieza(enemigo,piedra,esmalte(p.contra),0,0,0,.53)
 pieza(enemigo,piedra,rival,0,0,.43,.31,.095,.135)
 const alas=[]
 for(let i=0;i<12;i++)alas.push(pieza(enemigo,punta,i%3?oscuro:rival,0,0,0,.12,.38,.15))
 const alerta=pieza(scene,banda,rival,0,.04,0,.8);alerta.rotation.x=-Math.PI/2
 const pulso=pieza(scene,banda,luz,0,1,0,.2)
 const centro=new T.Vector3()
 function animar(dt,w,h,bajos,reducir){
   d.paso(dt)
   const t=d.t,c=d.cap,intro=d.modo==='intro',fin=d.modo==='victoria'||d.modo==='derrota'
   const u=intro?T.MathUtils.smoothstep(1-(d.hasta-t)/(4*pulso32),0,1):1
   const etapa=Math.max(0,c-1+u),escala=1+etapa*.25
   const ataque=Math.max(0,Math.sin(Math.PI*Math.min(1,(t-d.ultimo)/.31)))
   const evita=Math.sin(Math.PI*Math.min(1,(t-d.evade)/.54))
   const herida=Math.exp(-12*(t-d.impacto)),sacudida=Math.exp(-12*(t-d.flash))
   const queda=d.siguiente-t,previo=d.modo==='pelea'&&queda<.41
   const golpe=previo?Math.max(0,1-queda/.19):Math.exp(-12*(t-(d.lanzado??-10)))
   const peso=reducir?0:1
   campo.animar(t,bajos,.22+.27*c,reducir)
   heroe.position.set(-1.24-.45*herida+.55*ataque,0,evita*1.3)
   heroe.rotation.y=Math.PI/2+.2*ataque*(d.combo===1?1:-1)
   heroe.scale.setScalar(escala)
   torso.scale.x=.43+.085*etapa
   insignias.forEach((o,i)=>{o.visible=c===2&&u>i/12})
   corona.visible=c===2;corona.rotation.y=Math.sin(t)*.22*peso
   for(let i=0;i<2;i++){
     placas[i].visible=c>0
     const fuerza=(d.combo===3||i===d.combo-1)?ataque:0
     brazos[i].rotation.x=-.52-.86*fuerza
     brazos[i].scale.set(1+.24*etapa,1+fuerza*.56+.13*etapa,1+.28*etapa)
   }
   enemigo.position.set(1.16+.45*sacudida-1.25*golpe,1.2+.24*c+.115*Math.sin(t*3),0)
   enemigo.scale.setScalar(d.modo==='victoria'?Math.max(0,1-(t-d.flash)*2):1+.17*c)
   nucleo.rotation.y=t*.6;enemigo.rotation.y=-Math.PI/2
   alas.forEach((o,i)=>{
     const ang=i*Math.PI/6+t*(.24+.19*c)*peso
     const r=.78+.12*bajos+.08*c
     o.position.set(.16*Math.cos(ang*(c+2)),Math.sin(ang)*r,Math.cos(ang)*r)
     o.rotation.x=Math.PI/2-ang;o.visible=i%(3-c)===0
   })
   alerta.visible=previo;alerta.position.x=-1.24;alerta.scale.setScalar(.6+Math.max(0,queda)*1.8)
   const x=t-d.onda;pulso.visible=x<.38;pulso.position.x=-.6+Math.min(1,x/.38)*2
   pulso.rotation.y=Math.PI/2;pulso.scale.setScalar(.2+Math.min(1,x/.38)*1.4)
   const aspecto=Math.max(1,w)/Math.max(1,h);if(aspecto!==camera.aspect){camera.aspect=aspecto;camera.updateProjectionMatrix()}
   const arco=id==='27'?-.96:id==='509'?.68:1.15
   const giro=peso*(intro?(1-u)*arco:fin?.32:.035*Math.sin(t*.6))
   const distancia=Math.max(6.8,5.35/camera.aspect)
   camera.position.set(Math.sin(giro)*distancia,2.25+peso*(1-u)*2,Math.cos(giro)*distancia)
   centro.set(0,1.3+.25*etapa,0);camera.lookAt(centro)
   return previo?'¡Esquiva!':d.avisar()
 }
 return {get d(){return d},scene,camera,animar,reiniciar(){d=duelo32(id)},dispose(){campo.liberar();for(const x of recursos)x.dispose();scene.clear()}}
}
// Partitura por edición: bajos y espacio, percusión industrial o cortes con eco.
// La saga conserva sus animaciones sin pista sintetizada.

function interfazSaga32(Tid,renderer,sonido,salir){
 const id=String(Tid),p=linajes32[id]
 let mundo=figuras32(id),ctx,fft,src,datos=new Uint8Array(256),cerrado=false,ultimo='',registrado=false
 const root=document.createElement('section')
 root.setAttribute('aria-label',p.titulo);root.dataset.saga32='1'
 root.style.cssText='position:fixed;inset:0;z-index:2147483000;touch-action:none;color:#fff;font:600 14px system-ui;text-shadow:0 1px 5px #000;user-select:none'
 root.innerHTML=`<div style="position:absolute;inset:0 0 auto;padding:max(14px,env(safe-area-inset-top)) 18px 34px;background:linear-gradient(#030611eb,transparent);pointer-events:none">
 <div style="letter-spacing:2px;font-size:11px;margin-right:66px">${p.titulo.toUpperCase()}</div>
 <div data-n style="font-size:clamp(13px,3vw,22px);margin:9px 0;max-width:calc(100% - 60px)"></div>
 <div style="display:flex;gap:14px"><div style="flex:1;background:#fff3"><div data-a style="height:4px;background:#78fff0;transform-origin:left"></div></div><div style="flex:1;background:#fff3"><div data-b style="height:4px;background:#ff906a;transform-origin:right"></div></div></div></div>
 <button type="button" style="position:absolute;right:10px;top:max(8px,env(safe-area-inset-top));min-height:44px;padding:8px 14px;background:#0b1026bb;color:white;border:1px solid #fff6;border-radius:30px">Salir</button>
 <div style="position:absolute;bottom:0;width:100%;text-align:center;padding:32px 12px max(18px,env(safe-area-inset-bottom));box-sizing:border-box;background:linear-gradient(transparent,#030711ef);pointer-events:none"><div data-f style="font-size:clamp(16px,4vw,24px)"></div><div data-m role="status" style="margin:6px 0"></div><div data-h style="display:flex;justify-content:space-around;font-size:12px;color:#c4e8ff"></div></div>`
 const e=k=>root.querySelector('[data-'+k+']'),nombre=e('n'),vida=e('a'),enemigo=e('b'),forma=e('f'),frase=e('m'),ayuda=e('h')
 const key='motor32.saga.v1.'+id
 let pista=null,inicio=0,ultimoPulso=null
 function iniciarPista(){
   if(!ctx||!pista||!fft)return
   if(src){src.stop();src.disconnect()}
   src=ctx.createBufferSource()
   src.buffer=pista;src.loop=true;src.connect(fft)
   inicio=ctx.currentTime;src.start(inicio)
 }
 function ajustarTiempo(d,dt){
   if(!src||ctx.state!=='running')return dt
   const diferencia=ctx.currentTime-inicio-d.t
   if(diferencia>1||diferencia<-.1){
     // Un bloqueo largo no debe resolver un asalto entero a espaldas del jugador.
     src.stop();src.disconnect();src=ctx.createBufferSource()
     src.buffer=pista;src.loop=true;src.connect(fft)
     inicio=ctx.currentTime-d.t;src.start(ctx.currentTime,d.t%pista.duration)
     return 0
   }
   let faltan=Math.max(0,diferencia)
   while(faltan>.1){d.paso(.1);faltan-=.1}
   return faltan
 }
 let victorias=0
 try{victorias=Math.max(0,parseInt(localStorage.getItem(key),10)||0)}catch{}
 root.querySelector('button').onclick=salir
 function acc(esquiva){
   const d=mundo.d
   if(d.modo==='victoria'||d.modo==='derrota'){
     if(d.t-Math.max(d.flash,d.impacto)<.65)return
     mundo.reiniciar();iniciarPista();registrado=false;ultimo='';return
   }
   if(esquiva)d.esquivar();else d.arremeter()
 }
 function teclado(e){
   if(cerrado||document.hidden)return
   const k=e.code
   if(e.target===root.querySelector('button')&&k==='Enter')return
   e.stopImmediatePropagation();e.preventDefault()
   if(e.repeat)return
   if(k==='Escape')salir()
   else if(k==='Space'||k==='KeyA'||k==='ArrowLeft')acc(true)
   else if(k==='KeyF'||k==='KeyD'||k==='ArrowRight'||k==='Enter')acc(false)
 }
 root.onpointerdown=e=>{
   if(cerrado||document.hidden||e.target.closest('button'))return
   e.preventDefault();e.stopPropagation();acc(e.clientX<innerWidth*.5)
 }
 function pausa(){if(ctx)(document.hidden?ctx.suspend():ctx.resume()).catch(()=>{})}
 document.body.append(root)
 window.addEventListener('keydown',teclado,true)
 document.addEventListener('visibilitychange',pausa)
 // Animación en silencio; sin audio sintético.

 return {
  paso(dt){
   if(cerrado||document.hidden)return
   const d=mundo.d
   dt=ajustarTiempo(d,dt)
   let bajos=Math.exp(-5*(d.t/pulso32%1))
   if(fft&&ctx.state==='running'){
     fft.getByteFrequencyData(datos);bajos=(datos[0]+datos[1]+datos[2])/765
   }
   const linea=mundo.animar(dt,innerWidth,innerHeight,bajos,movRed32.matches)
   const pulsoVisible=(!movRed32.matches&&d.modo==='pelea'&&Math.abs(d.t/pulso32-Math.round(d.t/pulso32))<.21)?'#92f6ff':'#fff'
   if(ultimoPulso!==pulsoVisible){forma.style.color=pulsoVisible;ultimoPulso=pulsoVisible}
   if(d.modo==='victoria'&&!registrado){
     registrado=true;victorias++
     try{localStorage.setItem(key,String(victorias))}catch{}
   }
   const marca=d.modo+d.cap+linea+d.vida+'_'+d.rival
   if(marca!==ultimo){
     ultimo=marca
     nombre.textContent=(d.cap+1)+'/3 · '+p.rivales[d.cap]
     vida.style.transform='scaleX('+d.vida/100+')';enemigo.style.transform='scaleX('+d.rival/d.max+')'
     const fin=d.modo==='victoria'||d.modo==='derrota'
     forma.textContent=fin?(d.modo==='victoria'?'Victoria · '+victorias:'Derrota'):p.formas[d.cap]
     frase.textContent=linea
     ayuda.textContent=fin?'Toca para repetir': '← Esquivar · Espacio　　Golpear · F →'
   }
   renderer.setRenderTarget(null);renderer.clear();renderer.render(mundo.scene,mundo.camera)
  },
  cerrar(){
   if(cerrado)return
   cerrado=true;window.removeEventListener('keydown',teclado,true);document.removeEventListener('visibilitychange',pausa)
   root.remove();mundo.dispose()
   if(ctx)ctx.close().catch(()=>{})
  }
 }
}

let instancia32=null
function dejarSaga32(){
 if(!instancia32)return
 instancia32.cerrar();instancia32=null;pausaEntrada32();reiniciarReloj32()
 document.body.classList.remove('saga32')
}
function entrarSaga32(){
 if(instancia32||!cargado||modo!=='juego'||enEsp||sube||cargaMapa32||bajando||J.sec||J.silla||J.enAuto||mar32.activa||SUP){
   aviso('Entra a pie desde el barrio o la ciudad.');return false
 }
 sis?.cerrar();finDirecto32();pausaEntrada32();document.exitPointerLock?.()
 instancia32=interfazSaga32(NUM,R,AJ.sonido,dejarSaga32)
 document.body.classList.add('saga32')
 return false
}
addEventListener('pagehide',dejarSaga32)
const TRU = {
  saga:['Evoluciones · '+(linajes32[String(NUM)]||linajes32['32']).titulo,entrarSaga32],
  concierto:['Concierto · Siete mareas',alternarDirecto32,()=>!!directo32],
  lente:['Cámara a pie',()=>{lente32=!lente32;sis?.cerrar()},()=>lente32],
  armas: ['Todas las armas', enCiudad(() => crimen.todo())], plata: ['Plata infinita', enCiudad(() => crimen.plata(1e6))], dios: ['Inmortal', enCiudad(() => crimen.dios ^= 1), () => crimen?.dios], sinpolicia: ['Sin policía', enCiudad(() => crimen.libre ^= 1), () => crimen?.libre], policia: ['Cinco estrellas', enCiudad(() => crimen.busca(5))], vida: ['Vida y auto nuevos', enCiudad(() => crimen.cura())],
  auto: ['Hiperauto aquí', enCiudad(() => { if (!crimen.E.autos.includes(4)) crimen.E.autos.push(4); crimen.elige(4); C.pos.set(J.pos.x + Math.sin(J.dir) * 4.5, 0, J.pos.z + Math.cos(J.dir) * 4.5); C.v = 0 })], alas: ['Auto que vuela: Espacio sube, C baja', enCiudad(() => TR.autov ^= 1), () => TR.autov],
  volar: ['Volar: hacia donde miras, Espacio sube, C baja', () => TR.vuela ^= 1, () => TR.vuela], flash: ['Ser rayo: súper velocidad', () => TR.vel = TR.vel > 1 ? 1 : 7, () => TR.vel > 1], salto: ['Súper salto', () => TR.salto = TR.salto > 4 ? 3.7 : 16, () => TR.salto > 4], fantasma: ['Atravesar paredes', () => TR.fant ^= 1, () => TR.fant], fuerza: ['Súper fuerza: un golpe lanza autos', enCiudad(() => TR.fuerza = crimen.fuerza ^= 1), () => TR.fuerza],
  gigante: ['Gigante', () => TR.tam = TR.tam > 1 ? 1 : 6, () => TR.tam > 1], enano: ['Enano', () => TR.tam = TR.tam < 1 ? 1 : .35, () => TR.tam < 1], guerrero: ['Guerrero de energía: vuela y lanza rayos con G', enCiudad(() => { TR.ki ^= 1; TR.vuela = TR.ki; TR.vel = TR.ki ? 4 : 1; crimen.dios = TR.ki }), () => TR.ki], bomba: ['Explosión alrededor', enCiudad(() => { const d = crimen.dios; crimen.dios = 1; crimen.bomba(J.pos.x, J.pos.z, 16); crimen.dios = d })],
  ligero: ['Gravedad de la Luna', () => TR.grav = TR.grav < 1 ? 1 : .165, () => TR.grav < 1], lento: ['Cámara lenta', () => TR.lento = TR.lento < 1 ? 1 : .25, () => TR.lento < 1], hielo: ['Congelar a la gente y los autos', enCiudad(() => TR.hielo ^= 1), () => TR.hielo], ciclon: ['Tornado', enCiudad(() => cielo.elegir('tornado'))],
  cohete: ['Llamar al cohete', () => llamarCohete()], ovni: ['Que venga un ovni', () => { if (SUP) return false; OV.userData.no = 0; reloj = 1e4 }], motor: ['Motor estelar: todas las estrellas y galaxias', () => ponerMotor(!motor), () => motor], luna: ['Ir a la Luna', () => irMundo('Luna')], marte: ['Ir a Marte', () => irMundo('Marte')], globo: ['Ver la Tierra desde el espacio', () => globo()],
  normal: ['Todo normal', () => { finDirecto32();lente32=false;Object.assign(TR, TR0); if (crimen) crimen.dios = crimen.libre = crimen.fuerza = 0; if (REAL) { cielo.elegir(null); cielo.ponerHora(null) } }] }
const truco = k => { if (!cargado || TRU[k][1]() === false) return; const e = TRU[k][2]; if (!e && /cohete|ovni|luna|marte|globo/.test(k) || k === 'motor' && motor) return; aviso(TRU[k][0].split(':')[0] + (e ? e() ? ': activado' : ': desactivado' : ''), 2.5) }
// escribir la palabra jugando; mientras se escribe, esas letras no disparan otras acciones
let teC = '', ulT = -1e4, escr = false; const pref = n => Object.keys(TRU).some(k => { for (let i = n; i <= k.length; i++) if (teC.endsWith(k.slice(0, i))) return true; return false })
addEventListener('keydown', e => { if (enEsp && e.code === 'KeyX' && !/INPUT/.test(e.target.tagName)) return revienta(); if (e.code === 'Tab') {
  // El teléfono abierto y los formularios conservan la navegación por teclado.
  const enfocable = e.target !== cv && e.target?.closest?.('button,a[href],input,select,textarea,[contenteditable],[tabindex]')
  if (!sis || modo !== 'juego' || sis.abierto || e.defaultPrevented || e.repeat || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || enfocable) return
  e.preventDefault()
  return sis.telefono('trucos')
 } if (modo !== 'juego' || sis?.abierto || e.key.length > 1) { escr = false; return } const seg = performance.now() - ulT < 700; if (!e.repeat) { teC = (teC + llano(e.key)).slice(-14); ulT = performance.now() } escr = pref(3) || seg && pref(2); if (e.code === 'KeyG' && REAL && TR.ki && !escr) crimen.ki(); if (!e.repeat) for (const k in TRU) if (teC.endsWith(k)) { teC = ''; truco(k) } })
let bum = null
function revienta() { const c = esp.cuerpos[esp.est.foco]; if (!CFG.real || bum || !enEsp || esp.viajando() || esp.bajar) return; if (!c.m || c.lam || c.gal) { $('dis').textContent = 'Eso no se puede explotar. Prueba con un planeta, una luna o una estrella.'; return }
  const n = 4200, a = new Float32Array(n * 3), vs = []; for (let i = 0; i < n; i++) { const d = V3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(), r = Math.cbrt(Math.random()); a.set([d.x * r, d.y * r, d.z * r], i * 3); vs.push(d.multiplyScalar(.10 + Math.random() * .55)) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); const m = new T.Points(g, new T.PointsMaterial({ color: new T.Color(3, 1.3, .4), size: 2.2, sizeAttenuation: false, transparent: true, blending: T.AdditiveBlending, depthWrite: false }))
  const N = 150, tz = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.ShaderMaterial({ uniforms: { a: { value: c.u.a.value }, b: { value: c.u.b.value }, s: c.u.sol, k: { value: 1 } }, vertexShader: 'varying vec3 n,o;void main(){o=position;n=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position*(1.+.28*sin(position.yzx*7.)),1.);}', fragmentShader: 'varying vec3 n,o;uniform vec3 a,b,s;uniform float k;void main(){float f=.5+.5*sin(o.x*9.+sin(o.y*7.)*2.)*sin(o.z*8.);vec3 c=mix(b,a,f)*(.05+1.5*max(dot(normalize(n),s),0.));c+=vec3(3.4,.75,.10)*smoothstep(.62,.95,sin(o.y*8.+sin(o.x*9.)*2.)*.5+.5)*k;gl_FragColor=vec4(c,1.);}' }), N), tr = Array.from({ length: N }, () => { const d = V3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(), r = Math.cbrt(Math.random()) * .82; return { p: d.clone().multiplyScalar(r), v: d.multiplyScalar(.05 + .30 * Math.random()), t: .07 + .24 * Math.random() ** 2.4, r: V3(Math.random() * 6, Math.random() * 6, 0), w: (Math.random() - .5) * 1.6 } })
  const on = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t;void main(){float r=length(u),R=1.-exp(-t*.55);float o=exp(-pow((r-R)/(.012+.05*R),2.))*exp(-t*.55);float f=exp(-t*3.2)*exp(-r*r*7.)*14.;gl_FragColor=vec4(vec3(1.,.72,.42)*o*2.4+vec3(1.,.9,.75)*f,1.);}' })); for (const o of [m, tz, on]) { o.frustumCulled = false; esp.S.add(o) } bum = { c, m, v: vs, tz, tr, on, t: 0 }; const l = c.k === 0 ? 'la estrella ' : ''; $('dis').textContent = 'Explotó ' + l + c.n + '. Se vuelve a formar en unos segundos.' }
const dB = new T.Object3D()
function pasoBum(dt) { if (!bum) return; const b = bum, a = b.m.geometry.attributes.position; b.t += dt; b.c.m.visible = false; if (b.c.halo) b.c.halo.visible = false; if (b.c.anillo) b.c.anillo.visible = false; const s = b.c.m.scale.x; b.m.position.copy(b.c.g.position); b.m.scale.setScalar(s); b.tz.position.copy(b.c.g.position); b.tz.scale.setScalar(s); b.on.position.copy(b.c.g.position); b.on.scale.setScalar(s * 7); b.on.quaternion.copy(esp.cam.quaternion); b.on.material.uniforms.t.value = b.t; for (let i = 0; i < b.v.length; i++) a.setXYZ(i, a.getX(i) + b.v[i].x * dt, a.getY(i) + b.v[i].y * dt, a.getZ(i) + b.v[i].z * dt); a.needsUpdate = true; b.m.material.opacity = Math.max(0, 1 - b.t / 12); b.tz.material.uniforms.k.value = Math.exp(-b.t * .32); const fin = 1 - suave(10.5, 12, b.t); b.tr.forEach((q, i) => { q.p.addScaledVector(q.v, dt); q.r.x += q.w * dt; q.r.y += q.w * .7 * dt; dB.position.copy(q.p); dB.rotation.set(q.r.x, q.r.y, 0); dB.scale.setScalar(q.t * fin); dB.updateMatrix(); b.tz.setMatrixAt(i, dB.matrix) }); b.tz.instanceMatrix.needsUpdate = true; if (b.t > 12) { b.c.m.visible = true; if (b.c.halo) b.c.halo.visible = true; if (b.c.anillo) b.c.anillo.visible = true; for (const o of [b.m, b.tz, b.on]) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose() } bum = null } }
const cercaR = p => coh?.cerca(p) ? { texto: () => 'subir al cohete', usar: abordar } : SUP ? mar?.cerca(p) ? mar : null : crimen.antes(p) || real.cerca(p) || crimen.despues(p) || (J.pos.y < -.5 && !(J.alt > .1) ? { texto: () => 'bucear', usar: () => mar32.abrir() } : null)
let tiro = false; addEventListener('mousedown', e => { if (REAL && e.button === 0 && document.pointerLockElement === cv && modo === 'juego' && !sis?.abierto) { tiro = true; crimen.ataca() } }); addEventListener('mouseup', () => tiro = false)
function subir() { if (modo !== 'juego' || J.sec) return
  if (!J.enAuto && Math.hypot(J.pos.x - FR.position.x, J.pos.z - FR.position.z) < 1.3) return despegar('fruta')
  if (J.silla) { J.pos.set(...J.silla.sale); J.silla = null; return }
  const co = !J.enAuto && (REAL || SUP || coh?.cerca(J.pos) ? cercaR(J.pos) : cosas?.cerca(J.pos)); if (co) { const tx = co.texto(); co.usar(); if (sis && !REAL && /sentarse.*computador/.test(tx)) setTimeout(() => J.silla && sis.pc(), 1000); return }
  if (puedeMar32()&&mar32.abrir())return;
  if (J.enAuto) { if (Math.abs(C.v) > 2) return; C.v = 0; const l = delAuto(1.75, .2, V3()), libreL = (() => { const q = l.clone(); choca(q, .3); return q.distanceTo(l) < .15 })(); J.sec = { t: 0, baja: 1, s: libreL ? 1 : -1 }; return }
  if (J.pos.distanceTo(C.pos) < 3.4) { const [x, z] = enAutoLocal(J.pos), s = x < 0 ? -1 : 1; J.sec = { t: 0, s, ruta: [[x, z], ...(Math.abs(x) < 1.45 ? [[s * 1.75, z]] : []), [s * 1.62, .05]] } ; let L = 0; const R_ = J.sec.ruta; for (let i = 1; i < R_.length; i++) L += Math.hypot(R_[i][0] - R_[i - 1][0], R_[i][1] - R_[i - 1][1]); J.sec.L = L; J.sec.c = L / 1.9 } }
const suave = (a, b, x) => T.MathUtils.smoothstep(x, a, b)
function secuencia(dt) { const q = J.sec, s = q.s; q.t += dt; J.vel.set(0, 0, 0); let u, mano = 0, sent = 0, x, z, y = 0, dir
  if (!q.baja && q.t < q.c) { let d = q.t / q.c * q.L, i = 1; const R_ = q.ruta; for (; i < R_.length - 1; i++) { const l = Math.hypot(R_[i][0] - R_[i - 1][0], R_[i][1] - R_[i - 1][1]); if (d < l) break; d -= l } const a = R_[i - 1], b = R_[i], l = Math.max(.001, Math.hypot(b[0] - a[0], b[1] - a[1])), k = Math.min(1, d / l); x = lerp(a[0], b[0], k); z = lerp(a[1], b[1], k); const w = Math.atan2(b[0] - a[0], b[1] - a[1]); J.vel.set(1.7, 0, 0); dir = ang(J.dir, C.dir + w, 1 - Math.exp(-10 * dt)) }
  else { u = q.baja ? 2.5 - q.t : q.t - q.c; const ab = suave(.35, .95, u) * (1 - suave(1.95, 2.45, u)), en = suave(.95, 1.85, u); mano = Math.min(suave(0, .35, u), 1 - suave(.75, 1.05, u)) * -s; sent = en; C.ab = ab * s; const ret = .28 * suave(.35, .9, u) * (1 - en); x = lerp(s * (1.62 + ret), ASI[0], en); z = lerp(.05 - ret, ASI[1], en); y = ASI[2] * en; dir = ang(C.dir - s * Math.PI / 2, C.dir, suave(.9, 1.6, u)); if (q.baja ? u <= 0 : u >= 2.5) { J.sec = null; C.ab = 0; J.enAuto = !q.baja; if (q.baja) { delAuto(s * 1.75, .05, J.pos); J.dir = C.dir - s * Math.PI / 2 + Math.PI } } }
  if (J.sec || J.enAuto) { delAuto(x, z, J.pos); J.pos.y += y; J.dir = dir } return [sent, mano] }
let pared32=null,rebote32=false, largo32=false, impulso32=0, limpio32=true
function aPie32(){
 return cargado && modo==='juego' && !enEsp && !sube && !bajando && !cargaMapa32 &&
 !sis?.abierto && !J.enAuto && !J.sec && !J.silla && !TR.vuela && !(REAL && J.pos.y<-.5)
}
function saltar(){
 if(!aPie32())return
 if(J.alt>0){
   if(rebote32||!pared32||performance.now()-pared32.t>140||J.alt<.14)return
   J.vel.x=pared32.x*4.8;J.vel.z=pared32.z*4.8
   J.dir=Math.atan2(J.vel.x,J.vel.z)
   J.vy=Math.max(TR.salto,4.15);impulso32=.26;rebote32=true;pared32=null
   return
 }
 rebote32=false;pared32=null;impulso32=0
 largo32=Math.hypot(J.vel.x,J.vel.z)>3.6
 J.vy=largo32?Math.max(4.35,TR.salto):TR.salto
 J.alt=.01
 saltoMarea32()
}
function paredContacto32(x,z){
 const nx=J.pos.x-x,nz=J.pos.z-z,d=Math.hypot(nx,nz)
 if(J.alt>.05&&!rebote32&&d>.0001&&d<.5&&J.vel.x*nx+J.vel.z*nz<0)
   pared32={x:nx/d,z:nz/d,t:performance.now()}
}
let combo32=0,ultimo32=-2000
function pelea32(){
 if(!aPie32()||J.alt>.1||J.pu)return
 if(REAL){if(crimen.arma)crimen.cambia(0);crimen.ataca();return}
 const ahora=performance.now()
 combo32=ahora-ultimo32<950?combo32%3+1:1
 ultimo32=ahora;J.pu={k:combo32,t:0}
}
addEventListener('keydown', e => { if (e.target.id === 'gq' || e.target.id === 'mrq') return; if (modo === 'intro') return; if (entradaPortada && modo === 'cine' && e.code === 'Escape') return introducir(); if (modo === 'ropero') { if (e.code === 'Escape') cerrarRopero(); return }  if (sis?.abierto) { if (e.code === 'Escape' || e.code === 'KeyT' && !/INPUT|TEXTAREA/.test(e.target.tagName)) sis.cerrar(); return } if (e.code === 'KeyT' && !escr && sis && !enEsp && modo === 'juego') return e.preventDefault(), sis.alternar(); if (e.code === 'KeyQ' && J.enAuto && radio) return radio.cambiar(); if(e.code==='KeyY'&&!e.repeat&&!escr&&aPie32())return alternarDirecto32(); if(e.code==='Space' && modo==='juego'&&!J.enAuto){e.preventDefault();if(!e.repeat)saltar()} if(e.code==='KeyH'&&!e.repeat&&modo==='juego')limpio32=!limpio32; if (e.code === 'KeyR' && !escr && modo === 'juego') return abrirRopero(); if (REAL && /^Digit[1-4]$/.test(e.code)) crimen.cambia(+e.code[5] - 1); if(e.code==='KeyF'&&!escr&&!e.repeat)pelea32(); K[e.code] = 1; if (e.code === 'KeyE' && !(escr && pref(3))&&!e.repeat) subir(); if (e.code === 'Escape' && modo !== 'sube' && modo !== 'baja') enEsp ? volver() : menu(); if (modo === 'cine' && e.code === 'Space') libre() }); addEventListener('keyup', e => K[e.code] = 0); addEventListener('blur', () => { for (const k in K) K[k] = 0 })
// ropero: prendas que se ponen y se sacan, y color de cada pieza. Se guarda en este navegador.
const PREN = { gorro: { n: 'Gorro', op: { Sombrero: 'Sombrero', Jockey: 'Jockey', '': 'Sin gorro' } }, lentes: { n: 'Lentes', op: { '': 'Sin lentes', Lentes: 'Con lentes' } }, numero: { n: 'Número', op: { '': 'Sin número', si: 'Con ' + NUM } } }
const PINT = [['JockeyTela', 'Jockey', 'Jockey'], ['JockeyLinea1', 'Línea 1', 'Jockey'], ['JockeyLinea2', 'Línea 2', 'Jockey'], ['Gorro', 'Sombrero', 'Sombrero'], ['LentesMarco', 'Marco', 'Lentes'], ['Pelo', 'Cabello'], ['Poleron', 'Polerón'], ['Estampa', 'Número', 'si'], ['Puno', 'Puños y cuello'], ['PunoRaya', 'Rayas'], ['Polera', 'Polera'], ['Pantalon', 'Pantalón'], ['ZapatillaA', 'Zapatillas'], ['ZapatillaB', 'Detalle'], ['Suela', 'Suela'], ['Metal', 'Cadena']]
const ropa = { gorro: CFG.gorro || 'Sombrero', lentes: '', numero: '', c: {} }, rp = { mat: {}, ini: {}, a: .35, p: .04, cabeza: 1, z: 1, antes: null }
function prepararRopa(o) { o.traverse(m => { if (!m.isMesh || m.userData.sombra) return; rp.mat[m.material.name] = m.material; let p = m; while (p && !['Sombrero', 'Jockey', 'Lentes'].includes(p.name)) p = p.parent; m.userData.prenda = p?.name || ''; (rp.hay ??= new Set()).add(m.userData.prenda) }); rp.raiz = o; for (const k in rp.mat) rp.ini[k] = CFG.colores?.[k] || '#' + rp.mat[k].color.getHexString(); try { const g = JSON.parse(localStorage.getItem('ropa' + NUM)); if (g) Object.assign(ropa, { gorro: g.gorro, lentes: g.lentes, numero: g.numero || '', c: g.c || {} }) } catch { } vestir() }
const PRENDAS_DESGASTE32=['Poleron','Polera','Pantalon','Puno','PunoRaya','ZapatillaA','ZapatillaB','Suela'];
function desgasteRopa32(){const mezcla=cosmetica32.mezclaRopaConPolvo();for(const k of PRENDAS_DESGASTE32)if(rp.mat[k]&&rp.ini[k])rp.mat[k].color.set(ropa.c[k]||rp.ini[k]).lerp(new T.Color('#898077'),mezcla)}
function vestir() { rp.raiz.traverse(m => { if (!m.isMesh) return; const p = (m.userData.de || m).userData.prenda; m.visible = (!p || p === ropa.gorro || p === ropa.lentes) && (ropa.numero || !['Estampa', 'JockeyNumero'].includes((m.userData.de || m).material.name)) }); for (const k in rp.mat) rp.mat[k].color.set(ropa.c[k] || rp.ini[k]); rp.mat.JockeyNumero?.color.copy(rp.mat.Estampa && ropa.c.Estampa ? rp.mat.Estampa.color : new T.Color('#e8e8e4')); desgasteRopa32() }
function guardarRopa() { try { localStorage.setItem('ropa' + NUM, JSON.stringify(ropa)) } catch { } }
function pintarRopero() { const c = $('ropc'); c.textContent = ''; taller32.panel(c); for (const k in PREN) { const f = document.createElement('div'); f.className = 'f'; f.setAttribute('role', 'group'); f.setAttribute('aria-label', PREN[k].n); for (const v in PREN[k].op) { if (['Sombrero', 'Jockey', 'Lentes'].includes(v) && !rp.hay.has(v)) continue; const b = document.createElement('button'); b.textContent = PREN[k].op[v]; b.setAttribute('aria-pressed', ropa[k] === v); b.onclick = () => { ropa[k] = v; rp.cabeza = 1; vestir(); guardarRopa(); pintarRopero(); [...$('ropc').querySelectorAll('button')].find(x => x.textContent === PREN[k].op[v])?.focus() }; f.append(b) } c.append(f) }
  const g = document.createElement('div'); g.id = 'col'; for (const [m, n, de] of PINT) { if (!rp.mat[m] || de && de !== ropa.gorro && de !== ropa.lentes && de !== ropa.numero) continue; const l = document.createElement('label'), i = document.createElement('input'); i.type = 'color'; i.value = ropa.c[m] || rp.ini[m]; i.oninput = () => { ropa.c[m] = i.value; rp.cabeza = de || m === 'Pelo' ? 1 : 0; vestir(); guardarRopa() }; i.onfocus = () => { rp.cabeza = de || m === 'Pelo' ? 1 : 0 }; l.append(i, CFG.prendas?.[m] || n); g.append(l) } c.append(g) }
const TONOS = ['#0d0d0f', '#f1efe8', '#c4161c', '#0f6b3a', '#1c3f94', '#e8b21c', '#6b2fa0', '#e0669b', '#5a3a22', '#8d9296', '#0f8f94', '#e2601a']
function azar() { const t = () => TONOS[Math.random() * TONOS.length | 0]; for (const [m] of PINT) if (m !== 'Metal' && m !== 'Gorro' && m !== 'Pelo') ropa.c[m] = t(); ropa.c.Metal = Math.random() < .5 ? '#d9a441' : '#c9ccd1'; vestir(); guardarRopa(); pintarRopero() }
function abrirRopero() { if (modo === 'ropero' || !cargado) return; rp.antes = { modo, auto: J.enAuto, pos: J.pos.clone(), dir: J.dir }; J.enAuto = false; J.obj.visible = true; if (!REAL) { J.pos.set(...(CFG.jpos || [-1.5, 0, -11.6])); J.dir = CFG.jdir ?? .25 } J.vel.set(0, 0, 0); rp.a = .35; rp.p = .04; rp.cabeza = 1; rp.z = 1; modo = 'ropero'; cine = null; document.body.classList.remove('cine'); $('ini').hidden = true; $('tac').hidden = true; $('ay').textContent = ''; document.exitPointerLock?.(); pintarRopero(); $('rop').hidden = false; $('ropok').focus({ preventScroll: true }); $('rop').scrollTop = 0 }
function cerrarRopero() { const a = rp.antes; $('rop').hidden = true; J.pos.copy(a.pos); J.dir = a.dir; J.enAuto = a.auto; J.obj.visible = true; if (a.modo === 'intro') introducir(); else if (a.modo === 'menu') menu(); else { modo = 'juego'; $('tac').hidden = !!sis } }
const movRed32=matchMedia('(prefers-reduced-motion: reduce)');
let entradaPortada=false,pausaPortada=false;
function introducir(){
  entradaPortada=false;modo='intro';cine=null;
  document.body.classList.remove('cine');
  for(const k in K)K[k]=0;toque.x=toque.y=0;
  $('ini').hidden=false;$('ini').style.overflow='auto';$('ini').style.alignContent='safe end';
  $('tit').hidden=true;$('tac').hidden=true;
  const l=CFG.intro;
  if(l?.cam?.length>1&&l?.ver?.length>1){
    const curva=a=>new T.CatmullRomCurve3(a.map(p=>V3(...p)));
    cine={l,t:0,d:l.d||11,portada:true,cp:curva(l.cam),cm:curva(l.ver)};
    cine.cp.getPoint(0,cp);cine.cm.getPoint(0,cm);
  }
  if(!$('portada-pausa32')){
    const b=document.createElement('button');b.id='portada-pausa32';b.type='button';
    const estado=()=>{b.textContent=pausaPortada?'Reanudar fondo':'Pausar fondo';b.setAttribute('aria-pressed',String(pausaPortada))};
    b.onclick=()=>{pausaPortada=!pausaPortada;estado()};estado();
    if(cine)$('lug').append(b);
  }
  document.exitPointerLock?.();
}
function inicioDirecto32(foto=false){
  const valido=l=>l&&!l.auto&&Array.isArray(l.j)&&l.j.length>=3&&l.j.slice(0,3).every(Number.isFinite);
  const l=foto?LUG[Object.keys(LUG)[0]]:(valido(LUG[CFG.parte])?LUG[CFG.parte]:Object.values(LUG).find(valido));
  if(!l||!Array.isArray(l.j)||l.j.length<3||!l.j.slice(0,3).every(Number.isFinite))throw Error('Punto inicial no disponible');
  return l
}
function partir(l) {
  // Entrada directa por carga, nunca por clic simulado. Descarta gestos comenzados antes de estar listo.
  for(const k in K)K[k]=0;limpiaTouch32();arr=null;ini_=null;
  cv.addEventListener('click',e=>{if(!ini_){e.preventDefault();e.stopImmediatePropagation()}},{capture:true,once:true});
  J.enAuto=false;J.vel.set(0,0,0);mira.y=Number.isFinite(l.y)?l.y:0;
  libre();$('ini').hidden=true;
  if(!limpio32)aviso(tactil() ? 'Tres dedos: teléfono · Desliza hacia arriba: saltar · Doble toque derecho: pelea · Tres saltos en el sitio: concierto' : 'E usa · T teléfono · F pelea · H interfaz · Y concierto',6)
}
const tt = t => sis && tactil() ? t.replace(/^E: /, 'Toca: ') : t
const tactil = () => matchMedia('(pointer:coarse)').matches
$('ropb').onclick = $('ropt').onclick = abrirRopero; $('ropok').onclick = cerrarRopero; $('ropaz').onclick = azar; $('ropde').onclick = () => { Object.assign(ropa, { gorro: CFG.gorro || 'Sombrero', lentes: '', numero: '', c: {} }); vestir(); guardarRopa(); pintarRopero() }
const cv = R.domElement; let arr = null; cv.onclick = () => { if (sis?.abierto) return; if (modo === 'juego' && matchMedia('(pointer:fine)').matches) cv.requestPointerLock?.()?.catch?.(() => {}) }
const mover = (x, y, s) => { if (enEsp) { mvX += x * s * .12; mvY += y * s * .12; return modo === 'espacio' && esp.mover(x * s, y * s) } if (modo === 'ropero') { rp.a -= x * s * 1.4; rp.p = cl(rp.p + y * s * .7, -.35, .9); return } mira.y -= x * s; mira.p = cl(mira.p + y * s, TR.vuela && J.alt > .6 ? -1.25 : SUP ? -.95 : REAL ? -.7 : -.25, .8) }
const dedosGlobo32=new Map();let pinzaGlobo32=false,distPinza32=0;
cv.addEventListener('pointerdown',e=>{if(!enEsp||modo!=='espacio'||e.pointerType!=='touch')return;dedosGlobo32.set(e.pointerId,[e.clientX,e.clientY]);if(dedosGlobo32.size===2){const [a,b]=[...dedosGlobo32.values()];distPinza32=Math.hypot(a[0]-b[0],a[1]-b[1]);pinzaGlobo32=true;arr=null;ini_=null;e.stopImmediatePropagation()}},true);
addEventListener('pointermove',e=>{if(!dedosGlobo32.has(e.pointerId))return;dedosGlobo32.set(e.pointerId,[e.clientX,e.clientY]);if(pinzaGlobo32){if(dedosGlobo32.size===2){const [a,b]=[...dedosGlobo32.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>4&&distPinza32>4)esp.zoom(Math.max(.8,Math.min(1.25,distPinza32/d)));distPinza32=d}e.stopImmediatePropagation()}},true);
for(const ev of ['pointerup','pointercancel'])addEventListener(ev,e=>{if(!dedosGlobo32.delete(e.pointerId))return;if(pinzaGlobo32){arr=null;ini_=null;if(!dedosGlobo32.size){pinzaGlobo32=false;distPinza32=0}e.stopImmediatePropagation()}},true);
addEventListener('mousemove', e => document.pointerLockElement === cv && mover(e.movementX, e.movementY, .0022)); cv.addEventListener('wheel', e => { if (enEsp && modo === 'espacio') return esp.zoom(Math.exp(e.deltaY * .0012)); if (modo === 'ropero') rp.z = cl(rp.z * Math.exp(e.deltaY * .001), .6, 1.7) }, { passive: true }); cv.onpointerdown = e => { ini_ = { x: e.clientX, y: e.clientY, t: performance.now() }; if (sis && e.pointerType === 'touch' && modo === 'juego') return dedo(e); if (e.pointerType !== 'mouse' || modo === 'ropero' || enEsp) arr = { id: e.pointerId, x: e.clientX, y: e.clientY } }; addEventListener('pointermove', e => { if (arr?.id === e.pointerId) { mirarDedo32(e) } }); addEventListener('pointerup', e => { if (arr?.id === e.pointerId) arr = null; if (enEsp && modo === 'espacio' && e.target === cv && ini_ && Math.hypot(e.clientX - ini_.x, e.clientY - ini_.y) < 6) tocarGlobo(e) })
// Tres contactos simultáneos. Reservar el grupo hasta soltar el último.
let par32=null,tap32=null
function cancelarTap32(){if(tap32)clearTimeout(tap32.timer);tap32=null}
function parInicio32(d){
 if(par32){par32=null;d.noTap=true;return}
 if(dd.size<2)return
 const grupo=[...dd.values()]
 if(d.t-grupo[0].t>160||grupo.some(x=>x.m>=9||x.camara))return
 cancelarTap32()
 for(const x of grupo)x.noTap=true
 if(grupo.length!==3)return
 for(const x of grupo)x.reservado32=true
 par32={grupo,inicio:grupo[0].t}
 toque.x=toque.y=0
}
function parFin32(d,e,corto){
 if(!d.reservado32)return false
 const p=par32
 if(!p||!p.grupo.includes(d)||!corto||e.timeStamp-p.inicio>310||
    Math.hypot(e.clientX-d.x,e.clientY-d.y)>=9||p.grupo.some(x=>x.m>=9)){
   par32=null;return true
 }
 if(!dd.size){
   par32=null
   if(modo==='juego'&&!sis.abierto){J.pu=null;botonTelefono32.click()}
 }
 return true
}
function accionTap32(d,e){
 if(REAL&&TR.ki&&!cercaR(J.pos))return crimen.ki()
 if(REAL&&crimen.arma&&!puedeMar32()&&!cercaR(J.pos)&&J.pos.distanceTo(C.pos)>3.4)return crimen.ataca()
 if(J.alt>.1&&!J.enAuto)return; if(d.iz||!aPie32())return subir()
 if(tap32&&e.timeStamp-tap32.t<=290&&Math.hypot(d.x-tap32.x,d.y-tap32.y)<64){
   cancelarTap32();pelea32();return
 }
 cancelarTap32()
 tap32={x:d.x,y:d.y,t:e.timeStamp,timer:setTimeout(()=>{
   tap32=null;if(aPie32()&&(!dd.size||(dd.size===1&&palO)))subir()
 },295)}
}
let ini_=null,palO=null,apuntaTactil=false;const dd=new Map();
function limpiaTouch32(){soltarPal32();par32=null;cancelarTap32();clearTimeout(toque._);toque.v=0;
  if(dd.has(arr?.id))arr=null;
  const ids=[...dd.keys()];dd.clear();palO=null;apuntaTactil=false;toque.x=toque.y=0;
  for(const id of ids)try{if(cv.hasPointerCapture(id))cv.releasePointerCapture(id)}catch{}
}
function mirarDedo32(e){
  const d=dd.get(e.pointerId)
  if(d?.reservado32)return
  if(d&&!d.camara){
    const x=e.clientX-d.x,y=e.clientY-d.y
    if(Math.hypot(x,y)<9)return
    // Reservar sólo el barrido vertical rápido. En conducción, giro libre.
    if(!J.enAuto&&!J.silla&&!J.sec&&(y<0||TR.vuela)&&Math.abs(x)<Math.abs(y)*.6&&e.timeStamp-d.t<210)return
    d.camara=true
  }
  mover(e.clientX-arr.x,e.clientY-arr.y,.006)
  arr.x=e.clientX;arr.y=e.clientY
}
function dedo(e){
  if(sis.abierto){limpiaTouch32();return}
  if(dd.has(e.pointerId))return;
  if(dd.size>=3){par32=null;return}
  const iz=e.clientX<innerWidth*.45;
  const r=rolTouch32({iz,mueve:!!palO||dedoPal32!==null,mira:!!arr,n:dd.size});
  const d=marcarTouch32({id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,m:0,iz,...r},dd.values());
  dd.set(e.pointerId,d);parInicio32(d);
  try{cv.setPointerCapture(e.pointerId)}catch{}
  if(d.rol==='mover')palO=d;
  else if(d.rol==='mirar')arr={id:d.id,x:d.x,y:d.y};
}
addEventListener('pointermove',e=>{
  const d=dd.get(e.pointerId);if(!d)return;
  if(modo!=='juego'||sis?.abierto){limpiaTouch32();return}
  d.m=Math.max(d.m,Math.hypot(e.clientX-d.x,e.clientY-d.y));
  if(d.reservado32)return;
  if(palO?.id===e.pointerId){vectorPal32(e.clientX-palO.x,e.clientY-palO.y,62,toque)}
  if(d.rol!=='mover'&&d.m>=10)cancelarTap32();if(d.rol==='mirar'&&d.camara){apuntaTactil=true;d.apunto=true}
});
function terminaTouch32(e){
  const d=dd.get(e.pointerId);if(!d)return;
  if(e.type!=='pointerup')cancelarTap32();
  dd.delete(e.pointerId);
  if(palO?.id===d.id){palO=null;toque.x=toque.y=0}
  if(d.rol==='mirar'){if(arr?.id===d.id)arr=null;apuntaTactil=false}
  const corto=e.type==='pointerup'&&Math.max(d.m,Math.hypot(e.clientX-d.x,e.clientY-d.y))<10&&e.timeStamp-d.t<260;
  if(parFin32(d,e,corto))return;
  if(!d.camara&&d.rol!=='mover'&&e.type==='pointerup'&&modo==='juego'&&!sis.abierto&&e.timeStamp-d.t<330){const dy=e.clientY-d.y;if(Math.abs(dy)>70&&Math.abs(e.clientX-d.x)<Math.abs(dy)*.6){if(TR.vuela){toque.v=dy<0?1:-1;clearTimeout(toque._);toque._=setTimeout(()=>toque.v=0,700)}else if(dy<0)saltar();return}}
  if(modo==='juego'&&!sis.abierto&&permiteTap32(d,corto,dd.size)){accionTap32(d,e)}
}
const sinHud32=document.createElement('style')
sinHud32.textContent='body.saga32 > :not(canvas):not([data-saga32]){visibility:hidden!important}body.saga32 > canvas:not([data-mar32-render]){visibility:hidden!important} body.limpio32 #cal,body.limpio32 #ay,body.limpio32 #telefonoControl32,body.limpio32 [data-regreso32]{display:none!important}'
document.head.append(sinHud32)
function detectarRegreso32(){
 for(const el of document.querySelectorAll('a,button'))if(el.textContent.trim().toLowerCase()==='volver a la web')el.dataset.regreso32='1'
}
detectarRegreso32()
addEventListener('load',detectarRegreso32)
const botonTelefono32=document.createElement('button');botonTelefono32.id='telefonoControl32';botonTelefono32.type='button';botonTelefono32.hidden=true;botonTelefono32.textContent='Teléfono';botonTelefono32.setAttribute('aria-label','Abrir teléfono');botonTelefono32.setAttribute('aria-pressed','false');botonTelefono32.style.cssText='position:fixed;left:max(8px,env(safe-area-inset-left));top:max(8px,env(safe-area-inset-top));z-index:21;min-height:44px;min-width:44px;border:1px solid #9ba8b8;background:#151d2bd9;color:#fff;border-radius:10px;padding:8px;touch-action:manipulation;font:600 13px system-ui';document.body.append(botonTelefono32);
botonTelefono32.onclick=()=>{if(modo==='juego'&&!enEsp&&!cargaMapa32&&!bajando&&sis){limpiaTouch32();sis.alternar();actualizaTelefono32()}};
function actualizaTelefono32(){
 const limpio=limpio32&&modo==='juego'&&!enEsp&&!sis?.abierto&&!sube
 if(document.body.classList.contains('limpio32')!==limpio)document.body.classList.toggle('limpio32',limpio)
 const visible=!!(!limpio&&cargado&&!cargaMapa32&&!bajando&&!enEsp&&modo==='juego'&&sis&&tactil());if(botonTelefono32.hidden===visible)botonTelefono32.hidden=!visible;
 const abierto=!!sis?.abierto,et=abierto?'Cerrar teléfono':'Abrir teléfono';
 if(botonTelefono32.getAttribute('aria-label')!==et){botonTelefono32.textContent=abierto?'Cerrar':'Teléfono';botonTelefono32.setAttribute('aria-label',et);botonTelefono32.setAttribute('aria-pressed',String(abierto))}
}
for(const n of ['pointerup','pointercancel','lostpointercapture'])addEventListener(n,terminaTouch32);
function pausaEntrada32(){
 dedosGlobo32.clear();pinzaGlobo32=false;distPinza32=0
 limpiaTouch32()
 for(const k in K)K[k]=0
 arr=null;ini_=null;tiro=false;apu=0;pared32=null;impulso32=0
}
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement !== cv) { tiro = false; apu = 0 }
})
addEventListener('blur',pausaEntrada32)
addEventListener('pagehide',pausaEntrada32)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausaEntrada32()})
// tocar el globo: se calcula la latitud y longitud del punto y se baja ahi
const rg = new T.Raycaster(); let bajando=false,cargaMapa32=false,destinoGlobo32=null;
const confirmarGlobo32=document.createElement('button');confirmarGlobo32.type='button';confirmarGlobo32.className='s';confirmarGlobo32.hidden=true;confirmarGlobo32.textContent='Confirmar descenso';$('dis').after(confirmarGlobo32);
confirmarGlobo32.onclick=()=>{if(destinoGlobo32)aterrizar(destinoGlobo32.lat,destinoGlobo32.lon)};
function tocarGlobo(e) {
 if(!CFG.real||bajando||cargaMapa32||esp.bajar||esp.viajando()||esp.est.foco!=='Tierra')return;
 const v=ndc32(cv.getBoundingClientRect(),e.clientX,e.clientY);if(!v)return;const g=esp.cuerpos.Tierra;rg.setFromCamera(new T.Vector2(...v),esp.cam);
 const n=rayo32(rg.ray.origin.toArray(),rg.ray.direction.toArray(),g.g.position.toArray(),g.m.scale.x);if(!n)return;
 const geo=geo32(new T.Vector3(...n).applyQuaternion(g.q.clone().invert()).toArray());
 destinoGlobo32=geo&&destino32(geo.lat,geo.lon);confirmarGlobo32.hidden=!destinoGlobo32;
 $('dis').textContent=destinoGlobo32?'Punto elegido '+destinoGlobo32.lat.toFixed(5)+'°, '+destinoGlobo32.lon.toFixed(5)+'°. Confirma o elige otro. El globo no muestra Street View.':'La cobertura no llega tan cerca del polo.';
}
async function aterrizar(la,lo,n) {
 const d=destino32(la,lo);if(!d||bajando||cargaMapa32||!enEsp||modo!=='espacio'||esp.est.foco!=='Tierra')return false;
 bajando=true;confirmarGlobo32.disabled=true;modo='baja';$('nav').hidden=true;let r=null,ok=false,er='';
 $('dis').textContent='Verificando mapa para '+d.lat.toFixed(5)+', '+d.lon.toFixed(5);
 cargarReal(d.lat,d.lon,n).then(x=>r=x).catch(x=>er=x.message).finally(()=>ok=true);
 esp.lanzar(d.lat,d.lon,7,()=>ok,()=>{bajando=false;confirmarGlobo32.disabled=false;if(r){destinoGlobo32=null;confirmarGlobo32.hidden=true;enEsp=false;const co=nave?.tipo==='cohete',ci=Math.sin(r.dir),si=Math.cos(r.dir);colocar(r,d.lat,d.lon);if(co){const q=V3(r.x-ci*11,0,r.z-si*11);coh.pon(q,0,r.dir)}else coh?.quita();nave?.ver(null)}
 else {modo='espacio';esp.enfocarTierra32(d.lat,d.lon,true);$('nav').hidden=false;confirmarGlobo32.hidden=!destinoGlobo32;$('dis').textContent='No se pudo bajar ahí: '+(er||'no hay acceso peatonal verificado cerca del punto')+'. El lugar anterior se conserva.'}});return true
}
function globo() { if(mar32.activa||cargaMapa32||bajando||sube||enEsp||!cargado)return false;if(SUP){const n=SUP,u=mundos.up.clone();cerrarMundo();aEspacio(n,u,null);return}if(REAL)origen=[...real.coord(J.pos),real.nombre];nave?.ver(null);destinoGlobo32=null;confirmarGlobo32.hidden=true;calB.hidden = true; vuelta = [J.pos.x, J.pos.z]; J.enAuto = false; J.sec = J.silla = null; enEsp = true; modo = 'espacio'; esp.salir(...(REAL?real.coord(J.pos):BAJA)); mostrar(); $('nav').hidden = false; $('ini').hidden = true; $('ay').textContent = ''; document.exitPointerLock?.(); aviso('Gira y acerca la Tierra, toca un punto y confirma. Cartografía, no Street View.', 8) }
// plano del telefono
const mmC = document.createElement('canvas'), mmT = document.createElement('div'); mmC.width = mmC.height = 280; mmC.setAttribute('aria-label', 'Minimapa'); for (const [k, v] of Object.entries({ position: 'fixed', inset: 'auto auto 18px 18px', width: 'clamp(110px,17vw,180px)', height: 'auto', 'aspect-ratio': '1', 'border-radius': CFG.num === '27' ? '8px' : '50%', border: `3px solid ${CFG.num === '27' ? '#ffd23e' : CFG.num === '509' ? '#ff5b86' : '#fff'}`, 'z-index': 3, 'pointer-events': 'none' })) mmC.style.setProperty(k, v, 'important'); mmT.style.cssText = 'position:fixed;left:calc(clamp(110px,17vw,180px) + 34px);bottom:22px;font:700 13px/1.45 system-ui;color:#fff;text-shadow:0 0 3px #000,0 1px 5px #000;white-space:pre;pointer-events:none;z-index:3'; document.body.append(mmC, mmT); mmC.hidden = mmT.hidden = true; let tMm = 0, apu = 0
addEventListener('mousedown', e => { if (e.button === 2 && REAL && document.pointerLockElement === cv && modo === 'juego' && !sis?.abierto) apu = 1 }); addEventListener('mouseup', e => { if (e.button === 2) apu = 0 }); addEventListener('contextmenu', e => { if (REAL) e.preventDefault() }); addEventListener('wheel', e => { if (REAL && modo === 'juego' && !sis?.abierto && !J.enAuto) crimen.rueda(e.deltaY > 0 ? 1 : -1) }, { passive: true })
function minimapa(dt) { const v = REAL && modo === 'juego' && !enEsp && !sis?.abierto; const hud=v&&!limpio32;if(mmC.hidden===hud)mmC.hidden=mmT.hidden=!hud; crimen?.hud(hud); const z = v && (apu || apuntaTactil) && crimen.arma && !J.enAuto ? 1.7 : v && TR.tam < 1 ? 1.5 : 1; if (Math.abs(cam.zoom - z) > .004) { cam.zoom = lerp(cam.zoom, z, 1 - Math.exp(-12 * dt)); cam.updateProjectionMatrix() } if (v && (apu || apuntaTactil) && crimen.arma && !J.enAuto) J.dir = ang(J.dir, mira.y + Math.PI, 1 - Math.exp(-14 * dt)); if (hud && (tMm -= dt) < 0) { tMm = .12; plano(mmC, 230); mmT.textContent = J.enAuto && Math.abs(C.v) > 3 ? Math.round(Math.abs(C.v) * 3.6) + ' km/h' : crimen.dado() } }
function plano(c, m = 420) { const x = c.getContext('2d'), w = c.width, e = w / m, f = J.enAuto ? C.pos : J.pos, X = v => w / 2 + (v - f.x) * e, Z = v => w / 2 + (v - f.z) * e; x.fillStyle = '#23272f'; x.fillRect(0, 0, w, w); const ce = [...real.celdas.values()].filter(q => Math.abs(q.x - f.x) < 270 && Math.abs(q.z - f.z) < 270), po = (l, k) => { x.fillStyle = k; x.beginPath(); for (const r of l) { r.forEach((p, i) => i ? x.lineTo(X(p[0]), Z(p[1])) : x.moveTo(X(p[0]), Z(p[1]))); x.closePath() } x.fill() }; for (const q of ce) po(q.pa, '#2f5a36'); for (const q of ce) po(q.ag, '#2b5f8f'); x.lineCap = 'round'; x.strokeStyle = '#8a909c'; for (const q of ce) for (const s of q.ca) { x.lineWidth = Math.max(2, s[4] * e); x.beginPath(); x.moveTo(X(s[0]), Z(s[1])); x.lineTo(X(s[2]), Z(s[3])); x.stroke() } for (const q of ce) po(q.ed.map(b => b.r), '#4b5160'); x.fillStyle = '#ffd166'; for (const a of vida.gente) x.fillRect(X(a.x) - 2, Z(a.z) - 2, 4, 4); crimen.mapa(x, X, Z); const t = cielo.tornado; if (t) { x.strokeStyle = '#ff4d6d'; x.lineWidth = 4; for (const r of [8, 16, 24]) { x.beginPath(); x.arc(X(t.position.x), Z(t.position.z), r, 0, 7); x.stroke() } } x.save(); x.translate(w / 2, w / 2); x.rotate(Math.PI - (J.enAuto ? C.dir : J.dir)); x.fillStyle = '#ff7a3d'; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -17); x.lineTo(11, 13); x.lineTo(0, 7); x.lineTo(-11, 13); x.closePath(); x.stroke(); x.fill(); x.restore() }
async function buscarLugar(q, est) { const viaja = async (la, lo, n) => { try { return await entrarReal(la, lo, n, est) } catch (x) { est('No se pudo abrir ese lugar: ' + x.message); return null } }; try { const j = await (await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=es&q=' + encodeURIComponent(q))).json(); if (!j.length) { est('No encontré ese lugar. Prueba con calle, comuna y país.'); return null } est('Viajando…'); return await viaja(+j[0].lat, +j[0].lon, j[0].display_name.split(',').slice(0, 2).join(',')) } catch { est('El buscador no respondió.'); return null } }
const visitasPortada32=visita32({
seguro:()=>cargado&&!REAL&&!enEsp&&!sube&&modo==='juego'&&!J.sec&&!J.silla&&(J.alt||0)<.08&&Math.abs(C.v||0)<.5,
anclas:()=>anclas32(LUG),
captura:()=>({j:J.pos.clone(),dir:J.dir,m:{...mira},auto:J.enAuto,c:C.pos.clone(),cd:C.dir,cp:cp.clone(),cm:cm.clone()}),
ir:k=>ir(k),
restaura:o=>{J.pos.copy(o.j);J.dir=o.dir;Object.assign(mira,o.m);J.enAuto=o.auto;J.sec=J.silla=null;J.alt=J.vy=0;J.vel.set(0,0,0);C.pos.copy(o.c);C.dir=o.cd;C.v=0;cp.copy(o.cp);cm.copy(o.cm);libre()}});
const anclaHogar32=()=>LUG.hotel||LUG.motel||LUG.muelle||Object.values(LUG).find(l=>!l.auto&&l.j&&l.n);
const hogar32=crearHogar32({ed:NUM,storage:{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)},punto:()=>anclaHogar32()?.n||'barrio',puedeLavar:tipo=>{const l=anclaHogar32();return tipo==='ropa'||!!(tipo==='auto'&&l&&Math.abs(C.v)<.3&&Math.hypot(C.pos.x-J.pos.x,C.pos.z-J.pos.z)<3.5&&Math.hypot(C.pos.x-l.j[0],C.pos.z-l.j[1])<5)},limpiarObjeto:tipo=>{if(!cosmetica32.limpiarPolvo(tipo))return false;if(rp.raiz)desgasteRopa32();actualizaPolvo32();return true},puede:()=>{const l=anclaHogar32();return !!(l&&cargado&&!cargaMapa32&&!bajando&&!REAL&&!enEsp&&!sube&&modo==='juego'&&!J.enAuto&&!J.sec&&!J.silla&&(J.alt||0)<.08&&Math.hypot(J.pos.x-l.j[0],J.pos.z-l.j[1])<3.2)}});
if (CFG.real) { radio = crearRadio({ get cielo() { return REAL ? cielo : null }, tema: CFG.tema, artista:NUM==='27'?'Gun Sosa':NUM==='509'?'La FN 509':'32SOSAYON', lugar: () => REAL ? real.nombre.split(',')[0] : CFG.tema?.lugar || 'el puerto', muestra: t => aviso(t, 4) }); sis = crearSistema({
  rendimiento32:contenedor=>{
    const resultado=mostrarFluidez32(contenedor,fluidez32.captura(q,AJ.calidad===2))
    const seccion=contenedor.shadowRoot.querySelector('section')
    const panel=document.createElement('div')
    panel.style.cssText='margin-top:12px;padding-top:12px;border-top:1px solid #ffffff30;display:grid;gap:8px'
    panel.innerHTML='<b></b><small>Rattle32 · verificando radio…</small><output aria-live="polite"></output><button type="button" disabled>Pausar radio</button>'
    panel.querySelector('b').textContent=(mF.uniforms.dls32.value>0?'DLS32 espacial':'Sin reescalado interno')+' · '+W+'×'+H+' → '+R.domElement.width+'×'+R.domElement.height
    seccion.append(panel)
    import('./rattle32.mjs').then(({montarRadio32})=>{
      if(panel.isConnected)montarRadio32(panel,NUM==='27'?'27gunssosa':NUM==='509'?'lafnn509':'32sosayon',radio)
    }).catch(()=>{panel.querySelector('small').textContent='Rattle32 no disponible. La radio conserva su estado.'})
    return resultado
  },
  concierto:conciertoTelefono32,hogar:NUM==='32'?hogar32:null,salud32:NUM==='32'?salud32:null,cosmetica32:NUM==='32'?cosmetica32:null,seguroSalud32, TR, TR0, motor: () => motor, cohete: { llamar: llamarCohete, estado: () => coh?.estado, mundo: () => SUP, mundos: () => Object.keys(esp.cuerpos).filter(n => mundos?.puede(n)), ir: irMundo }, mar: () => mar32.abrir() || aviso('Acércate a la orilla, o nada en el agua, para bajar al mar.', 5), hora: v => cielo?.ponerHora(v), horaV: () => cielo?.hora,vidaActual32:()=>REAL?crimen?.sal:null,repintarRopa32:()=>{if(rp.raiz)vestir();actualizaPolvo32()},portadas:()=>fichas32(NUM,LUG),marcador:marcador32,visita:visitasPortada32,trucos: TRU, truco, crimen: () => REAL ? crimen : null, tema: CFG.tema, enReal: () => REAL, cielo: () => REAL ? cielo : null, radio, ajustes: AJ, otro: CFG.otro, tactil: () => tactil(), propios: Object.entries(LUG).filter(q => q[1].n).map(([k, l]) => [k, l.n]), get lugares() { return LUGR }, donde: () => [real.calle(J.pos), real.nombre].filter(Boolean).join(', '), coord: () => real.coord(J.pos), pos: () => J.pos, buscar: buscarLugar, ir: async (a, b, n, e) => { try { return await entrarReal(a, b, n, e) } catch (x) { e('No se pudo abrir ese lugar: ' + x.message); return null } }, plano, globo, propio: k => ir(k), ropa: abrirRopero, auto: () => { if (J.enAuto) return; const d = J.dir, p = V3(J.pos.x + Math.sin(d) * 4.5, 0, J.pos.z + Math.cos(d) * 4.5); choca(p, 1.4); if (REAL && real.bajoTecho(p)) return aviso('Sal a la calle para pedir tu auto.'); C.pos.copy(p); C.dir = d + Math.PI / 2; C.v = 0; aviso('Tu auto está al frente.') }, horaTxt: () => REAL ? cielo.local() : new Date().toTimeString().slice(0, 5), pausa: v => { for (const k in K) K[k] = 0; limpiaTouch32() }, guardar: () => { try { localStorage.setItem('ajustes32', JSON.stringify(AJ)) } catch { } if (cielo) { cielo.sonido = AJ.sonido; AJ.sonido && cielo.suena() } if (!AJ.sonido) radio.prender(false); talla() } }) }
const pal = $('pal')
let dedoPal32 = null
const marcaPal32=document.createElement('span')
marcaPal32.setAttribute('aria-hidden','true')
marcaPal32.style.cssText='position:absolute;left:50%;top:50%;width:26%;aspect-ratio:1;border-radius:50%;pointer-events:none;background:#d3f7ff;box-shadow:0 0 12px #42caffaa;opacity:0'
pal.appendChild(marcaPal32)
function indicarPal32(x,y){
 marcaPal32.style.opacity=dedoPal32===null?'0':'.92'
 marcaPal32.style.transform='translate('+(-50+x*125)+'%,'+(-50+y*125)+'%)'
}
function soltarPal32(e) {
  if (dedoPal32 === null || (e && e.pointerId !== dedoPal32)) return
  const id = dedoPal32
  dedoPal32 = null
  indicarPal32(0,0)
  toque.x = toque.y = 0
  if (pal.hasPointerCapture?.(id)) pal.releasePointerCapture(id)
}
function moverPal32(e) {
  if (e.pointerId !== dedoPal32) return
  const r = pal.getBoundingClientRect()
  const radio = Math.min(r.width, r.height) * 5 / 12
  if (!(radio > 0)) return soltarPal32()
  const x = e.clientX - r.left - r.width / 2
  const y = e.clientY - r.top - r.height / 2
  vectorPal32(x,y,radio,toque)
  indicarPal32(toque.x,toque.y)
}
function vectorPal32(x,y,radio,salida){
 const d=Math.hypot(x,y)
 const k=radio>0&&Number.isFinite(d)&&d>radio*.08?Math.min(1,(d/radio-.08)/.92)/d:0
 salida.x=k?x*k:0
 salida.y=k?y*k:0
}
pal.onpointerdown = e => {
  if (dedoPal32 !== null || palO || e.button !== 0) return
  try { pal.setPointerCapture(e.pointerId) } catch { return }
  dedoPal32 = e.pointerId
  moverPal32(e)
}
pal.onpointermove = moverPal32
pal.onpointerup = pal.onpointercancel = pal.onlostpointercapture = soltarPal32
$('acc').onclick = subir
// choques: cajas en planta [x0,z0,x1,z1]
let cosas = null; const caja = CFG.cajas || [[-64, 8.55, 64, 20], [-64, -40, -24.3, -8.5], [24.3, -40, 64, -8.5], [-25, -40, 25, -37.4], [-9.6, -34, -5, -26.9], [2.1, -34, 9.6, -26.9], [-6.1, -18.4, -5.1, -9.6], [5.1, -18.4, 6.1, -9.6], [19.2, -8.6, 19.8, -6.6], [23.2, -26, 23.6, -6], [-23.6, -27, -23.2, -13]]

// Paso corto para conducción terrestre. Unidades en metros y segundos.
function rodar32(dt, f, l, freno, lluvia, limite, libre) {
  const n = Math.max(1, Math.ceil(dt * 90)), h = dt / n
  const agarre = 9.81 * (.96 - .36 * lluvia)
  let impacto = 0
  for (let i=0; i<n; ++i) {
    const u = Math.abs(C.v), opuesto = f * C.v < 0
    const motor = freno || opuesto ? 0 : f * (C.ac || 5.5)
    const resist = .14 + .00036 * u*u + (freno ? .9*agarre : opuesto ? .9*agarre*Math.abs(f) : 0)
    const ax = cl(motor, -.85*agarre, .85*agarre)
    const v = C.v + ax*h
    const nueva = Math.sign(v)*Math.max(0, Math.abs(v)-resist*h)
    const longitudinal = Math.min(agarre, Math.abs(nueva-C.v)/h)
    const lateral = Math.sqrt(Math.max(0, agarre*agarre-longitudinal*longitudinal))
    C.v = cl(nueva, -Math.min(5,limite), limite)
    C.giro = lerp(C.giro, -l*.55/(1+u*.07), 1-Math.exp(-6*h))
    const curvatura = lateral/Math.max(.01,C.v*C.v)
    C.dir += cl(Math.tan(C.giro)/2.8,-curvatura,curvatura)*C.v*h
    const dx = Math.sin(C.dir), dz = Math.cos(C.dir)
    C.pos.x += dx*C.v*h
    C.pos.z += dz*C.v*h
    if (libre) continue
    const x=C.pos.x, y=C.pos.y, z=C.pos.z
    choca(C.pos,1.25)
    C.pos.y=y
    const nx=C.pos.x-x, nz=C.pos.z-z, d=Math.hypot(nx,nz)
    if (d>1e-6) {
      const normal=-(dx*nx+dz*nz)/d
      const entrada=C.v*normal
      if (entrada>0) {
        impacto=Math.max(impacto,entrada)
        C.v *= Math.sqrt(Math.max(0,1-normal*normal))
      }
    }
  }
  return impacto
}


function respuesta32(k,dt){ return 1-Math.pow(1-k,60*dt) }
const muestraCam32 = new T.Vector3()
function acortarCamara32(p,x,y,z,r){
  const dx=p.x-x, dy=p.y-y, dz=p.z-z
  const distancia=Math.hypot(dx,dy,dz)
  if(distancia<.02)return
  const pasos=Math.min(40,Math.ceil(distancia/(r*1.25)))
  const q=muestraCam32
  for(let i=1;i<=pasos;i++){
    const t=i/pasos, a=x+dx*t, b=z+dz*t
    q.set(a,y+dy*t,b)
    choca(q,r,1)
    if(Math.abs(q.x-a)+Math.abs(q.z-b)>.001){
      const k=Math.max(.01,(i-1.15)/pasos)
      p.set(x+dx*k,y+dy*k,z+dz*k)
      return
    }
  }
}
function choca(p, r, camara) { if (!camara && TR.fant && p === J.pos) return; if (SUP) { mundos.choca(p, r, camara); if (!camara) coh.choca(p, r); return } if (!camara) coh?.choca(p, r); if (REAL) return real.choca(p, r, camara); p.x = cl(p.x, -60, 60); for (const [a, b, c, d, bajo] of cosas ? caja.concat(cosas.cajas) : caja) { if (camara && bajo) continue; const x = cl(p.x, a, c), z = cl(p.z, b, d), dx = p.x - x, dz = p.z - z, l = Math.hypot(dx, dz); if (l < r) { if (l > 1e-4) { p.x = x + dx / l * r; p.z = z + dz / l * r } else { const s = [p.x - a, c - p.x, p.z - b, d - p.z], i = s.indexOf(Math.min(...s)); if (i < 2) p.x = i ? c + r : a - r; else p.z = i > 2 ? d + r : b - r } } } }
const alturaSuelo = (x, z) => SUP ? mundos.altura(x, z) : REAL ? real.altura(x, z) : CFG.alturas ? CFG.alturas.reduce((h, b) => x > b[0] && x < b[2] && z > b[1] && z < b[3] ? b[4] : h, 0) : CFG.lugares ? 0 : z > 5.1 || (z < -5 && Math.abs(x) > 24) ? .14 : z < -5 ? .012 : 0
const ang = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t, cp = V3(4, 1.6, -4), cm = V3(0, 1.4, -12), v1 = V3(), v2 = V3(); let rol = 0
function paso(dt) { const f = (K.KeyW || K.ArrowUp ? 1 : 0) - (K.KeyS || K.ArrowDown ? 1 : 0) - toque.y, l = (K.KeyD || K.ArrowRight ? 1 : 0) - (K.KeyA || K.ArrowLeft ? 1 : 0) + toque.x, on = modo === 'juego' && !sis?.abierto, OTRO = REAL || !!SUP
  const cxPolvo32=C.pos.x,czPolvo32=C.pos.z;let distancia32=0; if (on && !J.enAuto && !J.sec && !J.silla) { const ax32=J.pos.x,az32=J.pos.z; const m = Math.min(1, Math.hypot(f, l)), vmax = (K.ShiftLeft || K.ShiftRight || m > .95 && toque.y < -.9 ? 5.4 : 1.75) * m * (REAL && J.pos.y < -.5 ? .55 : 1) * TR.vel * (TR.vuela && J.alt > .6 ? 3.2 : 1)*salud32.factorMovimiento(); let tx = 0, tz = 0; if (m > .08) { const a = Math.atan2(-l, f) + mira.y; tx = -Math.sin(a) * vmax; tz = -Math.cos(a) * vmax; J.dir = ang(J.dir, a + Math.PI, 1 - Math.exp(-9 * dt)) } impulso32=Math.max(0,impulso32-dt);const k = 1 - Math.exp(-(impulso32>0?.35:J.alt>.05&&largo32?2.4:m > .08 ? 6 : 9) * dt); J.vel.x = lerp(J.vel.x, tx, k); J.vel.z = lerp(J.vel.z, tz, k); J.pos.addScaledVector(J.vel, dt); const antesX=J.pos.x,antesZ=J.pos.z; choca(J.pos, .32); paredContacto32(antesX,antesZ); const d = v1.copy(J.pos).sub(C.pos); d.y = 0; if (d.length() < 1.7) { d.setLength(1.7); J.pos.x = C.pos.x + d.x; J.pos.z = C.pos.z + d.z } distancia32=avanceValido32(J.pos.x-ax32,J.pos.z-az32,J.vel.x,J.vel.z,dt); }
  if (on && J.enAuto && !J.sec) { if (REAL && !TR.autov && alturaSuelo(C.pos.x, C.pos.z) < -.5) { C.v *= Math.exp(-2.4 * dt); if ((C.hu = (C.hu || 0) + dt) > 2.6) { C.hu = 0; C.v = 0; J.enAuto = false; J.pos.set(C.pos.x + Math.cos(C.dir) * 2.6, -1.05, C.pos.z - Math.sin(C.dir) * 2.6); aviso('El auto se hundió. Pide otro desde el teléfono.', 5) } } else C.hu = 0; 
    const vuelo=REAL && TR.autov
    const humedad=SUP || vuelo ? 0 : REAL ? cl(cielo.est?.ll || 0,0,1) : CFG.lluvia ? 1 : 0
    const vmax=(C.vm || 20)*(REAL && crimen.dano>=100 ? 0 : REAL ? 1-crimen.dano*.004 : 1)
    const golpe=J.enAuto ? rodar32(dt,f,l,K.Space&&!vuelo,humedad,vmax,vuelo&&C.pos.y>14) : 0
    if (golpe>.6) {
      trauma=Math.min(1,trauma+golpe*.04)
      if (REAL) crimen.golpe(golpe)
    }
    mira.y = ang(mira.y, C.dir + Math.PI, 1 - Math.exp(-(arr || document.pointerLockElement ? .8 : 2) * dt)) }
  salud32.paso(dt,{seguro:seguroSalud32(),descanso:!!J.silla,enConsulta:!!sis?.abierto});
  if(cosmetica32.paso(dt,{jugando:on,distancia:distancia32,distanciaAuto:on&&J.enAuto?Math.hypot(C.pos.x-cxPolvo32,C.pos.z-czPolvo32):0,seco:REAL?cielo?.est?.ll<.1:!!CFG.seco||!CFG.lluvia})){if(rp.raiz)desgasteRopa32();actualizaPolvo32()}
  if (C.pint) {
    const mojado=SUP ? 0 : REAL ? cl(cielo.est?.ll || 0,0,1) : CFG.lluvia ? 1 : 0
    C.pint.clearcoatRoughness=lerp(C.pint.clearcoatRoughness,.13-.09*mojado,1-Math.exp(-dt*1.8))
  }
  if (C.haz) C.haz.visible = J.enAuto; C.freno && (C.freno.emissiveIntensity = J.enAuto && (f*C.v < 0 || (K.Space && !(REAL && TR.autov))) ? 16 : 4)
  if (!SUP) { if (REAL && TR.autov && J.enAuto) { C.vy = lerp(C.vy || 0, K.Space ? 11 : K.KeyC ? -11 : 0, 1 - Math.exp(-3 * dt)); C.pos.y = cl(C.pos.y + C.vy * dt, alturaSuelo(C.pos.x, C.pos.z), 380) } else { const y = alturaSuelo(C.pos.x, C.pos.z); if (C.pos.y > y + .6) { C.vy = (C.vy || 0) - 9.81 * dt; C.pos.y = Math.max(y, C.pos.y + C.vy * dt); if (C.pos.y === y) { if (REAL && C.vy < -7) crimen.golpe(-C.vy); C.vy = 0 } } else C.pos.y = lerp(C.pos.y, y, 1 - Math.exp(-10 * dt)) } } C.obj.position.copy(C.pos); C.obj.rotation.set(0, C.dir, 0); for (const [e, r, d] of C.ruedas) { if (d) e.rotation.y = C.giro; r.rotation.x += C.v * dt / .38 }
  let se = null; if (J.sec) se = secuencia(dt); else if (J.enAuto) { delAuto(ASI[0], ASI[1], J.pos); J.pos.y += ASI[2]; J.dir = C.dir; J.vel.set(0, 0, 0); se = [1, 0] } if (!J.silla) J.sk = 0; if (J.enAuto || J.sec) {} else if (J.silla) { J.vel.set(0, 0, 0); const q = J.silla; J.sk = Math.min(1, (J.sk || 0) + dt * 1.7); const k = suave(0, 1, J.sk); J.pos.set(lerp(J.pos.x, q.p[0], .12), lerp(J.pos.y, q.y * k, .3), lerp(J.pos.z, q.p[1], .12)); J.dir = ang(J.dir, q.dir, .14); se = [k, 0, 1] } else if (!sube) { J.pos.y -= J.alt || 0; J.pos.y = lerp(J.pos.y, alturaSuelo(J.pos.x, J.pos.z), 1 - Math.exp(-14 * dt)); const em = REAL && !real.bajoTecho(J.pos) ? cielo.empuje(J.pos) : null; if (em) { J.pos.x += em[0] * dt; J.pos.z += em[1] * dt; if (em[2]) J.vy = Math.min(9, (J.vy || 0) + 26 * dt); trauma = Math.max(trauma, em[3] * .5); real.choca(J.pos, .32) } if (TR.vuela) { const e = (on ? 1 : 0) * Math.sqrt(TR.vel), u = J.alt > .6 ? -Math.sin(mira.p - .10) * Math.hypot(J.vel.x, J.vel.z) * Math.sign(f || 0) : 0; J.vy = lerp(J.vy || 0, (K.Space || toque.v > 0 ? 9 : K.KeyC || toque.v < 0 ? -9 : 0) * e + u, 1 - Math.exp(-5 * dt)) } else J.vy = (J.vy || 0) - ((SUP ? mundos.dato.g : 9.81) * TR.grav + (OTRO && K.KeyC && J.alt > .3 ? 7 : 0)) * dt; J.alt = (J.alt || 0) + J.vy * dt; if (J.alt <= 0) { largo32=false;rebote32=false;impulso32=0;pared32=null;J.alt = 0; J.obj.scale.setScalar(OTRO ? TR.tam : 1); if (J.vy < -7) trauma = Math.min(1, trauma + .3); if (REAL && J.vy < -10.5 && !TR.vuela && J.pos.y > -.5) crimen.hiere((-J.vy - 10.5) * 7); J.vy = 0 } const te = REAL ? real.techo(J.pos) - 1.9 : CFG.techos ? 9 : 9; if (real?.bajoTecho(J.pos) && REAL && J.pos.y + J.alt > te) { J.alt = Math.max(0, te - J.pos.y); J.vy = Math.min(0, J.vy) } J.pos.y += J.alt } J.obj.position.copy(J.pos); J.obj.rotation.y = J.dir; andar(dt,se?.[0]??0,se?.[1]??0,se?.[2]??0,distancia32,on&&!sube); for (const k of [1, -1]) if (C.puerta?.[k]) C.puerta[k].rotation.y = lerp(C.puerta[k].rotation.y, Math.sign(C.ab || 0) === k ? -k * 1.15 * Math.abs(C.ab) : 0, 1 - Math.exp(-18 * dt))
  const t = performance.now() / 1000, foco = (J.enAuto || J.sec) && modo !== 'menu' ? C.pos : J.pos, vel = J.enAuto ? Math.abs(C.v) : Math.hypot(J.vel.x, J.vel.z), n = iluminar(v1.copy(foco).setY(1.2)); uS.value.set(n[0], n[1], n[2]); uL_.t.value = t % 1000
  if (cine?.portada) {
    if(!movRed32.matches&&!pausaPortada)cine.t=(cine.t+dt/cine.d)%2;
    const v=cine.t<=1?cine.t:2-cine.t,e=v*v*(3-2*v);
    cine.cp.getPoint(e,cp);cine.cm.getPoint(e,cm);
  }
  else if (cine) { cine.t += dt / (cine.d || 7); const u = cl(cine.t, 0, 1), e = u * u * (3 - 2 * u), g = (a, o) => new T.CatmullRomCurve3(a.map(p => V3(...p))).getPoint(e, o); g(cine.l.cam, cp); g(cine.l.ver, cm); if (u >= 1) libre() }
  else if (modo === 'menu') { const a = t * .05 + .6; v1.set(foco.x + Math.sin(a) * 1.1 + 2.6, foco.y + 1.35, foco.z + 3.4 + Math.cos(a) * .5); choca(v1, .25); cp.lerp(v1, 1 - Math.exp(-1.6 * dt)); cm.lerp(v2.set(foco.x + (innerWidth > innerHeight ? -.7 : 0), foco.y + (innerWidth > innerHeight ? 1.05 : .5), foco.z), 1 - Math.exp(-3 * dt)) }
  else if (sube?.como === 'cohete' || sube?.como === 'posa') camCohete(dt)
  else if (modo === 'sube') { v1.set(foco.x + 2.8, Math.max(1.2, foco.y * .75 + .6), foco.z + 4.2); cp.lerp(v1, 1 - Math.exp(-1.5 * dt)); cm.lerp(v2.set(foco.x, foco.y + 1.2, foco.z), 1 - Math.exp(-4 * dt)) }
  else if (modo === 'ropero') { const an = innerWidth > innerHeight, di = (rp.cabeza ? .98 : 2.5) * rp.z * (an ? 1 : rp.cabeza ? 1.35 : 2), al = J.pos.y + (rp.cabeza ? 1.62 : .98), a = J.dir + rp.a, la = an ? .20 * di : 0, ba = an ? 0 : .165 * di; v1.set(J.pos.x + Math.sin(a) * di * Math.cos(rp.p) + Math.cos(a) * la, al + Math.sin(rp.p) * di - ba, J.pos.z + Math.cos(a) * di * Math.cos(rp.p) - Math.sin(a) * la); v1.y = Math.max(.25, v1.y); const k = 1 - Math.exp(-7 * dt); cp.lerp(v1, k); cm.lerp(v2.set(J.pos.x + Math.cos(a) * la, al - ba, J.pos.z - Math.sin(a) * la), k) }
  else { const vertical32=cam.aspect<.85, di = J.enAuto ? (vertical32?7:5.3) : (vertical32?3.15:2.35), al = J.enAuto ? 1.35 : (vertical32?1.28:1.52), la = J.enAuto ? 0 : (vertical32?.19:.42), py = mira.p + (J.enAuto ? .06 : 0), dx = Math.sin(mira.y) * Math.cos(py), dz = Math.cos(mira.y) * Math.cos(py); v1.set(foco.x + dx * di + Math.cos(mira.y) * la, foco.y + al + Math.sin(py) * di, foco.z + dz * di - Math.sin(mira.y) * la); v1.y = SUP ? Math.max(mundos.altura(v1.x, v1.z) + .32, v1.y) : REAL ? Math.min(real.techo(foco), Math.max(foco.y + .35, v1.y)) : Math.max(.35, v1.y); 
    cp.lerp(v1, 1 - Math.exp(-(J.enAuto ? 6 : 9) * dt))
    // Comprobar la trayectoria ya interpolada, también al doblar esquinas.
    if (!(J.enAuto && REAL && TR.autov && foco.y > 14)) {
      acortarCamara32(cp, foco.x + Math.cos(mira.y)*la*.5, foco.y+al,
        foco.z - Math.sin(mira.y)*la*.5, J.enAuto ? .24 : .15)
    }
    v2.set(foco.x - dx * 3 + Math.cos(mira.y) * la, foco.y + al - Math.sin(py) * 3 - .05, foco.z - dz * 3 - Math.sin(mira.y) * la); cm.lerp(v2, 1 - Math.exp(-13 * dt)) }
  trauma *= Math.exp(-3 * dt)
  const reducida32 = movRed32.matches
  const aPie32 = modo==='juego' && !cine && !J.enAuto && !J.silla && !J.sec && !TR.vuela && !sube && !sis?.abierto
  apoyoVista32 = apoyoCamara32(apoyoVista32,dt,vel,aPie32 && !reducida32,J.alt>0)
  const quietaPortada=reducida32 || (modo==='intro' && pausaPortada) || modo==='ropero', s = (a, b) => Math.sin(t * a + b) * .6 + Math.sin(t * a * 2.3 + b * 3) * .4, am = quietaPortada ? 0 : .008 + Math.min(vel,22) * .0016 + trauma * .065, pb = Math.sin(J.fase * 2) * .018 * apoyoVista32
  cam.position.set(cp.x + s(.9, 1) * am, cp.y + s(1.1, 2) * am + pb, cp.z + s(.8, 5) * am); cam.lookAt(cm.x + s(.7, 3) * am * 1.6, cm.y + s(.95, 4) * am * 1.6, cm.z); rol = quietaPortada ? 0 : lerp(rol, s(.5, 6) * .008 + (J.enAuto ? -C.giro * vel * .006 : Math.sin(J.fase) * .014 * apoyoVista32), respuesta32(.1,dt)); cam.rotateZ(rol); cam.fov = lerp(cam.fov, modo === 'ropero' ? 38 : TR.fov && modo === 'juego' ? TR.fov : sube?.como === 'cohete' || sube?.como === 'posa' ? 52 : cine ? 40 : J.enAuto ? 60 + (reducida32 ? 0 : Math.min(vel * .7,22)) : 56 + (reducida32 ? 0 : Math.min(vel,16)), respuesta32(.06,dt)); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
  if (coh && coh.estado !== 'nada') { const e = coh.paso(dt, REAL ? cielo.niebla : null, H * .9); if (e === 'toco' && !sube) aviso('Cohete listo. Acércate y sube con E.', 5) } eventos(dt, on); minimapa(dt); if (SUP) { mundos.paso(dt); mar.paso(dt, J.pos, coh.listo ? v3.copy(coh.g.position).setY(coh.g.position.y + 6) : null); solL.position.copy(J.obj.position).addScaledVector(mundos.sol, 40); solL.target.position.copy(J.obj.position); solL.target.updateMatrixWorld(); pasoTraje() } if (lluvia) lluvia.visible = REAL || !CFG.seco; if (REAL) { nube = Math.max(nube, real.paso(dt, foco)); const de = real.bajoTecho(cam.position); cielo.paso(dt, foco, cam, de); vida.paso(TR.hielo ? 0 : dt, foco, on, de); crimen.paso(dt, on && tiro); const u = cielo.u, d = u.uDi.value; S.fog.color.copy(cielo.niebla); S.fog.density = de ? .002 : cielo.den; amb.color.setRGB(u.uAm.value.x, u.uAm.value.y, u.uAm.value.z); amb.groundColor.copy(amb.color).multiplyScalar(.55); amb.intensity = de ? 2.2 : lerp(3.6, 3.2, d); solL.position.copy(J.obj.position).addScaledVector(u.uL.value, 40); solL.target.position.copy(J.obj.position); solL.color.setRGB(u.uSo.value.x, u.uSo.value.y, u.uSo.value.z); solL.intensity = de ? 0 : 2.6; for (const v of vivas) v.intensity *= de ? .32 + .5 * d : 1 - d; if (!de && u.uSo.value.x > .5) uS.value.copy(J.obj.position).addScaledVector(u.uL.value, 60); if (lluvia) lluvia.geometry.setDrawRange(0, (CFG.lluvia * 2 * cielo.est.ll | 0) & ~1); if ((tCal -= dt) < 0) { tCal = .5; rotulo() } } else if (!SUP) cosas?.paso(dt, foco); const cu_ = cam.position, te_ = REAL ? real.bajoTecho(cu_) : (CFG.techos || []).some(b => cu_.x > b[0] && cu_.x < b[2] && cu_.z > b[1] && cu_.z < b[3] && cu_.y < b[4]); if (lluvia) { lluvia.visible = !SUP && !(REAL && te_); mF.uniforms.ll.value = SUP || te_ || !AJ.gotas ? 0 : REAL ? cielo.est.ll : CFG.seco ? 0 : .8 } uSy.value = SUP ? alturaSuelo(J.pos.x, J.pos.z) + .02 : REAL && !J.enAuto ? J.pos.y > 1 ? alturaSuelo(J.pos.x, J.pos.z) : 0 : 0; if (radio && J.enAuto !== J.ra) { J.ra = J.enAuto; if (J.enAuto && AJ.sonido && !directo32) radio.prender(true); else if (!J.enAuto && radio.on) radio.prender(false) } const dic = REAL && vida.dicho(J.pos); const co = on && !J.enAuto && !J.sec && !J.silla && (OTRO || coh?.cerca(J.pos) ? cercaR(J.pos) : cosas?.cerca(J.pos)); if (modo === 'juego') $('ay').textContent = tt(sis?.abierto ? '' : SUP && mar.linea ? '— ' + mar.linea + (mar.cerca(J.pos) ? '  (E: ' + mar.texto() + ')' : '') : dic ? '— ' + dic : J.silla ? 'E: pararse' : co ? 'E: ' + co.texto() : !J.enAuto && Math.hypot(J.pos.x - FR.position.x, J.pos.z - FR.position.z) < 1.3 ? 'E: probar la fruta que brilla' : J.sec ? '' : J.enAuto ? (Math.abs(C.v) < 2 ? 'E: bajar del auto' : '') : puedeMar32() ? 'E: sumergirse' : J.pos.distanceTo(C.pos) < 3.4 ? 'E: subir al auto' : ''); else if (modo === 'cine') $('ay').textContent = '' }
// mundo real: se esconde el barrio propio y se levanta la ciudad pedida alrededor del personaje
let tCal = 0, ocultos = [], casaB = null
const LUGR = CFG.reales || [['Santiago, Plaza Baquedano', -33.4372, -70.6341], ['Valparaíso', -33.0403, -71.6273], ['Puente Alto', -33.6096, -70.5755], ['Nueva York', 40.7580, -73.9855], ['París', 48.8606, 2.3376], ['Tokio', 35.6595, 139.7005]]
const calB = document.createElement('div'); calB.id = 'cal'; calB.hidden = true; calB.style.cssText = 'position:fixed;left:16px;top:14px;text-shadow:0 1px 6px #000;pointer-events:none;font-weight:700;max-width:60vw;transition:opacity 1s'; document.body.append(calB)
function rotulo() { const c = real.calle(J.pos), a = real.abierto, p = a && real.bajoTecho(J.pos) ? 'Piso ' + (a.f + 1) + ' de ' + a.B.n : ''; calB.replaceChildren(); const l = [[[p, c, real.nombre].filter(Boolean).join(' · '), ''], ['© colaboradores de OpenStreetMap · OpenFreeMap · OpenMapTiles', 'font:400 11px system-ui;opacity:.8;margin-top:3px']]; for (const [t, e] of l) { const d = document.createElement('div'); d.textContent = t; d.style.cssText = e; calB.append(d) } const tx = calB.textContent; if (tx !== calB.dataset.t) { calB.dataset.t = tx; calB.style.opacity = 1; clearTimeout(calB._); calB._ = setTimeout(() => calB.style.opacity = 0, 7000) } calB.hidden = enEsp || modo === 'menu' || modo === 'ropero' }
// Mantener libre el encuadre sin desactivar el mapa ni los controles de viaje.
{
  const nav32=document.getElementById('nav')
  if(nav32){
    const estilo=document.createElement('style')
    estilo.textContent=`
    #nav{background:rgba(6,12,20,.87);border-radius:0 0 0 18px;color:#fff;padding-top:62px;overscroll-behavior:contain}
    #nav.vistaLibre32{display:none!important}
    #vista32{display:none;position:fixed;right:12px;top:max(8px,env(safe-area-inset-top));z-index:5;min-height:44px;font:600 14px system-ui;border-radius:20px;color:white;background:#101a29e8;border:1px solid #ffffff54;pointer-events:auto;touch-action:manipulation;padding:8px 16px}
    #nav:not([hidden]) + #vista32{display:block}
    .avB{color:white;background:#060e19de;padding:8px 14px;border-radius:12px;width:max-content;overflow-wrap:anywhere}
    #ay{max-width:84vw;width:max-content;text-align:center}
    @media(orientation:portrait){#nav{top:auto;bottom:0;max-height:44vh;padding:16px 14px max(16px,env(safe-area-inset-bottom));border-radius:18px 18px 0 0}#nav h2{font-size:24px}}
    @media(pointer:coarse){#ay{bottom:144px}}
    `
    document.head.append(estilo)
    const vista=document.createElement('button')
    vista.id='vista32';vista.type='button';vista.setAttribute('aria-controls','nav')
    nav32.after(vista)
    function verPanel32(abierto){
      nav32.classList.toggle('vistaLibre32',!abierto)
      vista.textContent=abierto?'Ocultar panel':'Ver destinos'
      vista.setAttribute('aria-expanded',String(abierto))
    }
    verPanel32(true)
    vista.onclick=()=>verPanel32(nav32.classList.contains('vistaLibre32'))
    new MutationObserver(()=>{if(nav32.hidden)verPanel32(true)}).observe(nav32,{attributes:true,attributeFilter:['hidden']})
  }
}
const avB = document.createElement('div'); avB.setAttribute('role', 'status'); avB.style.cssText = 'position:fixed;left:50%;top:16px;transform:translateX(-50%);max-width:86vw;text-align:center;font-weight:650;text-shadow:0 1px 8px #000,0 0 2px #000;transition:opacity .6s;opacity:0;pointer-events:none;z-index:4'; { const e = document.createElement('style'); e.textContent = '@media(orientation:portrait){.avB{top:84px!important;max-width:92vw!important;font-size:14px}}'; document.head.append(e); avB.className = 'avB' } document.body.append(avB)
function aviso(t, s = 5) { if (!t) return; avB.textContent = t; avB.style.opacity = 1; clearTimeout(avB._); avB._ = setTimeout(() => avB.style.opacity = 0, s * 1000) }
async function cargarReal(lat, lon, n, est = () => { }) { cielo ??= crearCielo({ T, S, R, V3, avisa: () => { } }); cielo.sonido = AJ.sonido; if (!real) { real = crearReal({ T, S, tex, U, cubo, sueloMojado, suelos, J, C, cielo }); real.pc = () => sis?.pc() } if (!vida) { est('Preparando la gente…'); vida = await crearVida({ T, S, R, real, cielo, tex, J, C, Cargador: GLTFLoader, NUM }); vida.g.visible = REAL; real.vida = vida; crimen = crearCrimen({ T, S, J, C, cam, real, vida, cielo, aviso, sonido: () => AJ.sonido, choque: v => trauma = Math.min(1, trauma + v), pintura: C.pint, retro: v => mira.p -= v }); crimen.tienda = k => sis?.telefono(k === 'autos' ? 'autos' : 'armas') } if (!cielo.visto) { cielo.visto = 1; const t = CFG.tema || {}; if (t.clima) cielo.elegir(t.clima); if (t.hora != null) cielo.ponerHora(t.hora) } return real.entrar(lat, lon, n, est) }
async function entrarReal(lat,lon,n,est){const d=destino32(lat,lon);if(!d||cargaMapa32||bajando||mar32.activa||sube||enEsp)return null;cargaMapa32=true;try{const r=await cargarReal(d.lat,d.lon,n,est);if(r){coh?.quita();colocar(r,d.lat,d.lon)}else est?.('No hay acceso peatonal verificado cerca del punto. Se conserva el mapa anterior.');return r}finally{cargaMapa32=false}}
function colocar(r, lat, lon) {
  if (SUP) cerrarMundo(); origen = null
  if (!REAL) { casaB = { amb: [amb.color.clone(), amb.groundColor.clone(), amb.intensity], fog: S.fog.color.clone(), niebla: S.fog.density, far: cam.far, baja: [...BAJA] }; const q = new Set([real.g, cielo.g, vida.g, crimen.g, solL, solL.target, suelos, J.obj, C.obj, amb, lluvia, OV, coh.g, ...cohX, mundosG, ...(traje || []), ...vivas]); ocultos = [...S.children.filter(o => !q.has(o)), ...suelos.children.filter(o => o !== real.gs)].filter(o => o.visible); for (const o of ocultos) o.visible = false; FR.position.y = -500; FR.userData.x = FR.position.x; FR.position.x = 1e6 }
  cielo.poner(lat,lon);REAL = true; real.mostrar(true); cielo.mostrar(true); vida.g.visible = true; crimen.activar(true); if (AJ.sonido && navigator.userActivation?.hasBeenActive !== false) cielo.suena(); J.alt = J.vy = 0; aviso(CFG.real ? cielo.texto() : ''); BAJA[0] = lat; BAJA[1] = lon; S.fog.density = .0052; cam.far = 900; OV.visible = false; OV.userData.no = 0; reloj = 0
  const c = Math.cos(r.dir), s = Math.sin(r.dir), l = r.ancho / 2; J.enAuto = false; J.sec = J.silla = null; J.vel.set(0, 0, 0); J.pos.set(r.px,0,r.pz); J.dir = r.dir; mira.y = r.dir + Math.PI; mira.p = .06; C.pos.set(r.x + s * 6 + c * (l - 1.3), 0, r.z + c * 6 - s * (l - 1.3)); C.dir = r.dir; C.v = 0; cp.set(J.pos.x - s * 2.3, 1.8, J.pos.z - c * 2.3); cm.set(J.pos.x + s * 3, 1.4, J.pos.z + c * 3); nube = 1; $('ini').hidden = true; $('nav').hidden = true; libre(); aviso('Punto seleccionado: '+lat.toFixed(5)+', '+lon.toFixed(5)+' · Llegada cartográfica a '+Math.round(r.desvio)+' m. © OpenStreetMap / OpenFreeMap.',7);return r }
function salirReal() { REAL = false; real.mostrar(false); cielo.mostrar(false); vida.g.visible = false; crimen.activar(false); solL.intensity = 0; amb.color.copy(casaB.amb[0]); amb.groundColor.copy(casaB.amb[1]); amb.intensity = casaB.amb[2]; S.fog.color.copy(casaB.fog); lluvia?.geometry.setDrawRange(0, CFG.seco ? 0 : Infinity); for (const o of ocultos) o.visible = true; S.fog.density = casaB.niebla; cam.far = casaB.far; BAJA[0] = casaB.baja[0]; BAJA[1] = casaB.baja[1]; FR.position.x = FR.userData.x; FR.position.y = 0; calB.hidden = true; C.pos.set(...(CFG.cpos || [3.1, 0, -9.2])); C.dir = CFG.cdir ?? 2.75; C.v = 0; OV.visible = false }
let ant=null,fluidez32=crearFluidez32()
function reiniciarReloj32(){
  ant=null;fluidez32.reiniciar()
}
document.addEventListener('visibilitychange',reiniciarReloj32)
addEventListener('pageshow',reiniciarReloj32)
function adaptar32(ms){
  const antes=fluidez32.extraDLS()
  const nuevo=fluidez32.paso(ms,q,AJ.calidad===2,cargaMapa32,sis?.abierto,AJ.calidad,modo!=='menu'&&modo!=='intro'&&cargado)
  if(nuevo!==q||antes!==fluidez32.extraDLS()){q=nuevo;talla()}
}
function simular32(dt){
  const n=Math.min(3,Math.max(1,Math.ceil(dt*30-1e-6)))
  for(let i=0;i<n;i++){
    if(enEsp||mar32.activa||cargaMapa32||!cargado)break
    paso(dt*TR.lento/n)
  }
}
const puedeMar32=()=>cargado&&!cargaMapa32&&!bajando&&modo==='juego'&&!enEsp&&!sube&&!sis?.abierto&&!J.enAuto&&!J.sec&&!J.silla&&Math.abs(J.alt||0)<.1&&!SUP&&(REAL&&J.pos.y<-.5||orillaMar32({pos:J.pos,real:REAL?real:null,muelle:!!CFG.mar&&String(NUM)==='32'}));
const mar32 = crearMar32({T,R,num:String(NUM),storage:(()=>{try{return localStorage}catch{return null}})(),puedeEntrar:puedeMar32,alEntrar:()=>{modo='mar32';J.vel.set(0,0,0);for(const k in K)K[k]=0;limpiaTouch32();document.exitPointerLock?.()},alSalir:()=>{if(modo==='mar32')modo='juego';for(const k in K)K[k]=0;toque.x=toque.y=0}});
let mvX = 0, mvY = 0, eV = -1
function pasoEsp(dt) { esp.paso(dt); pasoBum(dt); minimapa(dt); if (nave) { nave.paso(dt, esp.cam, esp.est.ojo, esp.viajando(), mvX, mvY); mvX *= Math.exp(-6 * dt); mvY *= Math.exp(-6 * dt); coh.paso(dt) } const v = esp.viajando() ? 1 : 0; if (v !== eV) { eV = v; bloqueos() } }
function bucle(t){
 requestAnimationFrame(bucle)
 if(document.hidden){reiniciarReloj32();return}
 const r=ant===null?0:t-ant
 ant=t
 if(pendienteTam32)talla()
 adaptar32(r)
 const dt=r>0&&r<=200?Math.min(.1,r/1000):1/60
 if(instancia32){
   try{instancia32.paso(dt)}catch(err){dejarSaga32();console.error(err);aviso('Regresaste al juego.')}
   return
 }
 actualizaTelefono32();if(SUP)explorar32();avisoDirecto32();avanzarDirecto32(dt);if(mar32.activa){mar32.paso(dt);if(mar32.dibujar())return;} if (enEsp) { telefonoMano32?.actualizar(false);pasoEsp(dt); nube = esp.bajar && !esp.bajar.dir1 ? esp.bajar.nube : Math.max(0, nube - dt * .8); negro = esp.bajar?.dir1 ? esp.bajar.nube : Math.max(0, negro - dt * 1.4); viaje = Math.max(0, viaje - dt * .03) } else if (cargado&&!cargaMapa32) { simular32(dt); if (!sube) { nube = Math.max(0, nube - dt * .75); negro = Math.max(0, negro - dt * 1.4) } } hogar32.paso(dt,cargado&&!cargaMapa32&&!bajando&&!enEsp&&modo==="juego"&&!sis?.abierto); dibujarVista32(); }
const num = (x, d = 0) => x.toLocaleString('es-CL', { maximumFractionDigits: d })
const GRU = [['sistema', 'Sistema solar'], ['estrellas', 'Estrellas y otros planetas'], ['raros', 'Agujeros negros y supernova'], ['galaxias', 'Galaxias']], bEsp = {}
const lejosTxt = al => al >= 1e6 ? num(al / 1e6, al < 1e7 ? 2 : 0) + ' millones de años luz' : num(al, al < 100 ? 1 : 0) + ' años luz'
function marcarLugar32(p){
 if(!CFG.real||!enEsp||modo!=='espacio'||esp.viajando()||esp.bajar||bajando||cargaMapa32||esp.est.foco!=='Tierra')return false
 destinoGlobo32=p
 esp.enfocarTierra32(p.lat,p.lon,true)
 confirmarGlobo32.hidden=false
 $('dis').textContent='Punto elegido '+p.lat.toFixed(5)+'°, '+p.lon.toFixed(5)+'°. Confirma el descenso para cargar las calles.'
 return true
}
function mostrar() { confirmarGlobo32.hidden=esp.est.foco!=='Tierra'||!destinoGlobo32;const n = esp.est.foco, o = esp.cuerpos[n], d = esp.dato(n), t = d.luz, l = t < 90 ? num(t, 1) + ' segundos' : t < 5400 ? num(t / 60) + ' minutos' : num(t / 3600, 1) + ' horas'; $('nom').textContent = n === 'Agujero negro' ? 'Cygnus X-1' : n === 'Supernova' ? 'Cassiopeia A' : n; $('dat').textContent = d.txt; $('dis').textContent = o.gal?.mw ? 'El centro está a unos 26.700 años luz de nosotros. El punto marcado es el Sol.' : d.al ? `Está a ${lejosTxt(d.al)}: la luz que llega hoy salió hace ${d.al >= 1e6 ? num(d.al / 1e6, d.al < 1e7 ? 2 : 0) + ' millones de' : num(d.al)} años.` : d.km ? `Hoy está a ${d.km > 1e6 ? num(d.km / 1e6, 1) + ' millones de km' : num(d.km) + ' km'} de la Tierra. Su luz tarda ${l}.` : ''; for (const k in bEsp) bEsp[k].setAttribute('aria-pressed', k === n); const g = $('ast').querySelector(`details[data-g="${o.grupo}"]`); if (g) g.open = true; bloqueos()
 prepararPanel32(panelExpedicion32,n,CFG.real,destinoGlobo32,marcarLugar32,o.gal)
}
function bloqueos() { if (!bAte) return; const n = esp.est.foco, o = esp.cuerpos[n]; bAte.hidden = !mundos?.puede(n) || esp.viajando(); bAte.textContent = (misiones32[n]?.tipo==='Sonda simulada'?'Enviar sonda a ':misiones32[n]?.tipo==='Simulación hipotética'?'Simular descenso en ':'Aterrizar en ') + (n === 'Luna' ? 'la Luna' : n); bExp.hidden = !CFG.real || !o.m || !!o.lam || esp.viajando(); bExp.textContent = o.k === 0 ? 'Explotar esta estrella' : 'Explotar ' + ({ Luna: 'la Luna', Tierra: 'la Tierra' }[n] || n); for (const k in bEsp) bEsp[k].style.opacity = !motor && LEJOS[esp.cuerpos[k].grupo] ? .55 : 1; pista.hidden = motor }
const panelExpedicion32=document.createElement('div')
confirmarGlobo32.after(panelExpedicion32)
let bAte = null, bExp = null, pista = null
if (0) { const f = document.createElement('form'); f.className = 'f'; f.id = 'mr'; f.style.cssText = 'pointer-events:auto;align-items:center'; const t = document.createElement('label'); t.textContent = 'Mundo real'; t.htmlFor = 'mrq'; t.style.cssText = 'font-weight:700;width:100%'; const i = document.createElement('input'); i.id = 'mrq'; i.placeholder = 'Escribe una calle o ciudad'; i.autocomplete = 'off'; i.style.cssText = 'flex:1 1 200px;max-width:320px;min-width:0;min-height:44px;box-sizing:border-box;padding:8px 12px;border:1px solid #ffffff60;border-radius:6px;background:#0b1418cc;color:#fff;font:16px system-ui'; const b = document.createElement('button'); b.textContent = 'Ir'; const e = document.createElement('p'); e.id = 'mre'; e.setAttribute('role', 'status'); e.style.width = '100%'; const l = document.createElement('div'); l.className = 'f'
  let oc = false; const va = async (la, lo, n) => { if (oc || !cargado) return; oc = true; try { await entrarReal(la, lo, n, x => e.textContent = x); e.textContent = '' } catch (x) { e.textContent = 'No se pudo abrir ese lugar: ' + x.message } oc = false }
  for (const [n, la, lo] of LUGR) { const q = document.createElement('button'); q.type = 'button'; q.className = 's'; q.textContent = n; q.onclick = () => va(la, lo, n); l.append(q) }
  f.onsubmit = async v => { v.preventDefault(); const q = i.value.trim(); if (!q || oc) return; i.blur(); e.textContent = 'Buscando…'; try { const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=es&q=' + encodeURIComponent(q)), j = await r.json(); if (!j.length) { e.textContent = 'No encontré ese lugar. Prueba con calle, comuna y país.'; return } await va(+j[0].lat, +j[0].lon, j[0].display_name.split(',').slice(0, 2).join(',')) } catch { e.textContent = 'El buscador no respondió. Prueba con uno de los lugares.' } }
  f.append(t, i, b, l, e); $('lug').after(f) }
if (CFG.otro) { const a = document.createElement('a'); a.className = 'b'; a.href = CFG.otro[1]; a.textContent = 'Saltar al juego de ' + CFG.otro[0]; $('ropb').after(a) }
$('gf').onsubmit = e => { e.preventDefault(); if ($('gq').value.trim() && !esp.bajar) guiar($('gq').value); $('gq').value = ''; $('gq').blur() }; $('vt').onclick = volver
{ const nuevo = (t, x, f) => { const b = document.createElement(t); b.textContent = x; if (f) { b.type = 'button'; b.onclick = f } return b }, est = document.createElement('style'); est.textContent = '#ast{display:grid!important;gap:4px}#ast details{border-top:1px solid #ffffff2e;padding-top:4px;pointer-events:auto}#ast summary{min-height:40px;display:flex;align-items:center;cursor:pointer;font-weight:700}#ast summary:before{content:"+";width:18px}#ast details[open] summary:before{content:"–"}#ast .f{gap:6px;padding-bottom:8px}[data-mar32-root]>button{display:none!important}@media(orientation:portrait){#nav{max-height:46vh!important;top:auto!important;bottom:0;padding:12px 14px!important;background:linear-gradient(0deg,#020605e8,#020605a0 80%,#02060500);align-content:start}#ast{overflow:visible!important}}'; document.head.append(est)
  bAte = nuevo('button', '', () => bajarMundo(esp.est.foco)); bAte.className = 'v'; bExp = nuevo('button', '', revienta); $('dis').after(bAte); pista = nuevo('p', 'Las estrellas y galaxias se abren con el motor estelar. Lo tienen los vecinos de Marte.'); pista.style.cssText = 'font-size:13px;opacity:.85'; $('ast').before(pista)
  for (const [g, t] of GRU) { const d = document.createElement('details'), f = document.createElement('div'); d.dataset.g = g; f.className = 'f'; d.append(nuevo('summary', t), f); for (const n in esp.cuerpos) if (esp.cuerpos[n].grupo === g) { const b = bEsp[n] = nuevo('button', n, () => viajarA(n)); b.className = 's'; b.dataset.n = n; f.append(b) } $('ast').append(d) }
  const w = document.createElement('div'); w.className = 'f'; const no = nuevo('button', 'Nombres', () => { esp.gx.act.nombres = !esp.gx.act.nombres; no.setAttribute('aria-pressed', esp.gx.act.nombres) }), co = nuevo('button', 'Constelaciones', () => { esp.gx.act.lineas = !esp.gx.act.lineas; co.setAttribute('aria-pressed', esp.gx.act.lineas) }); no.setAttribute('aria-pressed', true); co.setAttribute('aria-pressed', false); no.className = co.className = 's'; w.append(no, co, bExp); $('ast').after(w) }
window.entrarReal = entrarReal; window.realM = () => real; window.M32 = { eventoBienestar32:e=>salud32.evento(e), get bienestar32(){return salud32.estado()},get aspecto32(){return cosmetica32.estado()},mira, get cielo() { return cielo }, get vida() { return vida }, get crimen() { return crimen }, get radio() { return radio }, get sis() { return sis }, aterrizar, globo, tocarGlobo, AJ }; window.J = J; window.C = C; window.esp = esp; window.MU = { get mundos() { return mundos }, get coh() { return coh }, get nave() { return nave }, get mar() { return mar }, get SUP() { return SUP }, get motor() { return motor }, get sube() { return sube }, entrarMundo, bajarMundo, irMundo, viajarA, volver, abordar, llamarCohete, ponerMotor, truco, TRU, get negro() { return negro } }; window.introducir = introducir; window.pr = { get cosas() { return cosas }, despegar, guiar, volver, OV, FR, set reloj(v) { reloj = v }, set viaje(v) { viaje = v } }; window.estado = () => ({ modo, enEsp, nube, cargado }); window.avanza = dt => { if(mar32.activa){mar32.paso(dt);return} if (enEsp) { pasoEsp(dt); nube = esp.bajar && !esp.bajar.dir1 ? esp.bajar.nube : Math.max(0, nube - dt * .8); negro = esp.bajar?.dir1 ? esp.bajar.nube : Math.max(0, negro - dt * 1.4); viaje = Math.max(0, viaje - dt * .03) } else if (cargado&&!cargaMapa32) { paso(dt * TR.lento); if (!sube) { nube = Math.max(0, nube - dt * .75); negro = Math.max(0, negro - dt * 1.4) } } }; window.dibuja = () => mar32.activa ? mar32.dibujar() : dibuja(); window.cuadro = (x = {}) => { if (x.esp) { enEsp = true; modo = 'espacio'; if (esp.est.foco === x.esp) esp.est.foco = x.esp === 'Sol' ? 'Luna' : 'Sol'; esp.ir(x.esp); esp.est.viaje = null; esp.est.quieto = 0; Object.assign(esp.est, x.est || {}); esp.paso(.016); mostrar(); nube = x.nube || 0; $('ini').hidden = !!x.limpio; dibuja(); return R.info.render.triangles } enEsp = false; nube = 0; $('nav').hidden = true; if (x.ropa) { Object.assign(ropa, x.ropa); vestir() } if (x.ropero) abrirRopero(); if (x.ir) { ir(x.ir); if (!x.cine) libre() } Object.assign(mira, x.mira || {}); if (x.pos) J.pos.set(...x.pos); if (x.dir != null) J.dir = x.dir; if (x.cpos) C.pos.set(...x.cpos); if (x.cdir != null) C.dir = x.cdir; if (x.k) Object.assign(K, x.k); $('ini').hidden = true; for (let i = 0; i < (x.n || 90); i++) paso(1 / 60); if (x.cam) { cam.position.set(...x.cam); cam.fov = x.fov || 40; cam.up.set(0, 1, 0); cam.lookAt(...x.ver); cam.updateProjectionMatrix(); cam.updateMatrixWorld() } $('ay').textContent = ''; $('tac').hidden = true; dibuja(); for (const k in K) K[k] = 0; return R.info.render.triangles }
;(async () => { const est = t => { $('est').textContent = t; return new Promise(f => setTimeout(f, 30)) }, foto = location.hash === '#foto'
  try { if(!foto){$('lug').hidden=true;$('ropb').hidden=true} talla(); mostrar(); for (const k in LUG) { const b = document.createElement('button'); b.textContent = LUG[k].n; b.disabled = true; b.onclick = () => ir(k); $('lug').append(b) } esp.paso(.016); enEsp = true; dibuja(); enEsp = false; if (!foto) requestAnimationFrame(bucle)
    // el barrio carga por detras mientras se mira o se vuela por el espacio
    await est('Preparando la noche…'); await mundo(); await cargar(); cosas = crearCosas({ T, S, CFG, NUM, tex, uZ, U, uT: uL_.t, suelos, J, cubo, camara: cam }); C.obj.position.copy(C.pos); mundos = crearMundos({ S, esp, J, cam }); mundosG = mundos.G; coh = crearCohete({ S, cubo, NUM, sonido: () => AJ.sonido, choque: v => trauma = Math.max(trauma, Math.min(.85, v)) }); cohX = coh.extra; nave = crearNave(coh, OV); mar = crearMarcianos({ G: mundosG, cubo, OV, color: { 27: '#ffd23e', 509: '#ff5b86' }[NUM] }); mar.alDar = () => ponerMotor(true); coh.motor = motor; await R.compileAsync(S, cam); J.obj.visible = C.obj.visible = false; const cc = new T.CubeCamera(.1, 200, cubo); cc.position.set(...(CFG.ref || [1, 2, -7])); S.add(cc); cc.update(R, S); S.remove(cc); J.obj.visible = C.obj.visible = true; cargado = true; $('ropb').disabled = false; for (const b of $('lug').children) b.disabled = false; document.body.classList.add('listo')
    { const l = inicioDirecto32(foto); J.pos.set(l.j[0], 0, l.j[1]); J.dir = l.j[2]; cp.set(J.pos.x + 3, 1.6, J.pos.z + 4); cm.set(J.pos.x, 1.2, J.pos.z);
      if(!foto){partir(l);$('lug').hidden=false;$('ropb').hidden=false}
    }
    if(foto){await est('Elige dónde partir. Todo está en el mismo lugar.');if(sis){$('ini').hidden=true;modo='juego'}}
    window.listo=1; setTimeout(() => esp.gx.cargar(), 5000)
  } catch (e) { cargado=false;modo='menu';cine=null;document.body.classList.remove('listo','cine');$('ini').hidden=false;$('lug').hidden=true;$('ropb').hidden=true;$('est').textContent = 'No se pudo abrir el juego: ' + e.message; window.listo = -1; console.error(e) } })()
