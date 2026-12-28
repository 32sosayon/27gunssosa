import {test} from 'node:test'
import assert from 'node:assert/strict'
import {prepararRadio32,montarRadio32} from '../juego/rattle32.mjs'
test('contratos locales por artista, sin permiso implícito',()=>{
 for(const a of ['32sosayon','27gunssosa','lafnn509']){
  const r=prepararRadio32(a,'pausar')
  assert.ok(r.equivalente&&r.metrica.despues<r.metrica.antes)
  assert.equal(r.autorizacion,false)
  assert.deepEqual(r.efectos,[])
 }
 assert.throws(()=>prepararRadio32('otro','pausar'))
 assert.throws(()=>prepararRadio32('32sosayon','pausar; destino colab'))
})
test('sin gesto o fuera de la pantalla no modifica la radio',()=>{
 const campos={button:{},output:{},small:{}},panel={querySelector:k=>campos[k],isConnected:true}
 const radio={on:true,prender(v){this.on=v}}
 montarRadio32(panel,'lafnn509',radio)
 campos.button.onclick({isTrusted:false});assert.ok(radio.on)
 panel.isConnected=false;campos.button.onclick({isTrusted:true});assert.ok(radio.on)
 panel.isConnected=true;campos.button.onclick({isTrusted:true});assert.equal(radio.on,false)
 assert.ok(campos.button.disabled)
})

import {intervalos32} from '../juego/rattle32.mjs'
test('P95 por rango, sin mutar la muestra',()=>{
 const ms=[45,45,45,45,...Array(56).fill(15)]
 assert.equal(intervalos32(ms),'17.00 45.00')
 assert.equal(ms[0],45)
 assert.throws(()=>intervalos32([1]))
 assert.throws(()=>intervalos32([...ms.slice(1),NaN]))
})
test('medición finita, cancelable, sin tocar la radio',()=>{
 let frame,ocultar
 const doc={defaultView:{requestAnimationFrame:f=>{frame=f;return 1},cancelAnimationFrame:()=>{frame=null}},createElement:()=>({style:{},setAttribute(){}}),addEventListener:(k,f)=>{ocultar=f},removeEventListener:()=>{ocultar=null}}
 const panel={ownerDocument:doc,isConnected:true,querySelector:()=>({}),append(b,o){this.b=b;this.o=o}}
 montarRadio32(panel,'32sosayon',null)
 panel.b.onclick()
 for(let i=0;i<=60;i++)frame(i*20)
 assert.match(panel.o.textContent,/fusion32 20.00 20.00/)
 assert.equal(frame,null)
 panel.b.onclick();ocultar()
 assert.equal(frame,null);assert.equal(panel.b.disabled,false)
 panel.b.onclick();panel.isConnected=false;frame(42)
 assert.equal(frame,null);assert.equal(ocultar,null)
})
