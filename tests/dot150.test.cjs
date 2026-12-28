const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const src=fs.readFileSync(require('node:path').join(__dirname,'../conversar32.js'),'utf8')
const locales=src.slice(src.indexOf('// Funciones locales adaptadas'),src.indexOf('function montarHerramientas32'))
const ruta=src.slice(src.indexOf('function esComandoDot32('),src.indexOf('function actualizarEnvio32('))
const {consulta,local}=vm.runInNewContext(locales+'\n'+ruta+'\n;({consulta:consultaDot32,local:esComandoDot32})',{ventana32:true})
const lista={children:[{dataset:{id:'8'},querySelector:()=>({textContent:'Preparar música del concierto',checked:true})}]}
for(const [q,v] of [['/calcular 12 dividido por 3','Resultado · 4'],['/calcular 1,5 por 2','Resultado · 3'],['/calcular 2+3*4','Resultado · 14'],['/buscar musica','8. Preparar música del concierto · Completada'],['/buscar servidor','Sin coincidencias. Prueba otra palabra.'],['/hecha 8',null]]){
 test(q,()=>assert.equal(consulta(q,lista),v))
}
test('rechaza operaciones inválidas',()=>assert.match(consulta('/calcular 1/0',lista),/Prueba/))

const fila=(id,checked)=>({dataset:{id},querySelector:()=>({textContent:'Mejorar cámara',checked})})
test('en empate prioriza pendientes sin mover filas',()=>{
 const children=Object.freeze([fila('4',true),fila('9',false),fila('10',false)])
 assert.equal(consulta('/buscar camara',{children}),'9. Mejorar cámara · Pendiente')
})
test('autoprueba aislada sin leer tareas personales',()=>{
 const esperado='Dot32 local · 5 de 5 pruebas correctas.'
 assert.equal(consulta('/diagnostico',null),esperado)
 assert.equal(consulta('/diagnostico',null),esperado)
})

for(const q of ['2 3+4','2\u00a03+4','(1 2) por 2','1, 5 por 2','2 + 3 .4','2. 4+5']){
 test('no une cifras separadas en '+q,()=>assert.match(consulta('/calcular '+q,lista),/^Prueba /))
}
for(const [q,v] of [['.5+1','1,5'],[',5 por 2','1'],['2 por .5','1'],['1.000 + 25','1025'],['(2 + 3) por 4','20']]){
 test('mantiene el valor de '+q,()=>assert.equal(consulta('/calcular '+q,lista),'Resultado · '+v))
}

for(const cmd of ['/diagnostico','/diagnóstico','/DIAGNÓSTICO','/diagno\u0301stico']){
 test(cmd+' se resuelve sin modelo ni datos personales',()=>{
  assert.equal(local(cmd),true)
  assert.equal(consulta(cmd,null),'Dot32 local · 5 de 5 pruebas correctas.')
 })
}
test('el diagnóstico distingue argumentos y prefijos sin salir al modelo con argumentos',()=>{
 assert.equal(local('/diagnósticos'),false)
 assert.equal(local('/diagnóstico prueba'),true)
 assert.equal(consulta('/diagnóstico prueba',null),'Prueba /diagnostico sin argumentos.')
})

const geo=vm.runInNewContext(src.slice(src.indexOf('function geometria('),src.indexOf('\n }',src.indexOf('function geometria('))+3)+';geometria')
for(const valor of [null,9])for(let i=0;i<4;i++){
 test('Ada mantiene la cara válida con esquina '+i+' = '+valor,()=>{
  const v=[0,0,0,0];v[i]=valor
  const m=geo({alturas:[v.slice(0,2),v.slice(2)],salto:1})
  assert.equal(m.caras.length,1)
  const [a,b,c]=m.caras[0].map(k=>m.puntos[k])
  assert.ok([a,b,c].every(p=>p[1]===0))
  assert.ok((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0)
 })
}
test('Ada no rellena un corte sin superficie',()=>assert.throws(()=>geo({alturas:[[0,null],[null,0]]}),/Sin triángulos/))

test('100 operaciones locales, también en pausa',()=>{
 const c=t=>consulta(t,lista)
 assert.equal(local('/32 fps 20'),true)
 assert.match(c('/32 fps 20'),/50 fps/)
 for(const nombre of ['qwen32','deepseek32','claude32','ada32','skydev32','dot32','gemini32','mistral32','chatgpt32','duet32']){
  assert.ok(local('/'+nombre))
  assert.match(c('/'+nombre),/Local/)
 }
 assert.equal(c('/qwen32 pesos 7 4'),c('/32 pesos 7 4'))
 assert.match(c('/32 pesos 7 4'),/3,5 GB/)
 assert.match(c('/32 pulso 120'),/500 ms/)
 assert.match(c('/32 escala 1920 1080 0,5'),/518400 px/)
 for(const q of ['fps 0','fps -2','fps Infinity','fps 1+2','fps 1 2','fps 2e3','fps constructor','fps 1;alert()','fps 1.2.3'])assert.match(c('/32 '+q),/Uso/)
 assert.match(c('/32 constructor'),/Temas/)
 assert.equal(local('/qwen32x'),false)
})
test('100 fórmulas distintas con referencias numéricas',()=>{
 const tablas=[
  [0.5,64/1048576,1,1,1,4,1,100,100,7.389056099],
  [1,4,1,2,1,1,1,1,1,8],
  [8/1048576,2,4/1048576,12/1048576,16e-9,8,2,0.5,1,1],
  [500,500,4,0.5,100,498,1,1,0,4/60],
  [12.56637061,12.56637061,33.51032164,8,25.13274123,2.828427125,3.464101615,2,45,2],
  [16,1,3.998782272,57.28996163,2,1,229.1831181,25,0,1],
  [30000,120,60,16/8388608,1000,9.177023997,0,6.020599913,1,2000],
  [1.414213562,1,1,4,4,4,1,2,0.1591549431,16],
  [8,8,0.03,4,0.008,1,100,1000,6,4/60],
  [1,4,1,1,0.004,0.06,4,2.777777778,250000,0.000004]
 ]
 const grupos=vm.runInNewContext(locales+'\nObject.values(calculosLocal32)')
 const ids=new Set()
 grupos.forEach((grupo,i)=>grupo.forEach(([id,firma],j)=>{
  ids.add(id)
  const q='/32 '+id+' '+(id==='fragmentos'?'3 2 1':firma.split(' ').map(()=>2).join(' '))
  const v=Number(consulta(q,lista).split(' · ')[2]?.split(' ')[0].replace(',','.'))
  const esperado=tablas[i][j]
  assert.ok(Math.abs(v-esperado)<=Math.max(1e-14,Math.abs(esperado)*1e-8),q+' dio '+v)
 }))
 assert.equal(ids.size,100)
})

test('seguimiento local por parámetro, aislado por conversación',()=>{
 const a={},b={}
 assert.match(consulta('/qwen32 pesos 7 4',a),/3,5 GB/)
 assert.match(consulta('/32 y bits 8',a),/7 GB/)
 assert.match(consulta('/32 y bits 8',b),/Primero/)
 assert.match(consulta('/32 y bits -1',a),/Uso/)
 assert.match(consulta('/32 y milesDeMillones 3',a),/3 GB/)
 assert.match(consulta('/32 olvidar',a),/olvidado/)
 assert.match(consulta('/32 y bits 4',a),/Primero/)
})
test('al borrar el chat se vacía Tu Dot y se conserva el borrador y las tareas',()=>{
 const campos=Object.fromEntries(['msg','hilo32','intercambio32','pendientes32','tarea32'].map(k=>[k,{textContent:'dato',value:'borrador'}]))
 const borrar=src.slice(src.indexOf('function borrarConversacion32()'),src.indexOf("$('stopIA32').onclick"))
 const api=vm.runInNewContext(locales+'\n'+borrar+'\n;({consultaDot32,borrarConversacion32})',{$:k=>campos[k],control32:{detener(){}},window:{}})
 api.consultaDot32('/32 fps 20',campos.pendientes32)
 api.borrarConversacion32()
 assert.equal(campos.intercambio32.textContent,'')
 assert.equal(campos.tarea32.value,'borrador')
 assert.equal(campos.pendientes32.textContent,'dato')
 assert.match(api.consultaDot32('/32 y msPorCuadro 10',campos.pendientes32),/Primero/)
})
test('panel local compatible sin Object.hasOwn',()=>{
 const fn=vm.runInNewContext('Object.hasOwn=undefined;\n'+locales+'\nconsultaDot32')
 assert.match(fn('/32 fps 20',{}),/50 fps/)
})

test('Fusión32 se queda en local y detecta intervalos lentos',()=>{
 for(const p of ['chatgpt32','claude32','deepseek32','ada32','skydive32','rattle32','qwen32','dot32','mistral32','gemini32','duet32','skydev32','32']){
  const q='/'+p+' fusion 20 45'
  assert.equal(local(q),true)
  assert.match(consulta(q,lista),/50 fps.*45 ms.*30 fps/)
 }
 assert.equal(local('/fusion32 20 45'),true)
 assert.match(consulta('/fusion32 16,67 17',lista),/60 fps/)
 for(const q of ['0 30','NaN 50','-3 1','2e2 33','12 33 0'])assert.match(consulta('/fusion32 '+q,lista),/Uso/)
})
