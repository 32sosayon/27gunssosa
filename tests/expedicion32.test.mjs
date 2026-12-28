import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {misiones32,punto32,medir32,clima32,limite32} from '../juego/expedicion32.mjs'
import {marco32,coord32} from '../juego/descenso32.mjs'
test('cada superficie tiene equipo y los gigantes quedan en órbita',()=>{
 const src=fs.readFileSync(new URL('../juego/mundos32.mjs',import.meta.url),'utf8')
 const nombres=[...src.matchAll(/^  '?([^':]+)'?: \{ g: /gm)].map(x=>x[1])
 assert.equal(nombres.length,14)
 for(const n of nombres)assert.ok(misiones32[n]?.equipo&&misiones32[n].superficie,n)
 for(const n of ['Júpiter','Saturno','Urano','Neptuno'])assert.equal(misiones32[n].superficie,false)
})
test('coordenadas, límites y conversión a la cuadrícula cartográfica',()=>{
 const p=punto32('-33,6096','-70.5755')
 const [lat,lon]=coord32(marco32(p.lat,p.lon),0,0)
 assert.ok(Math.abs(lat+33.6096)<1e-7&&Math.abs(lon+70.5755)<1e-7)
 for(const q of [['',0],[85,0],[0,181],['NaN',0],['1e1',0]])assert.equal(punto32(...q),null)
})
test('un transecto de 12 metros registra una única lectura',()=>{
 const m={x:1,z:1,y:1}
 assert.equal(medir32(m,{x:4,z:4,y:2},1.62),null)
 const r=medir32(m,{x:13,z:1,y:3},1.62)
 assert.equal(r.desnivel,2)
 assert.ok(Math.abs(r.trabajo-32.4)<1e-10)
 assert.equal(medir32(m,{x:15,z:1,y:2},1.62),null)
})
test('equilibrio radiativo sin atmósfera y límite binomial',()=>{
 assert.equal(Math.round(clima32(1,.3)),255)
 assert.ok(clima32(.646,.1)>clima32(.646,.6))
 assert.ok(Math.abs((1-limite32(1327,.95))**1327-.05)<1e-10)
})
test('512 relieves reproducibles con llegada plana e identidades distintas',()=>{
 const s=fs.readFileSync(new URL('../juego/mundos32.mjs',import.meta.url),'utf8')
 const bloque=s.slice(s.indexOf('export const MUNDOS'),s.indexOf('const RUI')).replaceAll('export ','')
 const seed=s.match(/H = relieve\(M, (7 [^;]+)\); const o/)[1]
 const generar=Function('ss',bloque+';return (n,variante)=>relieve(MUNDOS[n],'+seed+')')((x,a,b)=>{
   const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)
 })
 const firmas=new Set()
 for(const n of ['Próxima b','TRAPPIST-1 e'])for(let i=0;i<256;i++){
   const f=generar(n,i)
   assert.equal(Math.abs(f(0,0)),0)
   const muestra=Array.from({length:256},(_,j)=>f(80+(j%16-8)*195,210+(Math.floor(j/16)-8)*191))
   assert.ok(muestra.every(Number.isFinite))
   assert.equal(generar(n,i)(80,210),muestra[136])
   firmas.add(muestra.join(','))
 }
 assert.equal(firmas.size,512)
})
