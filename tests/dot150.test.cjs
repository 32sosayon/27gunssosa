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
 const esperado='Dot32 local · 4 de 4 pruebas correctas.'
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
  assert.equal(consulta(cmd,null),'Dot32 local · 4 de 4 pruebas correctas.')
 })
}
test('el diagnóstico distingue argumentos y prefijos sin salir al modelo con argumentos',()=>{
 assert.equal(local('/diagnósticos'),false)
 assert.equal(local('/diagnóstico prueba'),true)
 assert.equal(consulta('/diagnóstico prueba',null),'Prueba /diagnostico sin argumentos.')
})
