import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const s=readFileSync(new URL('../juego/juego.js',import.meta.url),'utf8')
function mundo(){
 const ini=s.indexOf('// Marea viva · inicio'),fin=s.indexOf('// Marea viva · fin')
 assert.ok(ini>0&&fin>ini,'falta interacción en la calle')
 const j={pos:{x:3,z:4},alt:.01},avisos=[]
 let ahora=0
 const d={esc:{raiz:{position:{x:3,z:4}}},eco:crear()}
 function crear(){return {marcas:0,ultimo:-Infinity}}
 const api=Function('J','aviso','relojDirecto32','puedeDirecto32','AJ','iniciarDirecto32','performance',`
 const pulso32=60/140, NUM='32';let directo32=null
 ${s.slice(ini,fin)}
 return {saltar:saltoMarea32,nivel:nivelMarea32,usar:v=>directo32=v}
 `)(j,t=>avisos.push(t),()=>({total:ahora,acto:Math.floor(ahora*140/960)%7}),()=>true,{sonido:false},()=>{api.usar(d);return true},{now:()=>ahora*1000})
 return {j,d,api,avisos,salto:t=>{ahora=t;api.saltar()}}
}
test('tres saltos en el sitio, sin teletransporte',()=>{
 const {salto,api,j,d}=mundo()
 salto(1);salto(2.3);salto(3.6);salto(4.3)
 assert.ok(d.eco.marcas)
 assert.deepEqual(j.pos,{x:3,z:4})
})
test('siete actos diferentes, sin sumar dos veces el mismo',()=>{
 const {api,salto,d}=mundo()
 api.usar(d)
 salto(0);salto(1.5)
 assert.equal(d.eco.marcas,1)
 for(let i=1;i<7;i++)salto(i*48/7+.12)
 assert.equal(d.eco.marcas,127)
 assert.equal(api.nivel(127),.74)
 assert.equal(api.nivel(0),.73)
})
test('fuera de alcance no suma',()=>{
 const {api,salto,d,j}=mundo()
 api.usar(d);j.pos.z=80;salto(2)
 assert.equal(d.eco.marcas,0)
})
test('correr entre saltos no abre el concierto',()=>{
 const {d,j,salto}=mundo()
 for(let i=0;i<5;i++){j.pos.x+=4;salto(i+1)}
 assert.equal(d.eco.marcas,0)
})
test('doble entrada en un mismo instante no duplica el pulso',()=>{
 const {d,api,salto}=mundo()
 api.usar(d);salto(1);salto(1.05)
 assert.equal(d.eco.ultimo,1)
})
test('el índice usa potencia en vatios, no energía generada por el dispositivo',()=>{
 const {api}=mundo()
 const tw=bits=>10**(10*api.nivel(bits)-6)
 assert.equal(tw(0).toFixed(2),'19.95')
 assert.equal(tw(127).toFixed(2),'25.12')
 assert.equal((100*(tw(127)/tw(0)-1)).toFixed(2),'25.89')
})
