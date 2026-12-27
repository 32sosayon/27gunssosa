(()=>{
const artist=document.currentScript.dataset.artist, own=artist==='32sosayon'
const [tag,color,name]=own?['32','#65f4ff','Órbita']:artist==='27gunssosa'?['27','#ffc468','Chispa']:['509','#dd99ff','Eco']
const clips=[...document.querySelectorAll('[data-clip]')]
const host=document.createElement('div')
host.style.cssText='position:fixed;z-index:2147483600;bottom:14px;left:12px;pointer-events:auto' // a la izquierda: a la derecha ya vive la mascota del artista
document.body.append(host)
const root=host.attachShadow({mode:'open'}), $=id=>root.getElementById(id)
root.innerHTML=`<style>
:host{--c:${color};font:14px system-ui;color:white}
button,input{font:inherit;color:white;padding:10px;border:0;border-radius:13px;background:#263046;cursor:pointer}
button:hover,button:focus-visible{outline:2px solid var(--c)}button:disabled{opacity:.46;cursor:default} #controlIA32 button{min-height:44px;flex:1 1 auto}
#pet{touch-action:none;background:none;padding:0;width:68px;height:80px;cursor:grab}
svg{filter:drop-shadow(0 4px 6px #0009);animation:bob 3s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(-5px) rotate(4deg)}}
@media(prefers-reduced-motion:reduce){svg{animation:none}}
section{position:fixed;box-sizing:border-box;width:min(330px,94vw);max-height:72dvh;overflow:auto;background:#0c1020fa;padding:16px;border-radius:22px;border:1px solid var(--c);box-shadow:0 12px 40px #0008}
b{color:var(--c)}p{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.45}
nav,form{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0}
input{min-width:0;flex:1;background:#171e31;cursor:text}
#send,#play{background:var(--c);color:#091124;font-weight:bold}
#close{float:right}small{display:block;color:#bac6db}
#list button{display:block;width:100%;margin:5px 0;text-align:left}
</style>
<button id="pet" aria-label="Abrir IA 32, ${name}" aria-expanded="false"><svg viewBox="0 0 80 94" aria-hidden="true">
<ellipse cx="40" cy="48" rx="37" ry="14" fill="none" stroke="${color}" stroke-width="2" transform="rotate(-22 40 48)"/>
<path d="M17 79Q13 52 40 50Q67 52 63 79L51 85H29Z" fill="${color}"/>
<path d="M10 39Q9 7 40 7Q71 7 70 39L65 54Q40 65 15 54Z" fill="#182236" stroke="${color}" stroke-width="3"/>
<rect x="15" y="23" width="50" height="28" rx="14" fill="#060817"/>
<path stroke="${color}" stroke-linecap="round" stroke-width="5" d="M29 33v7m22-7v7"/>
${own?'<ellipse cx="40" cy="10" rx="21" ry="5" stroke="white" fill="none"/>':tag==='27'?'<path d="M13 23L9 4L28 14L40 1L53 14L71 4L67 23Z" fill="#ffc468"/>':'<path d="M8 44V33A32 32 0 0 1 72 33V44" stroke="#dd99ff" stroke-width="8" fill="none"/>'}
<text x="40" y="76" text-anchor="middle" font-weight="900">${tag}</text></svg></button>
<section id="panel" hidden><button id="close" aria-label="Cerrar">×</button><b>${name} · ${artist}</b>
<p id="msg" role="status"></p><form id="form"><input id="q" aria-label="Mensaje" maxlength="350" placeholder="Hablemos de lo que quieras"><button id="send">Enviar</button></form>
<nav><button id="play">▶ Radio</button><button id="show">Show automático</button><button id="new">Estrenos</button><button id="voice">Voz apagada</button></nav>
<div id="list"></div><nav><button id="install">Instalar</button><button id="alerts">Avisos</button><button id="model" type="button">Preparar Qwen</button></nav><nav id="controlIA32" aria-label="Control de IA local"><button id="pauseIA32" type="button" disabled>Pausar</button><button id="resumeIA32" type="button" disabled>Reanudar</button><button id="stopIA32" type="button" disabled>Detener</button></nav><small id="status" role="status">Chat local · Primera descarga de varios cientos de MB con tu confirmación.</small><small>Conversación en este navegador. Sin acceso al terminal privado. No ingreses claves ni datos sensibles.</small></section>`
const panel=$('panel'),pet=$('pet'),status=$('status')
let voice=false,drag,moved=false,promptEvent,timer
function say(s){$('msg').textContent=s;if(voice&&'speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='es-CL';speechSynthesis.speak(u)}}
say(own?'¿Volamos por Bahía 32 con Sube el pulso?':'¿Qué te tinca escuchar de '+artist+'? Toca Radio para elegir.')
function place(x,y){
 const a=Math.max(0,Math.min(innerWidth-68,x)),b=Math.max(0,Math.min(innerHeight-80,y))
 Object.assign(host.style,{left:a+'px',top:b+'px',bottom:'auto',right:'auto'})
 panel.style.left=Math.max(2,Math.min(innerWidth-panel.offsetWidth-6,a-125))+'px'
 panel.style.top=Math.max(3,Math.min(innerHeight-panel.offsetHeight-6,b-panel.offsetHeight))+'px'
}
function align(){const r=host.getBoundingClientRect();place(r.left,r.top)}
new ResizeObserver(align).observe(panel);addEventListener('resize',align)
for(const evt of ['keydown','keyup','pointerdown','click','touchstart','wheel'])host.addEventListener(evt,e=>e.stopPropagation())
// Solo el puntero que inició el arrastre puede mover la mascota o soltarla.
pet.onpointerdown=e=>{
 if(drag||e.button!==0)return
 moved=false
 try{pet.setPointerCapture(e.pointerId)}catch{return}
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:host.offsetLeft,top:host.offsetTop}
}
pet.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(Math.hypot(dx,dy)>5)moved=true
 if(moved)place(drag.left+dx,drag.top+dy)
}
pet.onpointerup=e=>{if(drag?.id===e.pointerId)drag=null}
pet.onpointercancel=pet.onlostpointercapture=e=>{
 if(drag&&drag.id===e.pointerId){drag=null;moved=true}
}
function open(on){
 if(!on&&!panel.hidden){
  const estado=control32.estado()
  if(estado.ocupado)control32.pausar()
  else if(estado.puedePausar)control32.detener()
  window.speechSynthesis?.cancel()
 }
 panel.hidden=!on
 pet.setAttribute('aria-expanded',String(on))
 align()
}
pet.onclick=e=>{if(e.detail&&drag)return;if(!moved||!e.detail)open(panel.hidden);moved=false}
$('close').onclick=()=>open(false)
$('voice').onclick=()=>{voice=!voice;$('voice').textContent=voice?'Silenciar':'Voz apagada';if(voice)say($('msg').textContent);else window.speechSynthesis?.cancel()}
function play(c){
 open(false)
 if(c)c.click()
 else if(own)document.dispatchEvent(new Event('ia32-track'))
}
$('play').onclick=()=>{
 if(own)return play()
 $('list').replaceChildren()
 for(const c of clips){const b=document.createElement('button');b.textContent='▶ '+c.dataset.title;b.onclick=()=>play(c);$('list').append(b)}
}
$('new').onclick=()=>window.open((own?'https://www.youtube.com/@32sosayon':'https://www.youtube.com/channel/'+(tag==='27'?'UCnF3K1g7vj-qCGYUXjaDjMA':'UCQ1ekUNc2GBatyjxV-8K5ZA'))+'/videos','_blank','noopener')
const stage=document.createElement('div')
stage.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:9990'
document.body.append(stage)
function scene(i){
 const hues=own?[185,273,322]:tag==='27'?[35,12,217]:[272,330,199]
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 stage.animate([{boxShadow:'inset 0 0 0 transparent'},{boxShadow:'inset 0 0 12vmin hsl('+hues[i%3]+' 95% 55% / .48)'},{boxShadow:'inset 0 0 0 transparent'}],5500)
}
$('show').onclick=()=>{
 if(timer){clearInterval(timer);timer=null;$('show').textContent='Show automático';return}
 let i=0;play(clips[Math.floor(Math.random()*clips.length)])
 scene(i++);timer=setInterval(()=>{if(!document.hidden)scene(i++)},6000)
 $('show').textContent='Detener luces'
}
document.addEventListener('ia32-scene',e=>scene(Number(e.detail)||0))
addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e})
$('install').onclick=async()=>{if(!promptEvent){status.textContent='En el menú del navegador busca Instalar aplicación o Añadir a inicio si está disponible.';return}await promptEvent.prompt();promptEvent=null}
const sw=navigator.serviceWorker?.register('./ia32-sw.js').catch(()=>null)
$('alerts').onclick=async()=>{
 if(!sw||!('Notification'in window)){status.textContent='Avisos no disponibles aquí.';return}
 const permission=await Notification.requestPermission()
 status.textContent=permission==='granted'&&await sw?'Permiso concedido. Falta conectar el servicio de envíos.':'Avisos desactivados.'
}
const oferta=document.createElement('details')
oferta.innerHTML='<summary style="cursor:pointer;padding:10px 0">Cotizar con 32sosayon</summary><label>Servicio <select id="serv32" style="max-width:100%"><option>Desarrollo de apps</option><option>Bases de datos</option><option>Integración de IA local</option><option>Páginas web y juegos 3D</option><option>Patrocinar un concierto</option></select></label><textarea id="brief32" rows="3" maxlength="600" style="width:100%;box-sizing:border-box" aria-label="Proyecto y plazo" placeholder="¿Qué necesitas y para cuándo? Sin claves ni datos privados."></textarea><button type="button" id="share32">Compartir solicitud</button><button type="button" id="copy32">Copiar</button><small role="status" id="result32">Elige el destinatario al compartir. No se envía automáticamente.</small>'
panel.append(oferta)
function pedido32(){
 const idea=$('brief32').value.trim()
 if(!idea){$('brief32').focus();$('result32').textContent='Describe tu proyecto primero.';return ''}
 return 'Cotización para 32sosayon · '+$('serv32').value+' · '+artist+'\n'+idea
}
$('share32').hidden=!navigator.share
$('share32').onclick=async()=>{
 const text=pedido32();if(!text)return
 try{await navigator.share({text})}catch(e){if(e.name!=='AbortError')$('result32').textContent='Prueba con Copiar.'}
}
$('copy32').onclick=async()=>{
 const text=pedido32();if(!text)return
 try{await navigator.clipboard.writeText(text);$('result32').textContent='Solicitud copiada. Falta enviarla.'}
 catch{$('result32').textContent=text}
}
// Control local por trabajador. Pausar libera el Worker y conserva la pregunta en RAM.
function crearControlIA32({artista,crearWorker,permitir,actualizar,responder,recuperar,programar=setTimeout,cancelar=clearTimeout}){
 let estado='inactivo',detalle='Qwen local · carga bajo solicitud.',worker=null,tarea=null,cola='',pausa=null,temporizador=null,turnoTemporizador=0,autorizado=false,historial=[]
 const ocupado=()=>!!tarea
 function estadoActual(){
  return {estado,detalle,ocupado:ocupado(),precarga:!!tarea&&!tarea.t,cola:!!cola,
   puedeEnviar:estado!=='pausado'&&(!tarea||!tarea.t&&!cola),
   puedePreparar:!worker&&estado!=='pausado',
   puedePausar:!!worker,puedeReanudar:estado==='pausado',puedeDetener:!!worker||estado==='pausado',hayHistorial:historial.length>0}
 }
 function publicar(e,d){estado=e;detalle=d;actualizar(estadoActual())}
 function desarmar(){turnoTemporizador++;if(temporizador!==null){cancelar(temporizador);temporizador=null}}
 function cerrarWorker(){
  desarmar();const w=worker;worker=null
  if(w){w.onmessage=w.onmessageerror=w.onerror=null;try{w.terminate()}catch{}}
 }
 function error(mensaje){
  const borrador=cola||tarea?.t||pausa?.cola||pausa?.t||''
  cerrarWorker();tarea=null;cola='';pausa=null
  if(borrador)recuperar(borrador)
  publicar('error',mensaje||'Qwen no pudo ejecutarse. Comprueba la conexión y la memoria; reintenta manualmente.')
 }
 function vigilar(){
  desarmar();const actual=worker,trabajo=tarea,turno=turnoTemporizador
  temporizador=programar(()=>{if(turno===turnoTemporizador&&worker===actual&&tarea===trabajo&&trabajo)error('Qwen no respondió a tiempo. Puedes reintentar la pregunta.')},180000)
 }
 function recibir(actual,data){
  if(actual!==worker||!tarea)return
  if(!data||data.error)return error()
  if(typeof data.status==='string'){
   vigilar();publicar(tarea.t?'generando':'preparando',(cola?'Pregunta en espera · ':'')+data.status.slice(0,180));return
  }
  if(typeof data.answer!=='string')return error()
  const hecha=tarea;desarmar();tarea=null
  if(hecha.t){
   const respuesta=data.answer.trim()
   if(!respuesta){tarea=hecha;return error('Qwen devolvió una respuesta vacía. Puedes reintentar.')}
   historial=[...historial,{role:'user',content:hecha.t},{role:'assistant',content:respuesta}].slice(-6)
   try{responder(respuesta)}catch{}
  }
  const siguiente=cola;cola=''
  publicar('listo','Qwen local listo')
  if(siguiente)ejecutar(siguiente)
  else liberarAlQuedarInactivo()
 }
 function liberarAlQuedarInactivo(){
  const actual=worker,turno=turnoTemporizador
  temporizador=programar(()=>{
   if(turno!==turnoTemporizador||worker!==actual||tarea)return
   cerrarWorker()
   publicar('inactivo','Qwen liberó memoria por inactividad. Puedes enviar otra pregunta.')
  },120000)
 }
 function ejecutar(t){
  if(!worker){
   if(!autorizado){if(!permitir())return false;autorizado=true}
   try{
    const actual=crearWorker();worker=actual
    actual.onmessage=e=>recibir(actual,e.data)
    actual.onmessageerror=()=>{if(worker===actual)error('Qwen no pudo leer la respuesta del trabajador local. Puedes reintentar la pregunta.')}
    actual.onerror=()=>{if(worker===actual)error()}
   }catch{if(t)recuperar(t);error('No se pudo iniciar el trabajador local.');return false}
  }
  tarea={t}
  publicar(t?'generando':'preparando',t?'Preparando respuesta local…':'Preparando Qwen…')
  vigilar()
  try{worker.postMessage({artist:artista,t,history:historial.slice()})}catch{error();return false}
  return true
 }
 function enviar(t){
  if(typeof t!=='string')return false
  t=t.trim().slice(0,350);if(!t)return false
  if(estado==='pausado')return false
  if(tarea){
   if(!tarea.t&&!cola){cola=t;publicar('preparando','Pregunta en espera hasta que Qwen esté listo');return true}
   return false
  }
  return ejecutar(t)
 }
 function preparar(){return !worker&&estado!=='pausado'&&ejecutar('')}
 function pausar(oculta=false){
  if(!worker)return false
  if(oculta&&!tarea)return detener()
  pausa={t:tarea?.t||'',cola};cerrarWorker();tarea=null;cola=''
  publicar('pausado',oculta?'Pausado al salir de la pestaña. Reanuda cuando quieras.':'Pausado. Se liberó el trabajador; reanudar reinicia la tarea pendiente.')
  return true
 }
 function reanudar(){
  if(estado!=='pausado'||!pausa)return false
  const x=pausa;pausa=null;cola=x.cola
  return ejecutar(x.t)
 }
 function detener(borrar=false){
  const borrarHistorial=borrar&&historial.length>0
  if(borrarHistorial)historial=[]
  cerrarWorker();tarea=null;cola='';pausa=null
  publicar('detenido',borrarHistorial?'Historial borrado en esta pestaña.':'Qwen detenido. Carga o envía una nueva pregunta para volver a iniciarlo.')
  return true
 }
 actualizar(estadoActual())
 return {enviar,preparar,pausar,reanudar,detener,estado:estadoActual}
}

const control32=crearControlIA32({
 artista:artist,
 crearWorker:()=>new Worker('./ia32-chat.js',{type:'module'}),
 permitir:()=>{
  if(typeof Worker!=='function'){status.textContent='Este navegador no admite IA local mediante Worker.';return false}
  const red=navigator.connection,limitada=red?.saveData||/2g|3g/.test(red?.effectiveType||''),memoria=navigator.deviceMemory
  const aviso=(limitada?' La conexión indica ahorro de datos o velocidad baja.':'')+(Number.isFinite(memoria)&&memoria<4?' El dispositivo indica poca memoria disponible.':'')
  return confirm('Preparar Qwen local. Si el modelo no está en caché, se descargan varios cientos de MB y se utiliza memoria del dispositivo.'+aviso+' ¿Continuar?')
 },
 actualizar:e=>{
  status.textContent=e.detalle
  $('send').disabled=!e.puedeEnviar
  $('model').disabled=!e.puedePreparar
  $('model').textContent=e.estado==='listo'?'Qwen listo':'Preparar Qwen'
  $('pauseIA32').disabled=!e.puedePausar
  $('resumeIA32').disabled=!e.puedeReanudar
  // Liberar el trabajador por inactividad conserva la conversación en RAM.
  const stop=$('stopIA32')
  stop.disabled=!e.puedeDetener&&!e.hayHistorial
  const etiqueta=e.hayHistorial?(e.puedeDetener?'Detener y borrar':'Borrar historial'):'Detener'
  if(stop.textContent!==etiqueta)stop.textContent=etiqueta
 },
 responder:say,
 recuperar:t=>{if(!$('q').value)$('q').value=t}
})
$('model').onclick=()=>control32.preparar()
$('pauseIA32').onclick=()=>{control32.pausar();window.speechSynthesis?.cancel()}
$('resumeIA32').onclick=()=>control32.reanudar()
$('stopIA32').onclick=()=>{
 if(control32.estado().hayHistorial)$('msg').textContent=''
 control32.detener(true)
 window.speechSynthesis?.cancel()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){control32.pausar(true);window.speechSynthesis?.cancel()}})
addEventListener('pagehide',evento=>{
 if(evento.persisted)control32.pausar(true)
 else control32.detener()
 window.speechSynthesis?.cancel()
})
if(new URLSearchParams(location.search).get('ia32')==='radio'){open(true);if(!own)$('play').click()}
function chat(t){
 if(typeof t!=='string')return false
 t=t.trim().slice(0,350);if(!t)return false
 open(true)
 if(/^(cotizar|servicios|presupuesto|patrocinio)\b/i.test(t)){oferta.open=true;oferta.scrollIntoView({block:'nearest'});return true}
 if(/^(hola|buenas|hola buenas|qué haces?|que haces?)[!?. ]*$/i.test(t.replace(/^¿/,''))){say('¡Buenas! Soy '+name+'. ¿Cómo va tu día? Podemos conversar o escuchar a '+artist+'.');return true}
 if(/^(radio|música|musica)$/.test(t.toLowerCase())){$('play').click();return true}
 // Comandos visuales del sitio, sin terminal ni acceso al control privado.
 if(own&&/^(crea|trae|tráeme|genera|invoca)\b/i.test(t)&&/auto|flota|portal|civiliza|ciudad|nave|deportivo|ferrari/i.test(t)){document.dispatchEvent(new CustomEvent('ia32-command',{detail:t}));open(false);return true}
 return control32.enviar(t)
}
document.addEventListener('ia32-talk',e=>chat(e.detail))
$('form').onsubmit=e=>{e.preventDefault();const t=$('q').value.trim();if(t&&chat(t))$('q').value=''}
})()
