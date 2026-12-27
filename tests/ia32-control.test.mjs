// Ejecutar sin red: node tests/ia32-control.test.mjs
// Se comprueba la máquina de estados del archivo web real sin descargar modelos.
import assert from 'node:assert/strict'
import fs from 'node:fs'
const codigo=fs.readFileSync(new URL('../ia32.js',import.meta.url),'utf8')
const a=codigo.indexOf('function crearControlIA32('),b=codigo.indexOf('const control32=',a)
assert.ok(a>=0&&b>a)
const crear=Function(codigo.slice(a,b)+';return crearControlIA32')()
function entorno({consentimiento=true,fallarPublicacion=false,fallarCreacion=false}={}){
 const workers=[],respuestas=[],borradores=[],observados=[],relojes=new Map()
 let id=0,confirmaciones=0
 const c=crear({
  artista:'27gunssosa',permitir:()=>{confirmaciones++;return consentimiento},
  crearWorker:()=>{
   if(fallarCreacion)throw new Error('worker no disponible')
   const w={mensajes:[],terminado:false,terminate(){this.terminado=true},
    postMessage(m){if(fallarPublicacion)throw Error('post');this.mensajes.push(m)},
    emitir(data){this.onmessage?.({data})}}
   workers.push(w);return w
  },
  actualizar:e=>observados.push(e),responder:r=>respuestas.push(r),recuperar:t=>borradores.push(t),
  programar:f=>{const k=++id;relojes.set(k,f);return k},cancelar:k=>relojes.delete(k)
 })
 return {c,workers,respuestas,borradores,observados,relojes,get confirmaciones(){return confirmaciones}}
}
{
 const e=entorno(),{c,workers,respuestas,relojes}=e
 assert.equal(workers.length,0);assert.equal(e.confirmaciones,0)
 assert.equal(c.preparar(),true);assert.equal(e.confirmaciones,1)
 const w1=workers[0];assert.equal(w1.mensajes[0].t,'')
 assert.ok(c.estado().precarga);assert.equal(c.enviar('Pregunta en espera'),true)
 assert.equal(c.enviar('No sobrescribir'),false)
 const viejo=w1.onmessage;const relojViejo=[...relojes.values()][0]
 w1.emitir({status:'Descargando 20%'})
 relojViejo();assert.equal(c.estado().estado,'preparando')
 assert.ok(c.pausar(true));assert.equal(w1.terminado,true);assert.equal(relojes.size,0)
 assert.equal(c.estado().estado,'pausado');assert.equal(c.enviar('No enviar pausado'),false)
 viejo({data:{answer:'Respuesta tardía'}});relojViejo()
 assert.equal(respuestas.length,0);assert.equal(c.estado().estado,'pausado')
 assert.ok(c.reanudar());assert.equal(workers.length,2);assert.equal(e.confirmaciones,1)
 const w2=workers[1];assert.equal(w2.mensajes[0].t,'')
 w2.emitir({answer:''});assert.equal(w2.mensajes[1].t,'Pregunta en espera')
 w2.emitir({answer:'Respuesta correcta'});assert.deepEqual(respuestas,['Respuesta correcta'])
 assert.equal(c.estado().estado,'listo')
 assert.ok(c.enviar('Siguiente'));assert.equal(w2.mensajes[2].history.length,2)
 const viejo2=w2.onmessage;assert.ok(c.pausar());assert.ok(w2.terminado)
 assert.ok(c.reanudar());const w3=workers[2];assert.equal(w3.mensajes[0].t,'Siguiente')
 assert.equal(w3.mensajes[0].history.length,2)
 assert.ok(c.detener());assert.equal(w3.terminado,true);assert.equal(c.estado().estado,'detenido')
 viejo2({data:{answer:'Duplicada'}});assert.equal(respuestas.length,1)
 assert.equal(c.reanudar(),false);assert.equal(c.estado().puedeEnviar,true)
 assert.ok(c.enviar('Nueva'));const w4=workers[3];w4.emitir({answer:'Otra'})
 assert.deepEqual(respuestas,['Respuesta correcta','Otra'])
 assert.ok(c.pausar());assert.ok(c.detener());assert.equal(c.reanudar(),false)
}
{
 const e=entorno({consentimiento:false});assert.equal(e.c.enviar('No descargar'),false);assert.equal(e.workers.length,0)
}
{
 const e=entorno({fallarCreacion:true});assert.equal(e.c.enviar('Conservar'),false);assert.deepEqual(e.borradores,['Conservar']);assert.equal(e.c.estado().estado,'error')
}
{
 const e=entorno({fallarPublicacion:true});assert.equal(e.c.enviar('Conservar'),false);assert.deepEqual(e.borradores,['Conservar']);assert.ok(e.workers[0].terminado)
}
{
 const e=entorno();e.c.enviar('Timeout');const w=e.workers[0];[...e.relojes.values()][0]();assert.ok(w.terminado);assert.deepEqual(e.borradores,['Timeout']);assert.equal(e.c.estado().estado,'error')
 e.c.enviar('Reintento');e.workers[1].emitir({answer:''});assert.deepEqual(e.borradores,['Timeout','Reintento'])
}
{
 const e=entorno();e.c.preparar();e.c.enviar('Una pregunta');e.workers[0].emitir({error:true});assert.deepEqual(e.borradores,['Una pregunta'])
}
assert.ok(!codigo.includes('requestIdleCallback(preparar32'))
assert.match(codigo,/document.addEventListener\('visibilitychange',\(\)=>\{if\(document.hidden\)\{control32.pausar\(true\)/)
assert.match(codigo,/addEventListener\('pagehide',evento=>\{\s*if\(evento\.persisted\)control32\.pausar\(true\)\s*else control32\.detener\(\)/)
assert.match(codigo,/if\(typeof t!=='string'\)return false/)
console.log('OK: arranque voluntario, pausa/reanudación con cola, cierre del Worker, respuestas tardías descartadas, historial, detención, rechazo de descarga, error y timeout.')
// Ejecutar el script público entero con DOM mínimo para probar el cableado de los botones.
{
 const nodos=new Map(),evDoc={},evWindow={},workers=[]
 class E{
  constructor(){this.style={};this.value='';this.textContent='';this.hidden=false;this.offsetWidth=310;this.offsetHeight=240;this.offsetLeft=0;this.offsetTop=0}
  set innerHTML(s){for(const m of s.matchAll(/id="([^"]+)"/g))nodos.set(m[1],new E())}
  append(){} replaceChildren(){} addEventListener(){} setAttribute(){} scrollIntoView(){} focus(){}
  attachShadow(){return {getElementById:id=>nodos.get(id),set innerHTML(s){for(const m of s.matchAll(/id="([^"]+)"/g))nodos.set(m[1],new E())}}}
  getBoundingClientRect(){return {left:0,top:0}}
 }
 const document={currentScript:{dataset:{artist:'32sosayon'}},body:new E(),hidden:false,querySelectorAll:()=>[],createElement:()=>new E(),addEventListener:(k,f)=>evDoc[k]=f}
 class W{constructor(){workers.push(this)}postMessage(m){this.msg=m}terminate(){this.terminated=true}}
 const args={document,window:{},navigator:{},location:{search:''},ResizeObserver:class{observe(){}},addEventListener:(k,f)=>evWindow[k]=f,Worker:W,confirm:()=>true,innerWidth:390,innerHeight:800}
 Function(...Object.keys(args),codigo)(...Object.values(args))
 const n=id=>nodos.get(id)
 assert.equal(workers.length,0);assert.ok(n('resumeIA32').disabled)
 n('q').value='Una pregunta local';n('form').onsubmit({preventDefault(){}})
 assert.equal(workers[0].msg.t,'Una pregunta local');assert.equal(n('q').value,'')
 n('pauseIA32').onclick();assert.ok(workers[0].terminated);assert.ok(!n('resumeIA32').disabled)
 n('resumeIA32').onclick();assert.equal(workers[1].msg.t,'Una pregunta local')
 workers[1].onmessage({data:{answer:'Contestación'}});assert.equal(n('msg').textContent,'Contestación')
 document.hidden=true;evDoc.visibilitychange();assert.ok(workers[1].terminated)
 assert.ok(!n('stopIA32').disabled);n('stopIA32').onclick();assert.ok(n('resumeIA32').disabled)
 assert.equal(workers.length,2)
 evWindow.pagehide({persisted:false})
 console.log('OK: inicialización del widget, formulario, botones y ocultación de pestaña ejecutados con DOM simulado.')
}
