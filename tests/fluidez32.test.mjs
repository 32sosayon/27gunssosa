// Comprobar la conexión real del bucle sin abrir un mundo ni iniciar WebGL.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'

const js=readFileSync(new URL('../juego/juego.js',import.meta.url),'utf8')
const fragmento=js.slice(js.indexOf('let ant=null,'),js.indexOf('function simular32(dt)'))
const lib=js.includes("from './fluidez32.mjs'")?await import('../juego/fluidez32.mjs'):{}
const repetir=(n,ms)=>Array(n).fill(ms)
function motor(){
 const cambios=[],eventos={}
 const ctx={modo:'juego',cargado:true,AJ:{calidad:1},q:1,cargaMapa32:false,sis:{abierto:false},document:{},...lib,
  cl:(x,a,b)=>Math.min(b,Math.max(a,x)),lerp:(a,b,t)=>a+(b-a)*t,
  talla:()=>cambios.push(ctx.q),addEventListener:(k,f)=>{eventos[k]=f}}
 ctx.document.addEventListener=ctx.addEventListener
 vm.runInNewContext(fragmento,ctx)
 return {ctx,cambios,eventos,pasar:serie=>serie.forEach(t=>ctx.adaptar32(t))}
}
test('seis cuadros de 180 ms reducen una vez la escala automática',()=>{
 const {pasar,cambios}=motor()
 pasar(repetir(6,180))
 assert.deepEqual(cambios,[.9])
})
test('la presión sostenida a ambos lados de 150 ms también cuenta',()=>{
 const {pasar,cambios}=motor()
 pasar([149,151,149,151,149,151])
 assert.deepEqual(cambios,[.9])
})
test('un salto aislado y las pausas prolongadas no bajan la resolución',()=>{
 const {pasar,cambios}=motor()
 pasar([180,...repetir(90,33),...repetir(20,1000),...repetir(10,16)])
 assert.deepEqual(cambios,[])
})
test('modo fijo y carga del mapa quedan intactos',()=>{
 const {ctx,pasar,cambios}=motor()
 ctx.AJ.calidad=2;pasar(repetir(100,180))
 ctx.AJ.calidad=1;ctx.cargaMapa32=true;pasar(repetir(100,50))
 assert.deepEqual(cambios,[])
})
test('respeta los límites, la espera y la recuperación de la calidad',()=>{
 const {pasar,ctx,cambios}=motor()
 pasar(repetir(17,50));assert.deepEqual(cambios,[.9])
 pasar(repetir(12,50));assert.deepEqual(cambios,[.9])
 pasar(repetir(188,16));assert.equal(ctx.q,.95)
 pasar(repetir(300,50));assert.equal(ctx.q,.4)
 pasar(repetir(3000,16));assert.equal(ctx.q,1)
})
test('cambiar de pestaña elimina la presión previa',()=>{
 const {eventos,pasar,cambios}=motor()
 for(const cambio of ['visibilitychange','pageshow']){
  pasar(repetir(16,50));eventos[cambio]();pasar(repetir(8,50))
  assert.deepEqual(cambios,[])
 }
})
test('el teléfono no aporta fotogramas al ajuste del juego',()=>{
 const {ctx,pasar,cambios}=motor()
 ctx.sis.abierto=true;pasar(repetir(20,50))
 assert.deepEqual(cambios,[])
})
test('la escala se aplica al buffer y mantiene la relación de aspecto',()=>{
 const {ctx,pasar}=motor()
 const tamanos=[]
 const buffer={setSize(){}}
 Object.assign(ctx,{innerWidth:1280,innerHeight:720,devicePixelRatio:1,CFG:{real:true},
  R:{setDrawingBufferSize(){}},rt:{setSize:(w,h)=>tamanos.push([w,h])},br:[buffer],
  rAO:buffer,espejo:buffer,cam:{updateProjectionMatrix(){}},mF:{uniforms:{as:{}}}})
 const talla=js.slice(js.indexOf('let ultimoAncho32='),js.indexOf("addEventListener('resize',()=>{if(!pendienteTam32)"))
 vm.runInNewContext('let W=2,H=2;'+talla+';talla()',ctx)
 pasar(repetir(6,180))
 assert.deepEqual(tamanos,[[1280,720],[1152,648]])
 assert.equal(ctx.cam.aspect,1280/720)
})
test('muestra acotada, ordenada y separada de la prueba local',()=>{
 const a=lib.crearFluidez32()
 for(let t=1;t<=40;t++)a.paso(t,1,false,false)
 a.paso(200,1,false,false,true)
 assert.deepEqual(a.captura(1,false).ms,Array.from({length:32},(_,i)=>i+9))
 const pruebas=lib.probarFluidez32()
 assert.deepEqual(pruebas.map(p=>p.escala),[.9,1,.85,1])
 assert.ok(pruebas.every(p=>p.correcto))
 a.captura(1,false).ms.fill(0)
 assert.equal(a.captura(1,false).ms[31],40)
 a.reiniciar()
 assert.equal(a.captura(1,false).ms.length,0)
})

test('DLS32 muestra más píxeles sin agrandar la escena ni pasar del tamaño nativo',()=>{
 const ctx={fluidez32:lib.crearFluidez32(),innerWidth:1280,innerHeight:720,devicePixelRatio:1,CFG:{real:true},AJ:{calidad:0},q:.8,
   R:{setDrawingBufferSize(w,h,d){ctx.salida=Math.floor(w*d)}},rt:{setSize(w,h){ctx.interna=w}},
   br:[],rAO:{setSize(){}},espejo:{setSize(){}},cam:{updateProjectionMatrix(){}},mF:{uniforms:{as:{}}}}
 const bloque=js.slice(js.indexOf('let ultimoAncho32='),js.indexOf("addEventListener('resize',()=>{if(!pendienteTam32)"))
 vm.runInNewContext('let W=2,H=2;'+bloque+';talla()',ctx)
 assert.equal(ctx.interna,1024)
 assert.ok(ctx.salida>1024&&ctx.salida<=1280)
 ctx.q=.4;ctx.talla();assert.equal(ctx.salida,512)
 ctx.q=1;ctx.talla();assert.equal(ctx.salida,1280)
})

test('cinco minutos activos recuperan detalle con margen y sin contar el teléfono',()=>{
 const {ctx,pasar}=motor()
 ctx.q=.75
 pasar(repetir(11999,25))
 ctx.sis.abierto=true;pasar(repetir(60,25));ctx.sis.abierto=false
 ctx.cargaMapa32=true;pasar(repetir(60,25));ctx.cargaMapa32=false
 assert.equal(ctx.q,.75)
 pasar([25]);assert.equal(ctx.q,.8)
 pasar([25]);assert.equal(ctx.q,.8)
})
test('el perfil automático exige más margen que Alta y Máxima no cambia',()=>{
 for(const calidad of [0,2]){
  const {ctx,pasar}=motor()
  ctx.AJ.calidad=calidad;ctx.q=.75
  pasar(repetir(12000,25));assert.equal(ctx.q,.75)
 }
})
test('Ada reduce el coste de salida con tirones y lo recupera en el ciclo estable',()=>{
 const f=lib.crearFluidez32()
 let q=1
 for(let i=0;i<2500;i++)for(const ms of [20,20,20,20,40])q=f.paso(ms,q,false,false,false,0)
 assert.equal(f.captura(q,false).ciclos,1)
 assert.equal(f.extraDLS(),0)
 for(let i=0;i<15000;i++)q=f.paso(20,q,false,false,false,0)
 assert.equal(f.captura(q,false).ciclos,2)
 assert.equal(f.extraDLS(),.125)
})
test('el menú y la intro no consumen los cinco minutos de partida',()=>{
 const {ctx,pasar}=motor()
 ctx.q=.75
 for(const modo of ['menu','intro']){ctx.modo=modo;pasar(repetir(12000,25))}
 assert.equal(ctx.q,.75)
})
