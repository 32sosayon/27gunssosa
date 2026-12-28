(()=>{
const ventana32=document.currentScript.dataset.modo==='chat'
const artist=document.currentScript.dataset.artist, own=artist==='32sosayon'
const [tag,color,name]=own?['32','#65f4ff','Órbita']:artist==='27gunssosa'?['27','#ffc468','Chispa']:['509','#dd99ff','Eco']
const clips=[...document.querySelectorAll('[data-clip]')]
const host=document.createElement('div')
host.style.cssText='position:fixed;z-index:2147483600;bottom:16%;right:14px;pointer-events:auto'
document.body.append(host)
const root=host.attachShadow({mode:'open'}), $=id=>root.getElementById(id)
root.innerHTML=`<style>
:host{--c:${color};font:14px system-ui;color:white}
button,input{font:inherit;color:white;padding:10px;border:0;border-radius:13px;background:#263046;cursor:pointer}
button:hover,button:focus-visible{outline:2px solid var(--c)}button:disabled{opacity:.46;cursor:default} #controlIA32{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.4fr)}
#controlIA32 button{min-height:44px;padding:6px 3px;overflow-wrap:anywhere;font-size:13px}
#controlIA32 button[hidden]{display:none}
#frenarIA32:not(:disabled){color:#a4f4e7;background:#1b3a43}
#stopIA32:not(:disabled){color:#ffd3d8;background:#442634}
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
#hilo32{max-height:32dvh;overflow:auto;user-select:text}
#hilo32 p{background:#1e2637;border-radius:15px;padding:10px 14px;margin:8px 0;width:fit-content;max-width:89%}
#hilo32 .yo{background:#274643;margin-left:auto}
#panel{width:min(405px,96vw);border-color:#71809270;background:#0e1220fa}
#panel input{font-size:16px}
#panel button{min-height:42px}
${ventana32?'#panel{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;position:fixed;top:0;right:0;bottom:0;left:0;margin:auto;width:100%;max-width:740px;height:100vh;height:100dvh;max-height:none;border:0;background:#090c17;border-radius:0;display:flex;flex-direction:column;gap:6px}#hilo32{max-height:none;flex:1;min-height:85px}#pet,#close,#panel>nav:not(#controlIA32):not(#barra32),#panel>details,#list{display:none}#form{flex-wrap:nowrap}#msg{margin:0}#form input{border-radius:22px;background:#202636;padding:14px}#send{border-radius:24px;background:#bdfd62}#panel>button{flex-shrink:0}':''}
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
<div id="hilo32" role="log" aria-label="Conversación" aria-live="polite"></div><p id="msg" role="status"></p><form id="form"><input id="q" aria-label="Mensaje" maxlength="350" placeholder="Hablemos de lo que quieras"><button id="send">Enviar</button></form>
<nav><button id="play">▶ Radio</button><button id="show">Show automático</button><button id="new">Estrenos</button><button id="voice">Voz apagada</button></nav>
<div id="list"></div><nav><button id="install">Instalar</button>${own?'<button id="linux32" type="button">Linux32</button>':''}<button id="alerts">Avisos</button><button id="personalize32" type="button" aria-pressed="false">Personalizar: no</button><button id="model" type="button">Preparar Qwen</button></nav><small id="personalTip32" role="status"></small><nav id="controlIA32" aria-label="Control de IA local"><button id="pauseIA32" type="button" disabled>Pausar</button><button id="resumeIA32" type="button" disabled>Reanudar</button><button id="frenarIA32" type="button" title="Detener sin borrar la conversación" disabled>Detener</button><button id="stopIA32" type="button" disabled>Borrar historial</button></nav><small id="status" role="status">Chat local · Primera descarga de varios cientos de MB con tu confirmación.</small><small>Conversación en este navegador. Sin acceso al terminal privado. No ingreses claves ni datos sensibles.</small></section>`
const panel=$('panel'),pet=$('pet'),status=$('status');const linux32Url=new URL('./linux32/',document.currentScript.src);if($('linux32'))$('linux32').onclick=()=>{location.href=linux32Url.href}
let voice=false,drag,moved=false,promptEvent,timer
function burbuja32(t,yo=false){
 const hilo=$('hilo32'),p=document.createElement('p')
 p.textContent=t;p.className=yo?'yo':'respuesta';p.setAttribute('aria-label',yo?'Tú':'IA32')
 hilo.append(p);while(hilo.childElementCount>32)hilo.firstElementChild.remove()
 hilo.scrollTop=hilo.scrollHeight
 $('stopIA32').disabled=false
 $('stopIA32').textContent=$('frenarIA32').disabled?'Borrar historial':'Detener y borrar'
}
function say(s){$('msg').textContent=s;if(voice&&'speechSynthesis'in window){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='es-CL';speechSynthesis.speak(u)}}
say(own?'¿Volamos por Bahía 32 con Sube el pulso?':'¿Qué te tinca escuchar de '+artist+'? Toca Radio para elegir.')
function place(x,y){
 const a=Math.max(0,Math.min(innerWidth-68,x)),b=Math.max(0,Math.min(innerHeight-80,y))
 Object.assign(host.style,{left:a+'px',top:b+'px',bottom:'auto',right:'auto'})
 panel.style.left=Math.max(2,Math.min(innerWidth-panel.offsetWidth-6,a-125))+'px'
 panel.style.top=Math.max(3,Math.min(innerHeight-panel.offsetHeight-6,b-panel.offsetHeight))+'px'
}
function align(){if(ventana32)return;const r=host.getBoundingClientRect();place(r.left,r.top)}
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
 if(on)host.hidden=false
 if(!on&&!panel.hidden){
  const estado=control32.estado()
  if(estado.ocupado)control32.pausar()
  else if(estado.puedePausar)control32.detener()
  window.speechSynthesis?.cancel()
 }
 panel.hidden=!on
 pet.setAttribute('aria-expanded',String(on))
 if(!on&&document.querySelector('#overlay:not(.hidden)'))host.hidden=true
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
function ia32Instalada(){
 return !!(navigator.standalone || matchMedia('(display-mode: standalone)').matches);
}
function ia32GuiaInstalacion(){
 const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(/Mac/i.test(navigator.platform||'')&&navigator.maxTouchPoints>1);
 return ios?'En Safari, toca Compartir y luego Añadir a pantalla de inicio.':'Abre el menú del navegador y elige Instalar aplicación o Añadir a pantalla de inicio, si está disponible.';
}
function ia32MarcarInstalada(){
 promptEvent=null;$('install').textContent='Instalada';$('install').disabled=true;
}
if(ia32Instalada())ia32MarcarInstalada();
addEventListener('beforeinstallprompt',e=>{e.preventDefault();if(!ia32Instalada())promptEvent=e});
addEventListener('appinstalled',ia32MarcarInstalada);
$('install').onclick=async()=>{
 if(ia32Instalada()){ia32MarcarInstalada();return}
 if(!promptEvent){status.textContent=ia32GuiaInstalacion();return}
 const evento=promptEvent;promptEvent=null;$('install').disabled=true;
 try{
  await evento.prompt();const v=await evento.userChoice;
  if(v?.outcome==='accepted')status.textContent='Instalación solicitada; el navegador confirmará cuando termine.';
  else status.textContent='Instalación cancelada. Puedes volver a intentarlo desde el menú.';
 }catch{status.textContent=ia32GuiaInstalacion()}
 finally{if(!ia32Instalada()&&$('install').textContent!=='Instalada')$('install').disabled=false}
};
// Preferencias de interacción locales, voluntarias y aisladas por artista.
const prefKey='ia32-preferencias-v1:'+artist, permitidos=new Set(['play','show','new','model','salida']);
function cargarPref32(){
 try{
  const p=JSON.parse(localStorage.getItem(prefKey)||'null');
  if(p?.activo!==true)return {activo:false,conteos:{}};
  const datos={};for(const k of permitidos)if(Number.isSafeInteger(p.conteos?.[k])&&p.conteos[k]>=0)datos[k]=Math.min(1000,p.conteos[k]);
  return {activo:true,conteos:datos};
 }catch{return {activo:false,conteos:{}}}
}
let pref32=cargarPref32();
function pintarPref32(){
 const b=$('personalize32');b.textContent=pref32.activo?'Personalizar: sí (borrar)':'Personalizar: no';
 b.setAttribute('aria-pressed',String(pref32.activo));
 const opciones={play:'clips',show:'experiencias visuales',new:'chat',model:'IA local'};
 const k=Object.keys(opciones).sort((a,b)=>(pref32.conteos[b]||0)-(pref32.conteos[a]||0))[0];
 $('personalTip32').textContent=pref32.activo&&pref32.conteos[k]>0?'Sugerido según tus preferencias locales: '+opciones[k]+'.':'';
}
function guardarPref32(){
 try{if(pref32.activo)localStorage.setItem(prefKey,JSON.stringify(pref32));else localStorage.removeItem(prefKey);return true}catch{return false}
}
function contarPref32(k){
 if(!pref32.activo||!permitidos.has(k))return;
 pref32.conteos[k]=Math.min(1000,(pref32.conteos[k]||0)+1);
 guardarPref32();pintarPref32();
}
pintarPref32();
$('personalize32').onclick=()=>{
 pref32={activo:!pref32.activo,conteos:{}};
 if(!guardarPref32()){pref32={activo:false,conteos:{}};status.textContent='No se pudieron guardar preferencias; función desactivada.'}
 else status.textContent=pref32.activo?'Preferencias guardadas solo aquí: acciones de la app y salidas, sin datos de cámara ni texto. Toca otra vez para borrarlas.':'Personalización desactivada; preferencias borradas.';
 pintarPref32();
};
root.addEventListener('click',e=>{
 const id=e.composedPath().find(n=>permitidos.has(n?.id))?.id;
 if(id)contarPref32(id);
});
addEventListener('pagehide',()=>contarPref32('salida'));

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
function crearControlIA32({artista,crearWorker,permitir,actualizar,responder,recuperar,estaOculta=()=>false,programar=setTimeout,cancelar=clearTimeout}){
 let estado='inactivo',detalle='Qwen local · carga bajo solicitud.',worker=null,tarea=null,cola='',pausa=null,temporizador=null,turnoTemporizador=0,autorizado=false,historial=[]
 // Solo en memoria del controlador. Mantener tres turnos recientes
 // y rescatar como máximo una pareja anterior por coincidencia léxica.
 function claves32(texto){
  const palabras=texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z0-9]{3,}/g)||[]
  return new Set(palabras.filter(p=>!/^(que|como|para|por|una|con|las|los|del|donde|cuando|esto|esa|ese|dime|sobre|puedes|quiero|necesito|recuerdas|era|cual|tengo|ahora|mas|hacer|otra|vez)$/.test(p)))
 }
 function contexto32(t){
  const recientes=historial.slice(-6)
  if(!t||historial.length<=6)return recientes
  const consulta=claves32(t)
  let mejor=-1,puntaje=0
  for(let i=historial.length-8;i>=0;i-=2){
   const temas=claves32(historial[i].content)
   let n=0
   for(const p of consulta)if(temas.has(p))n++
   if(n<2)continue
   const valor=n/Math.sqrt(consulta.size*temas.size)
   if(valor>=.45&&valor>puntaje){mejor=i;puntaje=valor}
  }
  if(mejor<0)return recientes
  return [historial[mejor],{role:'assistant',content:historial[mejor+1].content.slice(0,320)},...recientes]
 }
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
  // El mensaje del worker puede llegar antes que visibilitychange.
  if(estaOculta())return pausar(true)
  if(!data||data.error)return error()
  if(typeof data.status==='string'){
   vigilar();publicar(tarea.t?'generando':'preparando',(cola?'Pregunta en espera · ':'')+data.status.slice(0,180));return
  }
  if(typeof data.answer!=='string')return error()
  const hecha=tarea;desarmar();tarea=null
  if(hecha.t){
   const respuesta=data.answer.trim()
   if(!respuesta){tarea=hecha;return error('Qwen devolvió una respuesta vacía. Puedes reintentar.')}
   historial=[...historial,{role:'user',content:hecha.t},{role:'assistant',content:respuesta}].slice(-32)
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
   if(!autorizado){if(!permitir()||estaOculta())return false;autorizado=true}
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
  try{worker.postMessage({artist:artista,t,history:contexto32(t)})}catch{error();return false}
  return true
 }
 function enviar(t){
  if(estaOculta()||typeof t!=='string')return false
  t=t.trim().slice(0,350);if(!t)return false
  if(estado==='pausado')return false
  if(tarea){
   if(!tarea.t&&!cola){cola=t;publicar('preparando','Pregunta en espera hasta que Qwen esté listo');return true}
   return false
  }
  return ejecutar(t)
 }
 function preparar(){return !estaOculta()&&!worker&&estado!=='pausado'&&ejecutar('')}
 function pausar(oculta=false){
  if(!worker)return false
  if(oculta&&!tarea)return detener()
  pausa={t:tarea?.t||'',cola};cerrarWorker();tarea=null;cola=''
  publicar('pausado',oculta?'Pausado al salir de la pestaña. Reanuda cuando quieras.':'Pausado. Se liberó el trabajador; reanudar reinicia la tarea pendiente.')
  return true
 }
 function reanudar(){
  if(estaOculta()||estado!=='pausado'||!pausa)return false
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

function esComandoDot32(t){
 return ventana32&&(esDiagnosticoDot32(t)||/^\/32(?:\s|$)/.test(t)||(t.startsWith("/")&&perfilesLocal32.has(t.split(/\s+/,1)[0].slice(1).toLowerCase()))||/^\/(buscar|calcular|pendientes|ayuda|hecha|reabrir)(?:\s|$)/i.test(t))
}
function actualizarEnvio32(e){
 // La pausa bloquea la inferencia. Dot resuelve estos comandos en esta pestaña.
 const local=e.puedeReanudar&&esComandoDot32($('q').value.trim())
 $('send').disabled=!e.puedeEnviar&&!local
}

const control32=crearControlIA32({
 artista:artist,
 estaOculta:()=>document.hidden,
 crearWorker:()=>new Worker('./ia32-chat.js',{type:'module'}),
 permitir:()=>{
  if(typeof Worker!=='function'){status.textContent='Este navegador no admite IA local mediante Worker.';return false}
  const red=navigator.connection,limitada=red?.saveData||/2g|3g/.test(red?.effectiveType||''),memoria=navigator.deviceMemory
  const aviso=(limitada?' La conexión indica ahorro de datos o velocidad baja.':'')+(Number.isFinite(memoria)&&memoria<4?' El dispositivo indica poca memoria disponible.':'')
  return confirm('Preparar Qwen local. Si el modelo no está en caché, se descargan varios cientos de MB y se utiliza memoria del dispositivo.'+aviso+' ¿Continuar?')
 },
 actualizar:e=>{
  status.textContent=e.detalle
  actualizarEnvio32(e)
  $('model').disabled=!e.puedePreparar
  $('model').textContent=e.estado==='listo'?'Qwen listo':'Preparar Qwen'
  const pausar=$('pauseIA32'),reanudar=$('resumeIA32')
  const foco=pausar.getRootNode?.().activeElement
  pausar.disabled=!e.puedePausar
  reanudar.disabled=!e.puedeReanudar
  pausar.hidden=e.puedeReanudar
  reanudar.hidden=!e.puedeReanudar
  if(foco===pausar||foco===reanudar)(e.puedeReanudar?reanudar:pausar).focus()
  $('frenarIA32').disabled=!e.puedeDetener
  // Liberar el trabajador por inactividad conserva la conversación en RAM.
  const stop=$('stopIA32')
  stop.disabled=!e.hayHistorial&&!$('hilo32').childElementCount&&!$('intercambio32')?.querySelector('.yo')
  const etiqueta=e.puedeDetener&&!stop.disabled?'Detener y borrar':'Borrar historial'
  if(stop.textContent!==etiqueta)stop.textContent=etiqueta
 },
 responder:s=>{burbuja32(s);say(s);$('msg').textContent=''},
 recuperar:t=>{if(!$('q').value)$('q').value=t}
})
$('model').onclick=()=>control32.preparar()
$('pauseIA32').onclick=()=>{control32.pausar();window.speechSynthesis?.cancel()}
$('resumeIA32').onclick=()=>control32.reanudar()
// Acciones distintas y posiciones fijas para que un segundo toque nunca borre el hilo.
$('frenarIA32').onclick=()=>{
 if(!control32.estado().puedeDetener)return
 control32.detener()
 window.speechSynthesis?.cancel()
}
function borrarConversacion32(){
 const intercambio=$('intercambio32')
 if(intercambio)intercambio.textContent=''
 contextoCalculo32.delete($('pendientes32'))
 $('msg').textContent=''
 $('hilo32').textContent=''
 control32.detener(true)
 window.speechSynthesis?.cancel()
}
$('stopIA32').onclick=()=>{
 const aviso=control32.estado().puedeDetener
  ?'¿Detener Qwen y borrar la conversación de esta pestaña?'
  :'¿Borrar la conversación de esta pestaña?'
 if(!window.confirm(aviso+' El borrador se conserva. El borrado no se puede deshacer.'))return
 borrarConversacion32()
 $('q').focus()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){control32.pausar(true);window.speechSynthesis?.cancel()}})
addEventListener('pagehide',evento=>{
 if(evento.persisted)control32.pausar(true)
 else control32.detener()
 window.speechSynthesis?.cancel()
})
if(new URLSearchParams(location.search).get('ia32')==='radio'){open(true);if(!own)$('play').click()}
function chat(t){
 if(document.hidden||typeof t!=='string')return false
 t=t.trim().slice(0,350);if(!t)return false
 open(true)
 if(!ventana32&&/^(cotizar|servicios|presupuesto|patrocinio)\b/i.test(t)){oferta.open=true;oferta.scrollIntoView({block:'nearest'});return true}
 if(/^(hola|buenas|hola buenas|qué haces?|que haces?)[!?. ]*$/i.test(t.replace(/^¿/,''))){const saludo='¡Buenas! Soy '+name+'. ¿Qué quieres hacer hoy?';burbuja32(t,true);burbuja32(saludo);say(saludo);$('msg').textContent='';return true}
 if(!ventana32&&/^(radio|música|musica)$/.test(t.toLowerCase())){$('play').click();return true}
 // Comandos visuales del sitio, sin terminal ni acceso al control privado.
 if(!ventana32&&own&&/^(crea|trae|tráeme|genera|invoca)\b/i.test(t)&&/auto|flota|portal|civiliza|ciudad|nave|deportivo|ferrari/i.test(t)){document.dispatchEvent(new CustomEvent('ia32-command',{detail:t}));open(false);return true}
 if(esComandoDot32(t)){
  const campo=$('tarea32')
  if(t.length>150||campo.value.trim()){say('Revisa el borrador de Tu Dot o acorta el comando a 150 caracteres.');return false}
  if($('tareas32').hidden||$('util32').hidden)$('dot32').click()
  campo.value=t
  $('alta32').dispatchEvent(new Event('submit',{cancelable:true}))
  return true
 }
 const guia=ayudaLocal32(t)
 if(guia){burbuja32(t,true);burbuja32(guia);say(guia);$('msg').textContent='';return true}
 const ok=control32.enviar(t)
 if(ok){$('msg').textContent='';burbuja32(t,true)}
 return ok
}
// Clasificadores locales de ayuda. Solo explican botones, nunca ejecutan órdenes.
function ayudaLocal32(texto){
 const limpio=texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[¿?¡!.,]/g,'').trim()
 if(!/^(como |ayuda para |quiero )/.test(limpio))return ''
 const palabras=limpio.split(/\s+/).filter(p=>!['como','la','el','ia','qwen','poner','en','quiero','ayuda','para','saber'].includes(p))
 if(!palabras.length||palabras.length>3)return ''
 const pesos={"palabras":{"borrar":[0,0,408,0],"borro":[0,0,204,0],"chat":[0,0,204,204],"conversacion":[0,0,408,0],"detener":[0,0,0,612],"detengo":[0,0,0,408],"eliminar":[0,0,408,0],"historial":[0,0,612,0],"limpiar":[0,0,204,0],"parar":[0,0,0,612],"pausa":[471,0,0,0],"pausar":[707,0,0,0],"pauso":[471,0,0,0],"pregunta":[236,436,0,204],"reanudar":[0,655,0,0],"reanudo":[0,436,0,0],"retomar":[0,436,0,0]},"trigramas":{"^bo":[0,0,197,0],"^ch":[0,0,66,71],"^co":[0,0,131,0],"^de":[0,0,0,357],"^el":[0,0,131,0],"^hi":[0,0,197,0],"^li":[0,0,66,0],"^pa":[483,0,0,214],"^pr":[69,126,0,71],"^re":[0,441,0,0],"aci":[0,0,131,0],"al$":[0,0,197,0],"anu":[0,315,0,0],"ar$":[207,315,328,214],"ara":[0,0,0,214],"at$":[0,0,66,71],"aus":[483,0,0,0],"bor":[0,0,197,0],"cha":[0,0,66,71],"cio":[0,0,131,0],"con":[0,0,131,0],"dar":[0,189,0,0],"det":[0,0,0,357],"do$":[0,126,0,0],"ean":[0,315,0,0],"egu":[69,126,0,71],"eli":[0,0,131,0],"ene":[0,0,0,214],"eng":[0,0,0,143],"er$":[0,0,0,214],"ers":[0,0,131,0],"ete":[0,0,0,357],"eto":[0,126,0,0],"go$":[0,0,0,143],"gun":[69,126,0,71],"hat":[0,0,66,71],"his":[0,0,197,0],"ial":[0,0,197,0],"iar":[0,0,66,0],"imi":[0,0,131,0],"imp":[0,0,66,0],"ina":[0,0,131,0],"ion":[0,0,131,0],"ist":[0,0,197,0],"lim":[0,0,197,0],"mar":[0,126,0,0],"min":[0,0,131,0],"mpi":[0,0,66,0],"nar":[0,0,131,0],"ner":[0,0,0,214],"ngo":[0,0,0,143],"nta":[69,126,0,71],"nud":[0,315,0,0],"nve":[0,0,131,0],"oma":[0,126,0,0],"on$":[0,0,131,0],"onv":[0,0,131,0],"ori":[0,0,197,0],"orr":[0,0,197,0],"par":[0,0,0,214],"pau":[483,0,0,0],"pia":[0,0,66,0],"pre":[69,126,0,71],"rar":[0,0,131,214],"rea":[0,315,0,0],"reg":[69,126,0,71],"ret":[0,126,0,0],"ria":[0,0,197,0],"ro$":[0,0,66,0],"rra":[0,0,131,0],"rro":[0,0,66,0],"rsa":[0,0,131,0],"sa$":[138,0,0,0],"sac":[0,0,131,0],"sar":[207,0,0,0],"so$":[138,0,0,0],"sto":[0,0,197,0],"ta$":[69,126,0,71],"ten":[0,0,0,357],"tom":[0,126,0,0],"tor":[0,0,197,0],"uda":[0,189,0,0],"udo":[0,126,0,0],"unt":[69,126,0,71],"usa":[345,0,0,0],"uso":[138,0,0,0],"ver":[0,0,131,0]}}
 if(!palabras.every(p=>Object.prototype.hasOwnProperty.call(pesos.palabras,p)))return ''
 const acciones=palabras.filter(p=>!['chat','pregunta','historial','conversacion','pausa'].includes(p))
 if(acciones.length+(palabras.includes('pausa')?1:0)!==1)return ''
 const votar=(modelo,rasgos)=>{
  const suma=[0,0,0,0]
  for(const r of rasgos){
   const fila=modelo[r]
   if(fila)for(let i=0;i<4;i++)suma[i]+=fila[i]
  }
  const [a,b]=[0,1,2,3].sort((i,j)=>suma[j]-suma[i])
  const norma=Math.sqrt(rasgos.size)
  return suma[a]>=300*norma&&suma[a]-suma[b]>80*norma?a:-1
 }
 const tri=new Set()
 for(const p of palabras){
  const t='^'+p+'$'
  for(let i=0;i<p.length;i++)tri.add(t.slice(i,i+3))
 }
 const a=votar(pesos.palabras,new Set(palabras))
 if(a<0||a!==votar(pesos.trigramas,tri))return ''
 return [
  'Toca Pausar para liberar memoria y conservar la pregunta pendiente. Al reanudar, la respuesta empieza de nuevo.',
  'Vuelve a esta pestaña y toca Reanudar. La pregunta pendiente se procesa de nuevo.',
  'Toca Borrar historial o Detener y borrar. Confirma para eliminar la conversación de esta pestaña. El borrador escrito se conserva.',
  'Detener cierra el motor y conserva la conversación. Para continuar la pregunta más tarde, usa Pausar. Detener y borrar también elimina el historial.'
 ][a]
}
// Funciones locales adaptadas de integracion/claude-ia32-20261226, juego/ia32.mjs
const llano = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:"“”()]+/g, ' ').replace(/\s+/g, ' ').trim()
function cuenta(q) {
 let s = String(q).toLowerCase().replace(/(\d)[.](?=\d{3}\b)/g, '$1').replace(/,/g, '.').replace(/\bdividido por\b/g,'/').replace(/\bmultiplicado por\b|\bpor\b|×/g, '*').replace(/(\d)\s*x\s*(?=\d)/g, '$1*').replace(/\bdividido (por|en|entre)\b|÷/g, '/').replace(/\bm[aá]s\b/g, '+').replace(/\bmenos\b/g, '-').replace(/\belevado a( la)?\b|\*\*/g, '^').replace(/[?=\s]+$/g, '')
 // Validar antes de quitar espacios para que «2 3» nunca se convierta en «23».
 if (/[\d.]\s+[\d.]/.test(s)) return null
 s = s.replace(/\s+/g, '')
 if (!/^[\d.+\-*/^()]+$/.test(s) || !/\d[+\-*/^]/.test(s) || s.length > 80) return null
 let i = 0
 const nu = () => { if (s[i] === '-') { i++; return -po() } if (s[i] === '(') { i++; const v = su(); if (s[i++] !== ')') throw 0; return v } const m = /^(?:\d+(?:\.\d+)?|\.\d+)/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; return +m[0] }, po = () => { const b = nu(); if (s[i] === '^') { i++; return b ** po() } return b }, mu = () => { let v = po(); while (s[i] === '*' || s[i] === '/') v = s[i++] === '*' ? v * po() : v / po(); return v }, su = () => { let v = mu(); while (s[i] === '+' || s[i] === '-') v = s[i++] === '+' ? v + mu() : v - mu(); return v }; try { const v = su(); return i === s.length && Number.isFinite(v) ? v : null } catch { return null }
}
const VACIAS = new Set('que cual como cuando donde quien por para con una uno unos unas del las los les esta este esto eso esa ese son ser hay muy mas pero porque sobre entre tiene tengo eres soy cuentame dime sabes puedo puede hacer hola'.split(' '))
function busca(texto, base) { const p = llano(texto).split(' ').filter(w => w.length > 2 && !VACIAS.has(w)); if (!p.length) return null; let m = null, mp = 0; for (const [n, x] of base) { const a = ' ' + llano(n) + ' ', b = ' ' + llano(x) + ' '; let s = 0; for (const w of p) { const r = w.length > 5 ? w.slice(0, -2) : w; if (a.includes(' ' + r)) s += 3; else if (b.includes(' ' + r)) s += 1 } s /= Math.sqrt(p.length); if (s > mp) { mp = s; m = [n, x] } } return mp >= 1.7 ? m : null }
// El teclado móvil puede enviar la tilde combinada o separada.
function esDiagnosticoDot32(texto){
 return /^\/diagn[oó]stico(?:\s|$)/i.test(texto.normalize('NFC'))
}
 function geometria({alturas:a,salto=Infinity}){
  const w=a?.[0]?.length,h=a?.length
  if(!Array.isArray(a)||!(w>=2&&w<=64&&h>=2&&h<=64)||!a.every(f=>Array.isArray(f)&&f.length===w&&f.every(y=>y===null||(Number.isFinite(y)&&Math.abs(y)<=10000))))throw Error('Revisa las alturas. Usa filas del mismo tamaño y valores de −10000 a 10000 o null.')
  if(typeof salto!=='number'||!(salto>=0))throw Error('El salto debe ser un número no negativo.')
  const puntos=[],caras=[],ids=[]
  for(let z=0;z<h;z++)for(let x=0;x<w;x++){
   const y=a[z][x]
   ids.push(y===null?-1:puntos.push([x,y,z])-1)
  }
  function cara(i,j,k){
   if(i<0||j<0||k<0)return
   const u=puntos[i][1],v=puntos[j][1],w0=puntos[k][1]
   if(Math.max(u,v,w0)-Math.min(u,v,w0)<=salto)caras.push([i,j,k])
  }
  for(let z=0;z<h-1;z++)for(let x=0;x<w-1;x++){
   const i=z*w+x,antes=caras.length
   cara(ids[i],ids[i+w],ids[i+1]);cara(ids[i+1],ids[i+w],ids[i+w+1])
   // Solo cambiar la diagonal cuando ambas caras originales son inválidas.
   if(caras.length===antes){
    cara(ids[i],ids[i+w],ids[i+w+1]);cara(ids[i],ids[i+w+1],ids[i+1])
   }
  }
  if(!caras.length)throw Error('Sin triángulos válidos. Revisa los huecos y el salto.')
  const ys=puntos.map(p=>p[1]),min=Math.min(...ys),max=Math.max(...ys)
  const escala=1.76/Math.hypot(w-1,h-1,max-min)
  return {puntos,caras,xyz:puntos.map(([x,y,z])=>[(x-(w-1)/2)*escala,(y-(min+max)/2)*escala,(z-(h-1)/2)*escala]),rechazadas:2*(w-1)*(h-1)-caras.length}
 }
function diagnosticoDot32(){
 const fila=(id,checked)=>({dataset:{id},querySelector:()=>({textContent:'Revisar cámara',checked})})
 const muestra={children:[fila('1',true),fila('2',false)]}
 const controles=[
  ['relieve de Ada',()=>geometria({alturas:[[0,null],[0,0]]}).caras.length===1],
  ['cálculo',()=>cuenta('2+3*4')===14],
  ['separación de cifras',()=>cuenta('2 3+4')===null],
  ['división por cero',()=>cuenta('1/0')===null],
  ['prioridad de pendientes',()=>consultaDot32('/buscar camara',muestra)==='2. Revisar cámara · Pendiente']
 ]
 const fallos=[]
 for(const [nombre,probar] of controles){
  try{if(probar())continue}catch{}
  fallos.push(nombre)
 }
 return 'Dot32 local · '+(controles.length-fallos.length)+' de '+controles.length+' pruebas correctas.'+
  (fallos.length?' Revisar '+fallos.join(', ')+'.':'')
}
// Herramientas deterministas. Los perfiles son atajos de tema, sin inferencia.
const perfilesLocal32=new Map(Object.entries({qwen32:'ia',claude32:'texto',deepseek32:'gpu',dot32:'tiempo',ada32:'geometria',skydev32:'motor',gemini32:'audio',mistral32:'fisica',chatgpt32:'red',duet32:'video',skydive32:'motor',rattle32:'motor',fusion32:'motor'}))
// Cada entrada contiene el nombre, argumentos positivos, unidad y función pura.
const calculosLocal32={
 ia:[
 ['pesos','milesDeMillones bits','GB',(n,b)=>n*b/8],
 ['kv','tokens capas cabezasKV dimension bytes','MiB',(t,l,h,d,b)=>2*t*l*h*d*b/1048576],
 ['tokens','cantidad segundos','tok/s',(n,s)=>n/s],
 ['generar','tokens tokPorSegundo','s',(n,v)=>n/v],
 ['lotes','ejemplos lote','lotes',MathCeilDiv32],
 ['pasos','lotes epocas','pasos',(n,e)=>n*e],
 ['densidad','parametros bytes','parámetros/byte',(p,b)=>p/b],
 ['contexto','tokensUsados capacidad','%',(n,c)=>100*n/c],
 ['aciertos','correctos total','%',(n,t)=>n<=t?100*n/t:NaN],
 ['perplejidad','perdidaEnNats','×',x=>Math.exp(x)]],
 texto:[
 ['lectura','palabras palabrasPorMinuto','min',(n,v)=>n/v],
 ['guion','minutos palabrasPorMinuto','palabras',(m,v)=>Math.floor(m*v)],
 ['paginas','palabras palabrasPorPagina','páginas',MathCeilDiv32],
 ['fragmentos','tokens bloque solape','fragmentos',(n,b,s)=>s<b?1+Math.max(0,Math.ceil((n-b)/(b-s))):NaN],
 ['estimar','caracteres caracteresPorToken','tokens aprox.',MathCeilDiv32],
 ['subtitulos','caracteres segundos','caracteres/s',(n,t)=>n/t],
 ['lineas','caracteres anchoCaracteres','líneas mín.',MathCeilDiv32],
 ['vocabulario','palabrasDistintas palabras','ratio',(u,n)=>u<=n?u/n:NaN],
 ['compresion','bytesOriginal bytesFinal','×',(a,b)=>a/b],
 ['utf8','caracteres','bytes máx.',n=>4*n]],
 gpu:[
 ['textura','ancho alto bytesPorPixel','MiB',(w,h,b)=>w*h*b/1048576],
 ['mips','ladoPotenciaDeDos','niveles',w=>Number.isInteger(Math.log2(w))&&w>=1?1+Math.log2(w):NaN],
 ['vertices','cantidad bytesPorVertice','MiB',(n,b)=>n*b/1048576],
 ['indices','triangulos bytesPorIndice','MiB',(n,b)=>3*n*b/1048576],
 ['relleno','ancho alto fps sobrepintado','Gpx/s',(w,h,f,o)=>w*h*f*o/1e9],
 ['muestras','ancho alto msaa','muestras',(w,h,m)=>w*h*m],
 ['bloques','ancho alto ladoBloque bytesBloque','bytes',(w,h,s,b)=>Math.ceil(w/s)*Math.ceil(h/s)*b],
 ['bus','GbpsPorPin anchoBits','GB/s',(g,b)=>g*b/8],
 ['instancias','objetos objetosPorLlamada','llamadas',MathCeilDiv32],
 ['sombreado','milisegundos megapixeles','ns/px',(t,p)=>t/p]],
 tiempo:[
 ['fps','msPorCuadro','fps',m=>1000/m],
 ['cuadro','fps','ms',f=>1000/f],
 ['ticks','segundos hz','ticks',(t,h)=>Math.floor(t*h)],
 ['intervalo','hz','s',h=>1/h],
 ['carga','trabajoMs presupuestoMs','%',(t,b)=>100*t/b],
 ['margen','fps trabajoMs','ms',(f,t)=>1000/f-t],
 ['promedio','tiempoTotalMs eventos','ms/evento',(t,n)=>t/n],
 ['aceleracion','tiempoAntes tiempoDespues','×',(a,b)=>a/b],
 ['ahorro','antes despues','%',(a,b)=>100*(1-b/a)],
 ['turnos','tareas segundosPorTarea','min',(n,s)=>n*s/60]],
 geometria:[
 ['circulo','radio','m²',r=>Math.PI*r*r],
 ['perimetro','radio','m',r=>2*Math.PI*r],
 ['esfera','radio','m³',r=>4*Math.PI*r**3/3],
 ['caja','ancho alto fondo','m³',(w,h,d)=>w*h*d],
 ['cilindro','radio altura','m³',(r,h)=>Math.PI*r*r*h],
 ['diagonal','ancho alto','m',(x,y)=>Math.hypot(x,y)],
 ['distancia','deltaX deltaY deltaZ','m',(x,y,z)=>Math.hypot(x,y,z)],
 ['triangulo','base altura','m²',(b,h)=>b*h/2],
 ['pendiente','desnivel avance','°',(y,x)=>Math.atan2(y,x)*180/Math.PI],
 ['rejilla','columnas filas','triángulos',(x,y)=>x>=2&&y>=2?2*(x-1)*(y-1):NaN]],
 motor:[
 ['escala','ancho alto escala','px',(w,h,k)=>Math.round(w*k)*Math.round(h*k)],
 ['resolucion','pxObjetivo pxOriginal','escala', (a,b)=>Math.sqrt(a/b)],
 ['fov','verticalGrados aspecto','° horizontal',(v,a)=>v<180?360/Math.PI*Math.atan(a*Math.tan(v*Math.PI/360)):NaN],
 ['focal','sensorMm fovGrados','mm',(s,v)=>v<180?s/(2*Math.tan(v*Math.PI/360)):NaN],
 ['proyeccion','alturaM distanciaM focalPx','px',(h,d,f)=>h*f/d],
 ['camara','velocidadMps fps','m/cuadro',(v,f)=>v/f],
 ['giro','radPorSegundo segundos','°',(v,t)=>v*t*180/Math.PI],
 ['mapa','radioDeCeldas','celdas cuadradas',n=>(2*n+1)**2],
 ['lod','distancia referencia','nivel relativo', (d,r)=>Math.floor(Math.log2(d/r))],
 ['colisiones','objetos','pares máx.',n=>n>=1?n*(n-1)/2:NaN]],
 audio:[
 ['pulso','bpm','ms',b=>60000/b],
 ['compases','bpm pulsosPorCompas cantidad','s',(b,p,n)=>60*p*n/b],
 ['tempo','pulsos segundos','bpm',(n,s)=>60*n/s],
 ['pcm','hz bits canales segundos','MiB',(h,b,c,s)=>h*b*c*s/8388608],
 ['buffer','muestras hz','ms',(m,h)=>1000*m/h],
 ['nota','midi','Hz',m=>440*2**((m-69)/12)],
 ['afinacion','hzObjetivo hzActual','cents',(a,b)=>1200*Math.log2(a/b)],
 ['amplitud','razonLineal','dB',a=>20*Math.log10(a)],
 ['fft','hz muestras','Hz/bin',(h,n)=>h/n],
 ['eco','distanciaM velocidadSonido','ms',(d,v)=>2000*d/v]],
 fisica:[
 ['caida','alturaM gravedad','s',(h,g)=>Math.sqrt(2*h/g)],
 ['salto','velocidadVertical gravedad','m',(v,g)=>v*v/(2*g)],
 ['frenado','velocidadMps desaceleracion','m',(v,a)=>v*v/(2*a)],
 ['energia','kg velocidadMps','J',(m,v)=>m*v*v/2],
 ['fuerza','kg aceleracion','N',(m,a)=>m*a],
 ['impulso','fuerzaN segundos','N·s',(f,t)=>f*t],
 ['potencia','julios segundos','W',(e,t)=>e/t],
 ['centripeta','velocidadMps radio','m/s²',(v,r)=>v*v/r],
 ['muelle','rigidezNporM masaKg','Hz',(k,m)=>Math.sqrt(k/m)/(2*Math.PI)],
 ['arrastre','densidad coeficiente area velocidad','N',(d,c,a,v)=>0.5*d*c*a*v*v]],
 red:[
 ['descarga','MB Mbps','s',(m,b)=>8*m/b],
 ['ancho','MB segundos','Mbps',(m,s)=>8*m/s],
 ['transferencia','Mbps minutos','GB',(b,m)=>b*m*60/8000],
 ['ping','idaMs vueltaMs','ms',(a,b)=>a+b],
 ['cola','bytes Mbps','ms',(n,b)=>n*8/(1000*b)],
 ['paquetes','bytes cargaUtilBytes','paquetes',MathCeilDiv32],
 ['perdida','perdidos enviados','%',(p,n)=>p<=n?p*100/n:NaN],
 ['jugadores','Mbps kbitPorJugador','jugadores máx.',(m,k)=>Math.floor(m*1000/k)],
 ['latencia','redMs servidorMs renderMs','ms',(a,b,c)=>a+b+c],
 ['peticiones','usuarios consultasPorMinuto','solicitudes/s',(n,c)=>n*c/60]],
 video:[
 ['duracion','cuadros fps','s',(n,f)=>n/f],
 ['fotogramas','segundos fps','cuadros',(s,f)=>Math.round(s*f)],
 ['aspecto','ancho alto','relación',(w,h)=>w/h],
 ['altura','ancho aspecto','px',(w,a)=>Math.round(w/a)],
 ['bitrate','videoKbps audioKbps','Mbps',(v,a)=>(v+a)/1000],
 ['grabacion','videoKbps audioKbps minutos','MB',(v,a,m)=>(v+a)*m*60/8000],
 ['keyframes','fps intervaloSegundos','cuadros',(f,t)=>Math.round(f*t)],
 ['obturador','fps angulo','ms',(f,a)=>a<=360?1000*a/(360*f):NaN],
 ['bpp','Mbps ancho alto fps','bits/px',(b,w,h,f)=>1e6*b/(w*h*f)],
 ['pixeles','ancho alto','MP',(w,h)=>w*h/1e6]]
}
function MathCeilDiv32(a,b){return Math.ceil(a/b)}
// Solo se recuerda la última operación válida en el panel actual.
const contextoCalculo32=new WeakMap()
function herramientaLocal32(texto,lista){
 const [cmd,n,...args]=texto.toLowerCase().split(/\s+/)
 const p=perfilesLocal32.get(cmd.slice(1))
 if(cmd!=='/32'&&(!cmd.startsWith('/')||!p))return null
 if(cmd==='/fusion32'||n==='fusion'){
  const valores=cmd==='/fusion32'?[n,...args]:args
  const uso='Uso · /fusion32 mediaMs p95Ms · Ejemplo /fusion32 20 45. Mide desde Rattle32 en el teléfono del juego.'
  if(valores.length!==2||valores.some(x=>!/^\d{1,6}([.,]\d{1,4})?$/.test(x)))return uso
  const [media,lento]=valores.map(x=>Number(x.replace(',','.')))
  if(media<.01||lento<.01)return uso
  const consejo=lento>33.34||media>33.34?'Supera el presupuesto de 30 fps. Reduce resolución o reflejos y vuelve a medir.':
   lento>16.67||media>16.67?'Prueba limitar a 30 fps para estabilizar los intervalos.':'Dentro del presupuesto de 60 fps en media y P95.'
  return 'Local · Fusión32 · '+Math.round(1000/media)+' fps de navegador · P95 '+lento+' ms. '+consejo+' No mide la GPU directamente.'
 }
 if(n==='olvidar'){
  contextoCalculo32.delete(lista)
  return 'Último cálculo olvidado.'
 }
 if(n==='y'){
  const previo=contextoCalculo32.get(lista)
  if(!previo)return 'Primero haz un cálculo, por ejemplo /32 fps 20.'
  const indice=previo.campos.indexOf(args[0])
  if(indice<0||args.length!==2)return 'Uso · /32 y parámetro valor. Parámetros · '+previo.campos.join(', ')
  const nuevos=previo.args.slice()
  nuevos[indice]=args[1]
  return herramientaLocal32('/32 '+previo.nombre+' '+nuevos.join(' '),lista)
 }
 const tema=n||p, pref='Local · '
 if(Object.prototype.hasOwnProperty.call(calculosLocal32,tema))return pref+tema+' · '+calculosLocal32[tema].map(x=>x[0]).join(', ')+'. Escribe /32 y el nombre para ver los argumentos.'
 for(const grupo of Object.values(calculosLocal32)){
  const op=grupo.find(x=>x[0]===n)
  if(!op)continue
  const [,firma,unidad,fn]=op,uso='Uso · /32 '+n+' '+firma+' (valores positivos)'
  if(args.length!==fn.length||args.some(x=>!/^\d{1,15}([.,]\d{1,12})?$/.test(x)))return uso
  const valores=args.map(x=>Number(x.replace(',','.')))
  if(valores.some(x=>x<=0))return uso
  const v=fn(...valores)
  if(!Number.isFinite(v)||Math.abs(v)>Number.MAX_SAFE_INTEGER)return uso
  if(lista&&typeof lista==='object')contextoCalculo32.set(lista,{nombre:n,campos:firma.toLowerCase().split(' '),args})
  return pref+n+' · '+String(Number(v.toPrecision(10))).replace('.',',')+' '+unidad
 }
 return pref+'100 cálculos. Temas · '+Object.keys(calculosLocal32).join(', ')+'. Prueba /32 pesos 7 4 y luego /32 y bits 8. Usa /32 olvidar para quitar el contexto.'
}
function consultaDot32(texto,lista){
 if(texto.startsWith('/')){
  const resultado=herramientaLocal32(texto,lista)
  if(resultado!==null)return resultado
 }
 if(esDiagnosticoDot32(texto))return /\s/.test(texto)?'Prueba /diagnostico sin argumentos.':diagnosticoDot32()
 const m=/^\/(buscar|calcular)(?:\s+(.+))?$/i.exec(texto)
 if(!m)return null
 const q=(m[2]||'').trim()
 if(m[1].toLowerCase()==='calcular'){
  const v=/^[\d(.,-]/.test(q)?cuenta(q):null
  return v===null?'Prueba /calcular 12 dividido por 3':'Resultado · '+String(v).replace('.',',')
 }
 if(!q)return 'Prueba /buscar concierto'
 const pendientes=[],terminadas=[]
 for(const li of lista.children){
  const grupo=li.querySelector('input').checked?terminadas:pendientes
  grupo.push([li.querySelector('label').textContent,li.dataset.id])
 }
 const base=pendientes.concat(terminadas)
 const encontrado=busca(q,base)
 if(!encontrado)return 'Sin coincidencias. Prueba otra palabra.'
 const [nombre,id]=encontrado
 const hecha=Array.from(lista.children).find(li=>li.dataset.id===id).querySelector('input').checked
 return id+'. '+nombre+(hecha?' · Completada':' · Pendiente')
}
function montarHerramientas32(){
 const bancoUrl32=new URL('./juego/fluidez32.mjs',document.currentScript.src).href
 panel.querySelector('b').insertAdjacentHTML('afterend',`
 <style>
 #panel>nav#barra32:not(#controlIA32){display:flex;gap:5px;margin:0;flex-wrap:nowrap}
 #barra32 button{flex:1;padding:6px 3px;font-size:13px;min-height:44px;background:#161e30;border:1px solid #303a4d}
 #barra32 button:first-child{flex:1.5;color:var(--c)}
 #barra32 button[aria-expanded=true]{border-color:var(--c)}
 #panel #hilo32{min-height:64px}
 #panel #controlIA32{margin:0}
 #panel #form{margin:5px 0}
 #nuevo32{box-sizing:border-box;width:min(440px,94vw);max-height:88vh;max-height:88dvh;background:#111929;color:white;border:1px solid #3c4b65;border-radius:20px;padding:16px;overflow:auto;overflow-wrap:anywhere}
 #nuevo32::backdrop{background:#030610bd}
 #util32 header,#util32 li{display:flex;align-items:center;gap:8px}
 #nuevo32 h2,#util32 h2{font-size:18px;margin:0;flex:1}
 #util32 [hidden]{display:none}
 #nuevo32 button,#util32 button{min-height:44px}
 #util32 textarea{box-sizing:border-box;width:100%;background:#090e1b;color:white;padding:12px;border:1px solid #495975;border-radius:12px;font:16px monospace}
 #util32 ul{list-style:none;padding:0}
 #util32 li{border-bottom:1px solid #293348;padding:5px 0}
 #util32 label{flex:1;display:flex;align-items:center;min-height:44px;gap:8px;min-width:0}
 #util32 label input{flex:none;width:20px;height:20px;accent-color:var(--c)}
 #util32 label:has(:checked){text-decoration:line-through;color:#abb6cd}
 #nuevo32 button[data-primary],#util32 button[data-primary]{background:var(--c);color:#081225;font-weight:600}
 @media(max-width:420px),(max-height:540px){#panel{padding:10px;gap:4px}#panel #controlIA32 button{padding:6px;font-size:13px}}
 #panel>nav#barra32 button{min-height:44px}
 #panel>nav#barra32 button+button{margin-left:4px}
 #panel.conVista32>:not(#barra32):not(#util32):not(#nuevo32){display:none!important}
 #util32:not([hidden]){flex:1 0 240px;min-height:0;display:flex;flex-direction:column;overflow:auto;overflow-wrap:anywhere;padding:10px 12px;background:#111929;border-radius:18px;margin-top:6px}
 #util32.dotAbierto{background:radial-gradient(ellipse at 50% 0,#382742,transparent 55%),#15131e}
 #util32 header{flex:none}
 #util32 h2{font-size:15px;color:#dbd4e6}
 #salir32{background:#ffffff10;font-size:13px}
 #tareas32:not([hidden]){display:flex;flex-direction:column;flex:1;min-height:0;text-align:center}
 #tareas32>small{font-size:12px;margin-top:3px}
 #alta32{flex:none}
 #alta32 button{flex:none}
 #tareas32>strong{margin-top:2px}
 @media(max-height:460px){
  #panel.conVista32 #util32{padding:4px 10px;flex-basis:185px}
  #tareas32 #flor32,#tareas32>strong,#tareas32>small:last-child{display:none}
  #tareas32 #alta32{margin:4px 0}
  #tareas32 #dialogo32{margin-top:2px}
 }
 #pendientes32 label{overflow-wrap:anywhere}
 @media(min-width:740px){
  #panel{--rail32:clamp(174px,21vw,238px);--margen32:max(22px,calc((100vw - var(--rail32) - 790px) / 2));max-width:none;padding:20px var(--margen32) 20px calc(var(--rail32) + var(--margen32))}
  #panel>nav#barra32:not(#controlIA32){position:fixed;left:0;top:0;bottom:0;box-sizing:border-box;width:var(--rail32);padding:25px 12px;flex-direction:column;background:#0f1422;border-right:1px solid #ffffff14;overflow:auto}
  #barra32:before{content:"ChatGPT32";font-weight:650;letter-spacing:.2px;padding:0 12px 22px;font-size:16px}
  #panel>nav#barra32 button{flex:none;margin:0 0 4px;text-align:left;border:0;background:transparent;padding:10px 12px;color:#e1e6f2;font-size:14px}
  #panel>nav#barra32 button+button{margin-left:0}
  #panel>nav#barra32 button[aria-expanded=true]{background:#222e44;color:var(--c)}
  #panel>nav#barra32 button:before{display:inline-block;width:25px;color:var(--c)}
  #crear32:before{content:"＋"}
  #dot32:before{content:"✿"}
  #ada32:before{content:"{}"}
  #util32:not([hidden]){padding:16px 22px;margin:0}
  #tareas32 #alta32{margin:12px 0 6px}
  #intercambio32 p{max-width:76%}
  #panel #json32{min-height:220px}
 }
 #flor32{flex:none;margin:6px auto 12px;width:22px;height:22px;background:#ffeadb;border-radius:50%;box-shadow:0 -8px #ffeadb,8px -3px #ffeadb,5px 7px #ffeadb,-5px 7px #ffeadb,-8px -3px #ffeadb,0 0 25px #f9adad66}
 #flor32 span{display:block;width:3px;height:6px;border-radius:3px;background:#41294e;transform:translate(6px,8px);box-shadow:7px 0 #41294e}
 #dialogo32{overflow:auto;flex:1 1 0;text-align:left;min-height:48px;margin-top:10px;overscroll-behavior:contain}
 #dialogo32,#hilo32{scrollbar-color:#655974 transparent;scrollbar-width:thin;padding-right:5px}
 #dialogo32::-webkit-scrollbar,#hilo32::-webkit-scrollbar{width:6px}
 #dialogo32::-webkit-scrollbar-thumb,#hilo32::-webkit-scrollbar-thumb{background:#655974;border-radius:6px}
 #util32 #pendientes32 li:before{margin-right:6px}
 #util32 #pendientes32 input{margin-right:8px}
 #intercambio32 p{max-width:88%;width:fit-content;margin:9px 0;padding:9px 13px;background:#30283e;border-radius:15px 15px 15px 4px}
 #intercambio32 p.yo{margin-left:auto;background:#ffe4d6;color:#311d32;border-radius:15px 15px 4px 15px}
 #alta32{background:#292433;border-radius:24px;padding:4px;flex-wrap:nowrap}
 #alta32 input{background:transparent;padding-left:14px}
 #util32 #alta32 button{border-radius:50%;width:44px;background:#ffe4d6;padding:0;position:relative}
 #alta32 button:before,#alta32 button:after{position:absolute;content:"";left:50%;top:50%}
 #alta32 button:before{width:2px;height:16px;background:#322537;transform:translate(-50%,-50%)}
 #alta32 button:after{width:10px;height:10px;border-top:2px solid #322537;border-left:2px solid #322537;transform:translate(-50%,-50%) rotate(45deg)}
 #alta32 input:focus{outline:0}
 #alta32:focus-within{box-shadow:0 0 0 2px #ba9dc3}
 #panel #barra32 button:focus{outline-offset:-3px}
 #nuevo32{color:#fff;font-family:inherit}
 #panel button:focus{outline:2px solid var(--c)}
 #panel button:focus:not(:focus-visible){outline:none}
 #util32 #pendientes32{margin:0;list-style:none}
 #pendientes32 li:before{content:attr(data-id);color:#99f1eb;font-variant-numeric:tabular-nums}
 #panel.conVista32{background:#201933}
 #util32.dotAbierto{background:radial-gradient(ellipse at 50% 0,#594180,transparent 68%),linear-gradient(155deg,#31254f,#271d3c);border:1px solid #d5c2ff27;border-radius:20px}
 #util32.dotAbierto header{padding-bottom:6px}
 #util32.dotAbierto #flor32{background:#fff7cf;filter:drop-shadow(0 3px 10px #bdc6ff70)}
 #intercambio32 p{background:#ffffff12;white-space:pre-wrap;line-height:1.42}
 #intercambio32 p.yo,#util32 #alta32 button{background:#9cebe4;color:#1b2340}
 #alta32{background:#fff1ff18;border:1px solid #f7eaff42}
 #alta32 input::placeholder{color:#d7cce8}
 #tareas32 #total32{font-size:13px;color:#e0d6f4}
 #util32 #pendientes32 li{padding:4px 10px;margin:5px 0;background:#ffffff0d;border:1px solid #ffffff14;border-radius:14px}
 #util32 #pendientes32 li[hidden]{display:none}
 #pendientes32 li.lista32 label{color:#c4b8d9;text-decoration:line-through}
 #util32 #pendientes32 button,#util32 #filtro32{background:#ffffff10;color:#f6edff;font-size:13px;padding:6px 10px}
 #util32 #filtro32[aria-pressed=true]{background:#9cebe4;color:#1c2140}
 #resumen32{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:8px 0 2px}
 #vacio32{color:#e3d7ef;font-size:14px}
 @media(min-width:740px){
  #panel.conVista32>nav#barra32:not(#controlIA32){background:linear-gradient(#38295b,#2d2349)}
  #panel.conVista32 #barra32 button[aria-expanded=true]{background:#ffffff20;color:#a7f6ee}
 }
 #panel #util32.herramienta32{background:linear-gradient(155deg,#30214f,#49336a 58%,#33254d);border-radius:20px;display:block}
 #panel #util32.herramienta32[hidden]{display:none}
 #skyPanel32,#editor32{margin:18px auto;max-width:640px}
 #skyPanel32 h3{font-size:clamp(21px,4vw,32px);letter-spacing:-.6px;margin:12px 0 20px}
 .insignia32{color:#a2f2eb;font-weight:700;letter-spacing:2px;font-size:12px;margin:14px 0}
 #skyPanel32 small,#editor32 small{display:block;color:#ede3f9;margin:10px 0}
 #util32.herramienta32 p{color:#e8def9;font-size:14px;line-height:1.45}
 #skyPanel32 button,#editor32 button{font-size:14px;background:#ffffff16;border:1px solid #ffffff1f}
 #panel .herramienta32 button[data-primary],#obj32{background:#a4f4e7;color:#211536}
 #orden32,.botones32,#atajos32{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}
 #util32 #orden32{display:flex;gap:8px}
 #orden32 input{background:#241b3d;min-height:44px;box-sizing:border-box;flex:1 1 150px}
 #atajos32 button{border-radius:20px;padding:6px 13px}
 #banco32:focus{outline:none}
 #util32 #probarDot32{margin:6px auto;color:#aaf4e7;border:1px solid #aaf4e748;background:#15132c80;font-size:14px}
 #util32 #volverSky32{margin:10px 0}
 #preview32{background:#ffffff0e;padding:16px;border-left:3px solid #98ece7;border-radius:0 10px 10px 0}
 #panel #editor32 #json32{min-height:94px;background:#1b1532}
 #visor32{background:linear-gradient(#17122e,#261e43);border-radius:16px;padding:10px}
 #malla32{display:block;width:100%;height:auto}
 #util32 #visor32 #giro32{width:78%;padding:0;accent-color:#96efe5}
 #obj32{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:14px;font-size:14px;text-decoration:none}
 @media(min-width:740px){#sky32:before{content:"⌘"}}
 @media(max-width:739px){#panel>nav#barra32 button{margin:0;font-size:12px;padding:4px 1px;white-space:nowrap}}
 @media(min-width:590px) and (max-height:480px){
  #editor32{margin:5px auto}
  #editor32 .insignia32{display:none}
  #visor32:not([hidden]){display:grid;grid-template-columns:minmax(0,1fr) 155px;column-gap:8px;align-items:center}
  #malla32{grid-row:1 / span 3;align-self:center;max-width:80vh;justify-self:center}
  #util32 #visor32 #giro32{width:65%}
  #visor32 #datos32{margin:3px 0}
  #obj32{justify-content:center}
 }
 #panel{--c:#ff9ecb;background:radial-gradient(ellipse at 50% 30%,#261832,transparent 62%),#100e19}
 #panel>b{color:var(--c)}
 #panel #barra32 button[aria-expanded=true],#panel #barra32 button:focus-visible{border-color:var(--c);color:#ffd4e8;background:#45243f}
 #panel #send,#panel #alta32 button,#panel .herramienta32 button[data-primary]{background:#ffa4ce;color:#261126}
 #panel #util32:not([hidden]){background:linear-gradient(160deg,#33213e,#191527 60%);border:1px solid #ffffff18}
 #util32 .insignia32,#panel #probarDot32{color:#ffb2d5}
 #panel #orden32,#panel #atajos32,#panel .botones32{margin:10px -3px;align-items:center}
 #panel #orden32>*,#panel #atajos32>*,#panel .botones32>*{margin:3px}
 #panel #util32 input:not([type=checkbox]):not([type=range]),#panel #util32 textarea{min-width:0;border-radius:14px;outline-color:var(--c)}
 #panel #util32 button:focus-visible,#panel #inicio32 button:focus-visible{outline:2px solid var(--c);outline-offset:-3px}
 #panel #hilo32:empty,#inicio32{display:none}
 #hilo32:empty+#inicio32{display:flex;flex:1 1 0;min-height:0;overflow:auto}
 #inicio32>div{width:100%;max-width:490px;margin:auto;padding:8px 2px;text-align:center;box-sizing:border-box}
 #inicio32 svg{width:70px;height:70px;display:block;margin:auto}
 #inicio32 h2{margin:8px 0 16px;font-size:clamp(21px,4vw,30px);letter-spacing:-.6px}
 #panel #inicio32 button{display:flex;align-items:center;box-sizing:border-box;min-height:48px;width:100%;margin:7px 0;padding:11px 13px;text-align:left;background:#ffffff08;border:1px solid #ffffff20;color:#faf5ff;font-size:14px}
 #panel #inicio32 button:hover{background:#ff99cc19}
 #inicio32 span{flex:1}
 #inicio32 em{font-size:12px;color:#ffb2d5;font-style:normal}
 #inicio32 button:after{content:'›';color:#ffb2d5;margin-left:12px;font-size:20px}
 #panel #form input{border:1px solid #ffffff24;background:#231f31}
 #panel #controlIA32 button{min-height:44px}
 @media(max-height:560px){#inicio32 svg,#inicio32 h2{display:none}#inicio32>div{padding:0}#panel #inicio32 button{margin:3px 0;padding:5px 10px;min-height:44px}}
 @media(max-height:390px){#hilo32:empty+#inicio32{display:none}}
 </style>
 <nav id="barra32" aria-label="Herramientas del chat">
 <button id="crear32" aria-haspopup="dialog" aria-controls="nuevo32">Chat nuevo</button><button id="dot32">Tu Dot</button><button id="sky32">SkyDev</button><button id="ada32">Ada</button>
 </nav>
 <dialog id="nuevo32" aria-labelledby="nuevoTitulo32">
 <h2 id="nuevoTitulo32">¿Iniciar un chat nuevo?</h2>
 <p>Se detendrá la respuesta y se borrarán el chat y el borrador actuales. Se conservarán las tareas de Dot y el texto de Ada en esta pestaña.</p>
 <button id="cancelar32" autofocus>Cancelar</button> <button id="confirmar32" data-primary>Iniciar chat vacío</button></dialog>
 <div id="util32" role="region" aria-labelledby="titulo32" hidden>
 <header><h2 id="titulo32"></h2><button id="salir32">Volver al chat</button></header>
 <div id="tareas32" hidden>
 <div id="flor32" aria-hidden="true"><span></span></div>
 <strong>Dot</strong>
 <div id="dialogo32"><button type="button" id="probarDot32">Probar Motor 32 con SkyDev</button><div id="intercambio32" role="log" aria-label="Mensajes de tareas"></div>
 <div id="resumen32" hidden><small id="total32" role="status"></small><button id="filtro32" type="button" aria-pressed="false">Solo pendientes</button></div>
 <ul id="pendientes32" aria-label="Tareas"></ul>
 <p id="vacio32" hidden>Todo listo. Desactiva el filtro para revisar las completadas.</p></div>
 <form id="alta32"><input id="tarea32" autocomplete="off" aria-label="Mensaje para Dot" placeholder="Escribe una tarea…" maxlength="150" required><button aria-label="Enviar a Dot" data-primary></button></form>
 <small>Se borra al recargar. Escribe /ayuda para ver los comandos.</small></div>
 <div id="skyPanel32" hidden>
 <div id="informeSky32" hidden><div id="banco32" tabindex="-1"></div>
 <button id="volverSky32" type="button">Volver a SkyDev</button></div>
 <div id="mandosSky32">
 <div class="insignia32">SKYDEV  /  32</div>
 <h3>¿Qué quieres hacer?</h3>
 <form id="orden32"><input id="accion32" aria-label="Acción local" autocomplete="off" maxlength="100" placeholder="Abrir Ada"><button data-primary>Revisar</button></form>
 <div id="atajos32"></div>
 <p id="preview32" role="status">Elige una acción para revisar su alcance.</p>
 <button id="aplicar32" type="button" data-primary disabled>Confirmar acción</button>
 <small>Solo en esta pestaña. Sin acceso al escritorio ni a tus archivos.</small></div>
 </div>
 <div id="editor32" hidden>
 <div class="insignia32">ADA  /  GEOMETRÍA LOCAL</div>
 <div id="visor32" hidden><canvas id="malla32" width="720" height="368" aria-label="Vista de la malla de alturas"></canvas>
 <label>Giro <input id="giro32" type="range" min="0" max="360" value="32" aria-label="Girar malla"></label>
 <small id="datos32" role="status"></small><a id="obj32" download="Ada32.obj">Guardar OBJ ↓</a></div>
 <div class="botones32"><button id="demo32">Ver relieve de ejemplo</button><button id="generar32" data-primary>Crear malla</button><button type="button" id="probarAda32">Probar Motor 32</button></div>
 <p>Matriz de alturas en JSON · 2 a 64 filas y columnas. Usa null para dejar huecos y «salto» para separar bordes.</p>
 <textarea id="json32" aria-label="JSON para revisar" rows="4" maxlength="16000" spellcheck="false" placeholder='{"alturas":[[0,1],[1,2]],"salto":1}'></textarea>
 <nav class="botones32"><button id="revisar32">Validar JSON</button><button id="limpiar32">Limpiar</button></nav>
 <small id="resultado32" role="status"></small><small>Datos locales. El contenido se pierde al recargar.</small></div>
 </div>`)
 $('hilo32').insertAdjacentHTML('afterend',`<div id="inicio32"><div>
<svg aria-hidden="true" viewBox="0 0 80 80" fill="none" stroke="#ffa4ce" stroke-width="2">
 <circle cx="40" cy="40" r="26" fill="#3c2142"/><ellipse cx="40" cy="40" rx="38" ry="11" transform="rotate(-25 40 40)"/>
 <rect x="24" y="30" width="32" height="20" rx="10" fill="#170f22"/>
 <path d="M34 38v4m12-4v4" stroke-width="4" stroke-linecap="round"/><circle cx="66" cy="15" r="3" fill="#ffa4ce"/>
</svg>
<h2>¿Qué quieres crear?</h2>
<button id="inicioDot32" type="button"><span>Explorar 100 cálculos</span><em>Dot32</em></button>
<button id="inicioSky32" type="button"><span>Probar Motor 32</span><em>SkyDev</em></button>
<button id="inicioAda32" type="button"><span>Ver un relieve 3D</span><em>Ada</em></button>
</div></div>
`)
 $('inicioDot32').onclick=()=>{
  cambiar('dot32')
  decir(consultaDot32('/32',lista))
 }
 $('inicioSky32').onclick=()=>{if(entradaSky.value.trim())cambiar('sky32');else $('probarDot32').click()}
 $('inicioAda32').onclick=()=>{cambiar('ada32');ejemplo()}
 const vista=$('util32'),nuevo=$('nuevo32')
 const opciones=[['dot32','tareas32','Tu Dot · Local','tarea32'],['sky32','skyPanel32','SkyDev · Local','accion32'],['ada32','editor32','Ada · 3D y JSON','json32']]
 function cambiar(id){
  if(id&&vista.hidden){
   // El chat deja de estar visible aunque la pestaña siga activa.
   const estado=control32.estado()
   if(estado.ocupado)control32.pausar()
   else if(estado.puedePausar)control32.detener()
   window.speechSynthesis?.cancel()
  }
  panel.classList.toggle('conVista32',!!id)
  vista.hidden=!id
  vista.classList.toggle('dotAbierto',id==='dot32')
  vista.classList.toggle('herramienta32',id==='sky32'||id==='ada32')
  vista.scrollTop=0
  cerrarBanco32()
  if(id==='sky32')entradaSky.oninput()
  let destino='q'
  for(const [boton,zona,titulo,foco] of opciones){
   const activa=id===boton
   $(boton).setAttribute('aria-expanded',String(activa))
   $(zona).hidden=!activa
   if(activa){$('titulo32').textContent=titulo;destino=foco}
  }
  $(destino).focus()
 }
 for(const [id,zona] of opciones){
  const btn=$(id)
  btn.setAttribute('aria-controls',zona)
  btn.setAttribute('aria-expanded','false')
  btn.onclick=()=>cambiar($(zona).hidden?id:null)
 }
 $('salir32').onclick=()=>cambiar(null)
 panel.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.isComposing&&!nuevo.open&&!vista.hidden){
   e.preventDefault();cambiar(null)
  }
 })
 $('crear32').onclick=()=>{
  nuevo.showModal()
  $('cancelar32').focus()
 }
 $('cancelar32').onclick=()=>nuevo.close()
 $('confirmar32').onclick=()=>{
  borrarConversacion32()
  $('q').value='';$('msg').textContent='¿En qué te ayudo?'
  nuevo.close()
  cambiar(null)
 }
 const lista=$('pendientes32'),campo=$('tarea32')
 function decir(texto,yo=false){
  const hilo=$('intercambio32'),p=document.createElement('p')
  p.textContent=texto;p.className=yo?'yo':'dot'
  hilo.append(p)
  if(yo)$('stopIA32').disabled=false
  while(hilo.childElementCount>12)hilo.firstElementChild.remove()
  $('dialogo32').scrollTop=$('dialogo32').scrollHeight
 }
 decir('Escribe una tarea, busca con /buscar o calcula con /calcular. Usa /32 para 100 cálculos locales, /diagnostico o /ayuda.')
 // La numeración de los comandos se conserva al borrar o filtrar filas.
 let siguiente=1,soloPendientes=false
 const filtro=$('filtro32')
 filtro.onclick=()=>{soloPendientes=!soloPendientes;contar()}
 function contar(){
  const n=lista.childElementCount
  if(!n)soloPendientes=false
  $('resumen32').hidden=!n
  filtro.setAttribute('aria-pressed',String(soloPendientes))
  let hechas=0
  for(const fila of lista.children){
   const hecha=fila.querySelector('input').checked
   if(hecha)hechas++
   fila.classList.toggle('lista32',hecha)
   fila.hidden=soloPendientes&&hecha
  }
  $('vacio32').hidden=!soloPendientes||hechas!==n
  $('total32').textContent=hechas+' de '+n+' completadas'
 }
 $('alta32').onsubmit=e=>{
  e.preventDefault()
  const texto=campo.value.trim()
  if(!texto)return
  campo.value=''
  decir(texto,true)
  if(texto.startsWith('/')){
   const orden=texto.toLowerCase(),m=/^\/(hecha|reabrir) +([1-9][0-9]*)$/.exec(orden)
   const respuesta=consultaDot32(texto,lista)
   if(respuesta!==null)decir(respuesta)
   else if(orden==='/ayuda')decir('Atajos locales · /fusion32, /rattle32, /skydive32, /qwen32, /claude32, /deepseek32. Escribe una tarea o usa /32, /diagnostico, /buscar concierto, /calcular 12 por 3, /pendientes, /hecha 1 o /reabrir 1. Cada tarea conserva su número hasta que la quites.')
   else if(orden==='/pendientes'){
    const items=Array.from(lista.children,li=>li.querySelector('input').checked?'':li.dataset.id+'. '+li.querySelector('label').textContent).filter(Boolean)
    decir(items.length?items.slice(0,5).join('\n')+(items.length>5?'\nY otras '+(items.length-5)+'.':''):'No tienes pendientes.')
   }else if(m){
    const li=lista.querySelector('li[data-id="'+m[2]+'"]')
    if(!li)decir('No encuentro ese número en la lista.')
    else{
     li.querySelector('input').checked=m[1]==='hecha'
     contar();decir((m[1]==='hecha'?'Completada · ':'Reabierta · ')+li.querySelector('label').textContent)
    }
   }else decir('Comando desconocido. Prueba /ayuda.')
   campo.focus();return
  }
  const li=document.createElement('li'),label=document.createElement('label'),check=document.createElement('input'),borrar=document.createElement('button')
  li.dataset.id=String(siguiente++)
  check.type='checkbox'
  check.setAttribute('aria-label','Tarea '+li.dataset.id+' · '+texto)
  check.onchange=()=>{contar();if(li.hidden)filtro.focus()}
  label.append(check,texto)
  borrar.textContent='Quitar';borrar.setAttribute('aria-label','Quitar '+texto)
  borrar.onclick=()=>{li.remove();contar();decir('Tarea quitada.');campo.focus()}
  li.append(label,borrar);lista.append(li);contar();decir('Tarea '+li.dataset.id+' añadida.');campo.focus()
 }
 const json=$('json32'),resultado=$('resultado32')
 // Acciones internas explícitas. Ninguna orden se evalúa como código.
 const entradaSky=$('accion32'),aplicar=$('aplicar32'),previa=$('preview32')
 let propuesta=null
 const acciones=[
  ['Abrir Ada','Mostrar el editor de geometría sin cambiar tu JSON.',()=>cambiar('ada32')],
  ['Ver relieve','Mostrar el ejemplo 3D de Ada sin modificar tu borrador.',()=>{cambiar('ada32');ejemplo()}],
  ['Abrir Dot','Abrir las tareas locales de esta pestaña.',()=>cambiar('dot32')],
  ['Probar Motor 32','SkyDev comprobará cómo ajusta Ada la resolución en cuatro situaciones de prueba. Dot guardará el resultado en esta pestaña.',abrirBanco32],
  ['Volver al chat','Volver al chat. Una respuesta pausada seguirá en pausa.',()=>cambiar(null)]
 ]
 let revisionBanco=0,ultimoRecibo=''
 function cerrarBanco32(){
  revisionBanco++
  $('informeSky32').hidden=true
  $('mandosSky32').hidden=false
 }
 async function abrirBanco32(){
  const revision=++revisionBanco
  const banco=$('banco32')
  $('mandosSky32').hidden=true
  $('informeSky32').hidden=false
  banco.textContent='Cargando la prueba local…'
  vista.scrollTop=0
  banco.focus({preventScroll:true})
  try{
   const {mostrarFluidez32}=await import(bancoUrl32)
   if(revision!==revisionBanco)return
   banco.textContent=''
   const hostBanco=document.createElement('div')
   banco.append(hostBanco)
   const recibo=mostrarFluidez32(hostBanco)
   const texto='SkyDev · Motor 32 · '+recibo+' con datos de prueba.'
   if(ultimoRecibo!==texto||!Array.from($('intercambio32').children).some(p=>p.textContent===texto)){
    decir(texto);ultimoRecibo=texto
   }
  }catch{
   if(revision===revisionBanco)banco.textContent='No se pudo abrir la prueba de Motor 32. Revisa la conexión al sitio.'
  }
 }
 $('volverSky32').onclick=()=>cambiar('sky32')
 $('probarDot32').onclick=$('probarAda32').onclick=()=>{
  cambiar('sky32')
  entradaSky.value='Probar Motor 32'
  revisarSky()
  aplicar.focus()
 }
 function revisarSky(){
  propuesta=acciones.find(a=>a[0].toLowerCase()===entradaSky.value.trim().toLowerCase())
  aplicar.disabled=!propuesta
  previa.textContent=propuesta?propuesta[1]:'Acción no disponible. Elige uno de los accesos locales.'
 }
 entradaSky.oninput=()=>{propuesta=null;aplicar.disabled=true;previa.textContent='Revisa la nueva acción antes de confirmar.'}
 $('orden32').onsubmit=e=>{e.preventDefault();revisarSky()}
 for(const [nombre] of acciones){
  const boton=document.createElement('button')
  boton.textContent=nombre
  boton.onclick=()=>{entradaSky.value=nombre;revisarSky()}
  $('atajos32').append(boton)
 }
 aplicar.onclick=()=>{
  if(!propuesta||entradaSky.value.trim().toLowerCase()!==propuesta[0].toLowerCase())return
  const ejecutar=propuesta[2]
  entradaSky.value='';entradaSky.oninput();ejecutar()
 }
 const visor=$('visor32'),giro=$('giro32'),enlace=$('obj32')
 let malla=null,enlaceActual='',pintor=null
 function descartar(){
  visor.hidden=true;malla=null
  if(enlaceActual)URL.revokeObjectURL(enlaceActual)
  enlaceActual='';enlace.removeAttribute('href')
 }
 function dibujar(){
  if(!malla)return
  const {xyz,caras,rechazadas}=malla,t=Number(giro.value)*Math.PI/180,c=Math.cos(t),s=Math.sin(t)
  const rot=xyz.map(([x,y,z])=>{
   const d=z*c+x*s
   return [(x*c-z*s)*.70,y*.8-d*.6,d*.8+y*.6]
  })
  const tris=caras.map(([i,j,k])=>{
   const a=rot[i],b=rot[j],d=rot[k],u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],p=d[0]-a[0],q=d[1]-a[1],r=d[2]-a[2]
   const nx=v*r-w*q,ny=w*p-u*r,nz=u*q-v*p
   const l=.23+.76*Math.max(0,(-nx*.5+ny*.75+nz*.43)/Math.hypot(nx,ny,nz))
   const f=Math.min(1,Math.max(0,.47+(xyz[i][1]+xyz[j][1]+xyz[k][1])*1.2))
   return [a,b,d,[l*(.62-.29*f),l*(.35+.65*f),l*(1-.08*f)]]
  })
  if(!pintor)pintor=crearPintor()
  pintor.render(tris)
  $('datos32').textContent=malla.nombre+' · '+caras.length+(caras.length===1?' cara':' caras')+' · '+rechazadas+(rechazadas===1?' omitida · ':' omitidas · ')+pintor.nombre
 }
 function crearPintor(){
  let cv=$('malla32')
  const gl=cv.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true})
  if(gl)try{
   const programa=gl.createProgram()
   function compilar(tipo,src){
    const sh=gl.createShader(tipo);gl.shaderSource(sh,src);gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error()
    gl.attachShader(programa,sh);gl.deleteShader(sh)
   }
   compilar(gl.VERTEX_SHADER,'attribute vec3 pos,col;varying vec3 rgb;void main(){gl_Position=vec4(pos.xy,-pos.z,1.0);rgb=col;}')
   compilar(gl.FRAGMENT_SHADER,'precision mediump float;varying vec3 rgb;void main(){gl_FragColor=vec4(rgb,1.0);}')
   gl.linkProgram(programa);if(!gl.getProgramParameter(programa,gl.LINK_STATUS))throw Error()
   gl.useProgram(programa);gl.enable(gl.DEPTH_TEST)
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
   for(const [n,offset] of [['pos',0],['col',12]]){
    const i=gl.getAttribLocation(programa,n)
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,offset)
   }
   cv.onwebglcontextlost=e=>e.preventDefault()
   cv.onwebglcontextrestored=()=>{pintor=null;dibujar()}
   return {nombre:'WebGL',render(tris){
    const data=new Float32Array(tris.length*18)
    let k=0
    for(const tr of tris)for(let j=0;j<3;j++){data.set(tr[j],k);data.set(tr[3],k+3);k+=6}
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,tris.length*3)
   }}
  }catch{
   const nuevo=cv.cloneNode(false);cv.replaceWith(nuevo);cv=nuevo
  }
  const ctx=cv.getContext('2d')
  if(!ctx)throw Error('No hay un visor compatible.')
  const depth=t=>t[0][2]+t[1][2]+t[2][2]
  return {nombre:'Canvas 2D',render(tris){
   ctx.clearRect(0,0,720,368)
   for(const tr of tris.sort((a,b)=>depth(a)-depth(b))){
    ctx.fillStyle=ctx.strokeStyle='rgb('+tr[3].map(n=>Math.round(255*n)).join(',')+')'
    ctx.beginPath()
    for(let i=0;i<3;i++)ctx.lineTo(360+360*tr[i][0],184-184*tr[i][1])
    ctx.closePath();ctx.fill();ctx.lineWidth=.55;ctx.stroke()
   }
  }}
 }
 function mostrar(datos,nombre){
  descartar()
  try{
   malla=geometria(datos);malla.nombre=nombre
   dibujar()
   const obj=malla.puntos.map(p=>'v '+p.join(' ')).concat(malla.caras.map(f=>'f '+f.map(x=>x+1).join(' '))).join('\n')+'\n'
   enlaceActual=URL.createObjectURL(new Blob([obj],{type:'text/plain'}));enlace.href=enlaceActual
   visor.hidden=false;resultado.textContent='';vista.scrollTop=0
  }catch(e){descartar();resultado.textContent=datos?e.message:'Falta la matriz de alturas.'}
 }
 function ejemplo(){
  const alturas=Array.from({length:29},(_,z)=>Array.from({length:37},(_,x)=>{
   const pico=(a,b,r)=>Math.exp(-((x-a)**2+(z-b)**2)/r)
   return 14*pico(15,11,42)+8*pico(24,14,23)+5*pico(8,18,24)+.65*Math.sin(x*.88+z*.45)+.45*Math.cos(z*.93-x*.28)
  }))
  mostrar({alturas},'Ejemplo')
 }
 $('demo32').onclick=ejemplo
 $('generar32').onclick=()=>{
  try{mostrar(JSON.parse(json.value),'Tu malla')}catch{descartar();$('revisar32').click()}
 }
 giro.oninput=dibujar
 json.oninput=()=>{descartar();resultado.textContent=''}
 $('limpiar32').onclick=()=>{json.value='';json.oninput();json.focus()}
 $('revisar32').onclick=()=>{
  try{
   const v=JSON.parse(json.value)
   resultado.textContent='JSON válido · '+(Array.isArray(v)?v.length+' elementos':v===null?'null':typeof v==='object'?Object.keys(v).length+' claves':typeof v)
  }catch(e){
   const pos=/position (\d+)/.exec(e.message)
   resultado.textContent='JSON inválido. '+(pos?'Revisa el carácter '+(Number(pos[1])+1)+'.':'Revisa comillas, comas y cierres.')
   if(pos){json.focus();json.setSelectionRange(+pos[1],+pos[1]+1)}
  }
 }
}

const inicio32=document.querySelector('#overlay')
if(inicio32&&document.getElementById('cosmos32')){
 const mostrar32=()=>{host.hidden=panel.hidden&&!inicio32.classList.contains('hidden')}
 new MutationObserver(mostrar32).observe(inicio32,{attributes:true,attributeFilter:['class']});mostrar32()
}
document.addEventListener('ia32-open',()=>{open(true);$('q').focus()})
if(ventana32){
 $('msg').textContent='¿En qué te ayudo?'
 $('q').placeholder='Escribe a IA32'
 panel.querySelector('b').textContent='ChatGPT32 · Qwen local'
 montarHerramientas32()
 Object.assign(host.style,{top:'0',right:'0',bottom:'0',left:'0'});open(true)
}
document.addEventListener('ia32-talk',e=>{
 if(ventana32){
  // Solo los formularios de chat y Dot pueden cambiar el estado de una tarea.
  if(!$('util32').hidden||$('nuevo32').open||typeof e.detail!=='string')return
  if(/^\/(hecha|reabrir)(?:\s|$)/i.test(e.detail.trim()))return
 }
 chat(e.detail)
})
if(ventana32)$('q').oninput=()=>actualizarEnvio32(control32.estado())
$('form').onsubmit=e=>{
 e.preventDefault()
 const t=$('q').value.trim()
 if(t&&chat(t)){
  $('q').value=''
  actualizarEnvio32(control32.estado())
 }
}
})()
