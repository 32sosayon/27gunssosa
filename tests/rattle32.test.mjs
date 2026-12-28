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
