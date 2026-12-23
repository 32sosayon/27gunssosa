// Ejecutar con Node (sin red): node juego/tests/concierto32.test.mjs
// Three.js v170 real; audio y DOM simulados para validar reloj y flujo.
import * as T from '../lib/three.module.min.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
{
const s=fs.readFileSync(new URL('../juego.js',import.meta.url),'utf8'),body=s.slice(s.indexOf('const actos32='),s.indexOf('let apoyoVista32'))
const wall={ms:Date.UTC(2026,11,23,19,54,15)},contexts=[]
class FakeAudio {
 constructor(){this.state='suspended';this.currentTime=0;this.destination={};this.sources=[];contexts.push(this)}
 createBuffer(ch,n,hz){const a=new Float32Array(n);return {duration:n/hz,getChannelData:()=>a}}
 createBufferSource(){const c=this;const x={connect(){},disconnect(){this.disconnected=true},start(t,off){this.at=t;this.offset=off;assert.ok(off>=0&&off<this.buffer.duration)},stop(){this.stopped=true}};c.sources.push(x);return x}
 createAnalyser(){return {connect(){},getByteFrequencyData(a){a.fill(42)}}}
 createGain(){return {connect(){},gain:{value:0,setTargetAtTime(v){this.value=v}}}}
 resume(){this.state='running';return Promise.resolve()}
 suspend(){this.state='suspended';return Promise.resolve()}
 close(){this.state='closed';return Promise.resolve()}
}
function setup(num,sonido=true){
 const callbacks={},doc={hidden:false,addEventListener:(k,f)=>callbacks[k]=f}
 const env={document:doc,addEventListener:(k,f)=>callbacks[k]=f,Date:{now:()=>wall.ms},performance:{now:()=>wall.ms},window:{AudioContext:FakeAudio},localStorage:{setItem(){}},T,NUM:num,
 AJ:{sonido},S:new T.Scene(),J:{pos:new T.Vector3(),alt:0},C:{pos:new T.Vector3()},mira:{y:0},radio:{on:false,prender(){}},sis:{abierto:false,cerrar(){this.abierto=false}},aviso:t=>env.notices.push(t),notices:[],alturaSuelo:()=>0,cargado:true,modo:'juego',SUP:false,enEsp:false,sube:false,bajando:false,cargaMapa32:false,mar32:{activa:false},instancia32:null,REAL:false,movRed32:{matches:false}}
 return {...Function(...Object.keys(env),body+';return {relojDirecto32,diferenciaDirecto32,conciertoTelefono32,iniciarDirecto32,avanzarDirecto32,avisoDirecto32,finDirecto32,estadoInterno(){return directo32}}')(...Object.values(env)),env,callbacks,get actual(){return contexts.at(-1)}}
}
const flush=()=>new Promise(r=>setImmediate(r))
const a=setup('27'),b=setup('27')
for(const offset of [-1,0,1,47.999,48,48.001,959.999,960,960.001]){
 wall.ms=(Math.floor(Date.UTC(2026,11,23)/960000)*960000)+offset*1000
 const r=a.relojDirecto32();assert.ok(r.fase>=0&&r.fase<48);assert.ok(r.acto>=0&&r.acto<7)
}
wall.ms=Date.UTC(2026,11,23,19,54,15)
a.avisoDirecto32();a.avisoDirecto32();assert.equal(a.env.notices.length,1)
assert.equal(a.conciertoTelefono32.entradaAutomatica(),false)
assert.ok(a.conciertoTelefono32.entrar());await flush()
const ctxA=contexts[0],sourceA=ctxA.sources[0];assert.equal(sourceA.buffer.duration,48)
assert.ok(Math.abs(sourceA.offset-a.relojDirecto32().fase)<1e-8)
const pcm=sourceA.buffer.getChannelData(0);assert.ok(pcm.every(Number.isFinite));assert.ok(pcm.some(v=>Math.abs(v)>.1))
assert.equal(a.env.S.children.length,1)
wall.ms+=12500;ctxA.currentTime+=12.5
assert.ok(b.iniciarDirecto32());await flush()
const ctxB=contexts[1];assert.equal(ctxB.sources.length,1)
a.avanzarDirecto32(.016);b.avanzarDirecto32(.016)
assert.ok(Math.abs(a.diferenciaDirecto32(ctxA.currentTime+sourceA.offset,ctxB.sources[0].offset))<1e-8)
for(let i=0;i<7;i++){
 wall.ms+=7000;ctxA.currentTime+=7;ctxB.currentTime+=7
 a.avanzarDirecto32(.016);b.avanzarDirecto32(.016)
}
assert.equal(ctxA.sources.length,1)
a.env.document.hidden=true;a.callbacks.visibilitychange();await flush()
assert.ok(sourceA.stopped)
wall.ms+=23450;ctxB.currentTime+=23.45
a.env.document.hidden=false;a.callbacks.visibilitychange();await flush()
assert.equal(ctxA.sources.length,2)
assert.ok(Math.abs(ctxA.sources[1].offset-a.relojDirecto32().fase)<1e-8)
assert.ok(a.conciertoTelefono32.entrar());assert.equal(a.env.S.children.length,1)
a.conciertoTelefono32.activarAuto(true);a.finDirecto32();assert.equal(a.env.S.children.length,0);assert.equal(ctxA.state,'closed')
assert.equal(a.conciertoTelefono32.entradaAutomatica(),false)
wall.ms+=960000;assert.ok(a.conciertoTelefono32.entradaAutomatica());await flush();a.finDirecto32();b.finDirecto32()
const c=setup('509',false);assert.ok(c.iniciarDirecto32());c.avanzarDirecto32(0.01);assert.ok(!c.estadoInterno().ctx)
c.env.AJ.sonido=true;c.conciertoTelefono32.habilitarSonido();await flush();assert.ok(contexts.at(-1).sources.length===1);c.finDirecto32()
console.log('OK: 48 s de audio generado, 2 oyentes con entrada tardía de 12.5 s, 7 movimientos, pausa 23.45 s, reingreso, aviso único, modo silencioso y autoentrada')
}
{
class E{
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.style={};this.dataset={};this.hidden=false;this.id='';this.className='';this.onclick=null;this.scrollTop=0;this._text=''}
 append(...c){this.children.push(...c)}
 replaceChildren(...c){this.children=c}
 setAttribute(k,v){this.attrs[k]=String(v);if(k==='data-directo32')this.dataset.directo32=String(v)}
 get textContent(){return this._text+this.children.map(x=>typeof x==='string'?x:x.textContent).join('')}
 set textContent(v){this._text=String(v);this.children=[]}
 buscar(f){if(f(this))return this;for(const c of this.children)if(typeof c!=='string'){const r=c.buscar(f);if(r)return r}}
 querySelector(sel){return this.buscar(e=>sel==='[data-directo32]'&&e.dataset.directo32!==undefined)}
}
const D={head:new E('head'),body:new E('body'),createElement:t=>new E(t),getElementById(id){return this.body.buscar(e=>e.id===id)}}
let tick,joins=0,auto=false,automatic=false,puede=true,active=false,act='Eclipse',A
const api={horaTxt:()=>'21:00',pausa(){},concierto:{estado:()=>({movimiento:act,activo:active,auto,puede}),entrar(){if(!puede)return false;joins++;active=true;A.cerrar();return true},salir(){active=false},activarAuto(v){auto=v},entradaAutomatica(){if(automatic){automatic=false;return this.entrar()}return false}}}
const code=fs.readFileSync(new URL('../sistema.js',import.meta.url),'utf8').split('\n').slice(1).join('\n').replaceAll('export function','function').replaceAll('import.meta.url',JSON.stringify('https://example.invalid/juego/sistema.js'))
A=Function('document','localStorage','setInterval','tarjetasRed32',code+';return crearSistema')(D,{},f=>tick=f,()=>null)(api)
A.telefono();const tel=D.getElementById('tel');assert.equal(tel.hidden,false)
let banner=()=>tel.buscar(e=>e.className==='avisoDirectoTel32')
assert.match(banner().textContent,/Eclipse/)
act='Ascensión';tick();assert.match(banner().textContent,/Ascensión/)
banner().onclick();assert.equal(joins,1);assert.equal(tel.hidden,true)
A.telefono('concierto32');let button=t=>tel.buscar(e=>e.tagName==='button'&&e.textContent===t)
assert.ok(button('Salir del concierto'));button('Salir del concierto').onclick();assert.equal(active,false)
button('Entrada automática al abrir: no').onclick();assert.ok(auto)
A.cerrar();automatic=true;A.telefono();assert.equal(joins,2);assert.equal(tel.hidden,true)
A.telefono();puede=false;banner().onclick();assert.equal(tel.hidden,false);assert.ok(button('Volver al escenario'))
console.log('OK: aviso en inicio, actualización de acto en teléfono, tocar para incorporarse, salir, activar autoentrada, fallback no disponible')
}
